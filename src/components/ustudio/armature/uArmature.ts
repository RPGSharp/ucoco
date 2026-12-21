import { Node } from '../../../core/base-nodes/uNode.js'
import { p } from '../../../core/cocoa/uGeometry.js'
import { BLEND_SRC } from '../../../core/platform/uMacro.js'
import { BLEND_DST } from '../../../core/platform/uMacro.js'
import { assert } from '../../../RuntimeState.js'
import { log } from '../../uDebugger.js'
import { arrayRemoveObject } from '../../../core/platform/uMacro.js'
import { rectApplyAffineTransform } from '../../../core/cocoa/uAffineTransform.js'
import { _drawingUtil } from '../../uBoot.js'
import { BlendFunc } from '../../../core/platform/uTypes.js'
import { _renderType } from '../../uBoot.js'
import { game } from '../../uBoot.js'
import { defineGetterSetter } from '../../../core/platform/uClass.js'
import { uUI } from '../../../ui/bases/system/CocosGUI.js'
import { uStudio } from '../CocoStudio.js'
import { rect } from '../../../core/cocoa/uGeometry.js'
/**
 * The main class of Armature, it plays armature animation, manages and updates bones' state.
 * @class * @extends uStudio.Node
 *
 * @property parentBone - - The parent bone of the armature node
 * @property animation - - The animation
 * @property armatureData - - The armature data
 * @property name - - The name of the armature
 * @property batchNode - - The batch node of the armature
 * @property version - - The version
 * @property body - - The body of the armature
 * @property colliderFilter - - <@writeonly> The collider filter of the armature
 */
uStudio.Armature = uStudio.Node.extend(/** @lends uStudio.Armature# */{
    animation: null,
    armatureData: null,
    batchNode: null,
    _parentBone: null,
    _boneDic: null,
    _topBoneList: null,
    _armatureIndexDic: null,
    _offsetPoint: null,
    version: 0,
    _armatureTransformDirty: true,
    _body: null,
    _blendFunc: null,
    _className: "Armature",

    /**
     * Create a armature node.
     * Constructor of uStudio.Armature
     * @param name - * @param parentBone - * @example
     * var armature = new uStudio.Armature();
     */
    ctor: function (name: any, parentBone: any) {
        Node.prototype.ctor.call(this);
        this._name = "";
        this._topBoneList = [];
        this._armatureIndexDic = {};
        this._offsetPoint = p(0, 0);
        this._armatureTransformDirty = true;
        this._blendFunc = {src: BLEND_SRC, dst: BLEND_DST};
        name && uStudio.Armature.prototype.init.call(this, name, parentBone);
        // Hack way to avoid RendererWebGL from skipping Armature
        this._texture = {};
    },

    /**
     * Initializes a CCArmature with the specified name and CCBone
     * @param {String} [name]
     * @param {uStudio.Bone} [parentBone]
     * @returns {Boolean}
     */
    init: function (name: any, parentBone: any) {
        if (parentBone)
            this._parentBone = parentBone;
        this.removeAllChildren();
        this.animation = new uStudio.ArmatureAnimation();
        this.animation.init(this);

        this._boneDic = {};
        this._topBoneList.length = 0;

        //this._name = name || "";
        var armatureDataManager = uStudio.armatureDataManager;

        var animationData: any;
        if (name !== "") {
            //animationData
            animationData = armatureDataManager.getAnimationData(name);
            assert(animationData, "AnimationData not exist!");

            this.animation.setAnimationData(animationData);

            //armatureData
            var armatureData = armatureDataManager.getArmatureData(name);
            assert(armatureData, "ArmatureData not exist!");

            this.armatureData = armatureData;

            //boneDataDic
            var boneDataDic = armatureData.getBoneDataDic();
            for (var key in boneDataDic) {
                var bone = this.createBone(String(key));

                //! init bone's  Tween to 1st movement's 1st frame
                do {
                    var movData = animationData.getMovement(animationData.movementNames[0]);
                    if (!movData) break;

                    var _movBoneData = movData.getMovementBoneData(bone.getName());
                    if (!_movBoneData || _movBoneData.frameList.length <= 0) break;

                    var frameData = _movBoneData.getFrameData(0);
                    if (!frameData) break;

                    bone.getTweenData().copy(frameData);
                    bone.changeDisplayWithIndex(frameData.displayIndex, false);
                } while (0);
            }

            this.update(0);
            this.updateOffsetPoint();
        } else {
            name = "new_armature";
            this.armatureData = new uStudio.ArmatureData();
            this.armatureData.name = name;

            animationData = new uStudio.AnimationData();
            animationData.name = name;

            armatureDataManager.addArmatureData(name, this.armatureData);
            armatureDataManager.addAnimationData(name, animationData);

            this.animation.setAnimationData(animationData);
        }

        this._renderCmd.initShaderCache();

        this.setCascadeOpacityEnabled(true);
        this.setCascadeColorEnabled(true);
        return true;
    },

    visit: function (parent: any) {
        var cmd = this._renderCmd, parentCmd = parent ? parent._renderCmd : null;

        // quick return if not visible
        if (!this._visible) {
            cmd._propagateFlagsDown(parentCmd);
            return;
        }

        cmd.visit(parentCmd);
        cmd._dirtyFlag = 0;
    },

    addChild: function (child: any, localZOrder: any, tag: any) {
        if (child instanceof uUI.Widget) {
            log("Armature doesn't support to add Widget as its child, it will be fix soon.");
            return;
        }
        Node.prototype.addChild.call(this, child, localZOrder, tag);
    },

    /**
     * create a bone with name
     * @param boneName - * @returns {uStudio.Bone}
     */
    createBone: function (boneName: any) {
        var existedBone = this.getBone(boneName);
        if (existedBone)
            return existedBone;

        var boneData = this.armatureData.getBoneData(boneName);
        var parentName = boneData.parentName;

        var bone = null;
        if (parentName) {
            this.createBone(parentName);
            bone = new uStudio.Bone(boneName);
            this.addBone(bone, parentName);
        } else {
            bone = new uStudio.Bone(boneName);
            this.addBone(bone, "");
        }

        bone.setBoneData(boneData);
        bone.getDisplayManager().changeDisplayWithIndex(-1, false);
        return bone;
    },

    /**
     * Add a Bone to this Armature
     * @param bone - The Bone you want to add to Armature
     * @param parentName - The parent Bone's name you want to add to. If it's  null, then set Armature to its parent
     */
    addBone: function (bone: any, parentName: any) {
        assert(bone, "Argument must be non-nil");
        var locBoneDic = this._boneDic;
        if (bone.getName())
            assert(!locBoneDic[bone.getName()], "bone already added. It can't be added again");

        if (parentName) {
            var boneParent = locBoneDic[parentName];
            if (boneParent)
                boneParent.addChildBone(bone);
            else
                this._topBoneList.push(bone);
        } else
            this._topBoneList.push(bone);
        bone.setArmature(this);

        locBoneDic[bone.getName()] = bone;
        this.addChild(bone);
    },

    /**
     * Remove a bone with the specified name. If recursion it will also remove child Bone recursively.
     * @param bone - The bone you want to remove
     * @param recursion - Determine whether remove the bone's child  recursion.
     */
    removeBone: function (bone: any, recursion: any) {
        assert(bone, "bone must be added to the bone dictionary!");

        bone.setArmature(null);
        bone.removeFromParent(recursion);
        arrayRemoveObject(this._topBoneList, bone);

        delete  this._boneDic[bone.getName()];
        this.removeChild(bone, true);
    },

    /**
     * Gets a bone with the specified name
     * @param name - The bone's name you want to get
     * @returns {uStudio.Bone}
     */
    getBone: function (name: any) {
        return this._boneDic[name];
    },

    /**
     * Change a bone's parent with the specified parent name.
     * @param bone - The bone you want to change parent
     * @param parentName - The new parent's name
     */
    changeBoneParent: function (bone: any, parentName: any) {
        assert(bone, "bone must be added to the bone dictionary!");

        var parentBone = bone.getParentBone();
        if (parentBone) {
            arrayRemoveObject(parentBone.getChildren(), bone);
            bone.setParentBone(null);
        }

        if (parentName) {
            var boneParent = this._boneDic[parentName];
            if (boneParent) {
                boneParent.addChildBone(bone);
                arrayRemoveObject(this._topBoneList, bone);
            } else
                this._topBoneList.push(bone);
        }
    },

    /**
     * Get CCArmature's bone dictionary
     * @returns {Object} Armature's bone dictionary
     */
    getBoneDic: function () {
        return this._boneDic;
    },

    /**
     * Set contentSize and Calculate anchor point.
     */
    updateOffsetPoint: function () {
        // Set contentsize and Calculate anchor point.
        var rect = this.getBoundingBox();
        this.setContentSize(rect);
        var locOffsetPoint = this._offsetPoint;
        locOffsetPoint.x = -rect.x;
        locOffsetPoint.y = -rect.y;
        if (rect.width !== 0 && rect.height !== 0)
            this.setAnchorPoint(locOffsetPoint.x / rect.width, locOffsetPoint.y / rect.height);
    },

    getOffsetPoints: function () {
        return {x: this._offsetPoint.x, y: this._offsetPoint.y};
    },

    /**
     * Sets animation to this Armature
     * @param animation - */
    setAnimation: function (animation: any) {
        this.animation = animation;
    },

    /**
     * Gets the animation of this Armature.
     * @returns {uStudio.ArmatureAnimation}
     */
    getAnimation: function () {
        return this.animation;
    },

    /**
     * armatureTransformDirty getter
     * @returns {Boolean}
     */
    getArmatureTransformDirty: function () {
        return this._armatureTransformDirty;
    },

    /**
     * The update callback of uStudio.Armature, it updates animation's state and updates bone's state.
     * @override
     * @param dt - */
    update: function (dt: any) {
        this.animation.update(dt);
        var locTopBoneList = this._topBoneList;
        for (var i = 0; i < locTopBoneList.length; i++)
            locTopBoneList[i].update(dt);
        this._armatureTransformDirty = false;
    },

    /**
     * The callback when uStudio.Armature enter stage.
     * @override
     */
    onEnter: function () {
        Node.prototype.onEnter.call(this);
        this.scheduleUpdate();
    },

    /**
     * The callback when uStudio.Armature exit stage.
     * @override
     */
    onExit: function () {
        Node.prototype.onExit.call(this);
        this.unscheduleUpdate();
    },

    /**
     * This boundingBox will calculate all bones' boundingBox every time
     * @returns {Rect}
     */
    getBoundingBox: function () {
        var minX: any, minY: any, maxX: any, maxY = 0;
        var first = true;

        var boundingBox = rect(0, 0, 0, 0), locChildren = this._children;

        var len = locChildren.length;
        for (var i = 0; i < len; i++) {
            var bone = locChildren[i];
            if (bone) {
                var r = bone.getDisplayManager().getBoundingBox();
                if (r.x === 0 && r.y === 0 && r.width === 0 && r.height === 0)
                    continue;

                if (first) {
                    minX = r.x;
                    minY = r.y;
                    maxX = r.x + r.width;
                    maxY = r.y + r.height;
                    first = false;
                } else {
                    minX = r.x < boundingBox.x ? r.x : boundingBox.x;
                    minY = r.y < boundingBox.y ? r.y : boundingBox.y;
                    maxX = r.x + r.width > boundingBox.x + boundingBox.width ?
                        r.x + r.width : boundingBox.x + boundingBox.width;
                    maxY = r.y + r.height > boundingBox.y + boundingBox.height ?
                        r.y + r.height : boundingBox.y + boundingBox.height;
                }

                boundingBox.x = minX;
                boundingBox.y = minY;
                boundingBox.width = maxX - minX;
                boundingBox.height = maxY - minY;
            }
        }
        return rectApplyAffineTransform(boundingBox, this.getNodeToParentTransform());
    },

    /**
     * when bone  contain the point ,then return it.
     * @param x - * @param y - * @returns {uStudio.Bone}
     */
    getBoneAtPoint: function (x: any, y: any) {
        var locChildren = this._children;
        for (var i = locChildren.length - 1; i >= 0; i--) {
            var child = locChildren[i];
            if (child instanceof uStudio.Bone && child.getDisplayManager().containPoint(x, y))
                return child;
        }
        return null;
    },

    /**
     * Sets parent bone of this Armature
     * @param parentBone - */
    setParentBone: function (parentBone: any) {
        this._parentBone = parentBone;
        var locBoneDic = this._boneDic;
        for (var key in locBoneDic) {
            locBoneDic[key].setArmature(this);
        }
    },

    /**
     * Return parent bone of uStudio.Armature.
     * @returns {uStudio.Bone}
     */
    getParentBone: function () {
        return this._parentBone;
    },

    /**
     * draw contour
     */
    drawContour: function () {
        _drawingUtil.setDrawColor(255, 255, 255, 255);
        _drawingUtil.setLineWidth(1);
        var locBoneDic = this._boneDic;
        for (var key in locBoneDic) {
            var bone = locBoneDic[key];
            var detector = bone.getColliderDetector();
            if (!detector)
                continue;
            var bodyList = detector.getColliderBodyList();
            for (var i = 0; i < bodyList.length; i++) {
                var body = bodyList[i];
                var vertexList = body.getCalculatedVertexList();
                _drawingUtil.drawPoly(vertexList, vertexList.length, true);
            }
        }
    },

    setBody: function (body: any) {
        if (this._body === body)
            return;

        this._body = body;
        this._body.setUserData(this);
        var child: any, displayObject: any, locChildren = this._children;
        for (var i = 0; i < locChildren.length; i++) {
            child = locChildren[i];
            if (child instanceof uStudio.Bone) {
                var displayList = child.getDisplayManager().getDecorativeDisplayList();
                for (var j = 0; j < displayList.length; j++) {
                    displayObject = displayList[j];
                    var detector = displayObject.getColliderDetector();
                    if (detector)
                        detector.setBody(this._body);
                }
            }
        }
    },

    getShapeList: function () {
        if (!this._body) return null
        var shapes = []
        for (var fixture = this._body.getFixtureList(); fixture; fixture = fixture.getNext()) {
            shapes.push(fixture.getShape())
        }
        return shapes
    },

    getBody: function () {
        return this._body;
    },

    /**
     * Sets the blendFunc to uStudio.Armature
     * @param blendFunc - * @param {Number} [dst]
     */
    setBlendFunc: function (blendFunc: any, dst: any) {
        if (dst === undefined) {
            this._blendFunc.src = blendFunc.src;
            this._blendFunc.dst = blendFunc.dst;
        } else {
            this._blendFunc.src = blendFunc;
            this._blendFunc.dst = dst;
        }
    },

    /**
     * Returns the blendFunc of uStudio.Armature
     * @returns {BlendFunc}
     */
    getBlendFunc: function () {
        return new BlendFunc(this._blendFunc.src, this._blendFunc.dst);
    },

    /**
     * set collider filter
     * @param filter - */
    setColliderFilter: function (filter: any) {
        var locBoneDic = this._boneDic;
        for (var key in locBoneDic)
            locBoneDic[key].setColliderFilter(filter);
    },

    /**
     * Returns the armatureData of uStudio.Armature
     * @returns {uStudio.ArmatureData}
     */
    getArmatureData: function () {
        return this.armatureData;
    },

    /**
     * Sets armatureData to this Armature
     * @param armatureData - */
    setArmatureData: function (armatureData: any) {
        this.armatureData = armatureData;
    },

    getBatchNode: function () {
        return this.batchNode;
    },

    setBatchNode: function (batchNode: any) {
        this.batchNode = batchNode;
    },

    /**
     * version getter
     * @returns {Number}
     */
    getVersion: function () {
        return this.version;
    },

    /**
     * version setter
     * @param version - */
    setVersion: function (version: any) {
        this.version = version;
    },

    _createRenderCmd: function () {
        if (_renderType === game.RENDER_TYPE_CANVAS)
            return new uStudio.Armature.CanvasRenderCmd(this);
        else
            return new uStudio.Armature.WebGLRenderCmd(this);
    }
});

var _p = uStudio.Armature.prototype;

/** @expose */
_p.parentBone;
defineGetterSetter(_p, "parentBone", _p.getParentBone, _p.setParentBone);
/** @expose */
_p.body;
defineGetterSetter(_p, "body", _p.getBody, _p.setBody);
/** @expose */
_p.colliderFilter;
defineGetterSetter(_p, "colliderFilter", null as any, _p.setColliderFilter);

_p = null;

/**
 * Allocates an armature, and use the ArmatureData named name in ArmatureDataManager to initializes the armature.
 * @param {String} [name] Bone name
 * @param {uStudio.Bone} [parentBone] the parent bone
 * @returns {uStudio.Armature}
 * @deprecated since v3.1, please use new construction instead
 */
uStudio.Armature.create = function (name: any, parentBone: any) {
    return new uStudio.Armature(name, parentBone);
};
