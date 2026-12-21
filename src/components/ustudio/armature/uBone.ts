import '../../../core/base-nodes/uNodeCanvasRenderCmd.js'
import '../../../core/base-nodes/uNodeWebGLRenderCmd.js'
import { Node } from '../../../core/base-nodes/uNode.js'
import { affineTransformMake } from '../../../core/cocoa/uAffineTransform.js'
import { BlendFunc } from '../../../core/platform/uTypes.js'
import { BLEND_SRC } from '../../../core/platform/uMacro.js'
import { BLEND_DST } from '../../../core/platform/uMacro.js'
import { assert } from '../../../RuntimeState.js'
import { degreesToRadians } from '../../../core/platform/uMacro.js'
import { affineTransformConcatIn } from '../../../core/cocoa/uAffineTransform.js'
import { color } from '../../../core/platform/uTypes.js'
import { arrayRemoveObject } from '../../../core/platform/uMacro.js'
import { affineTransformConcat } from '../../../core/cocoa/uAffineTransform.js'
import { log } from '../../uDebugger.js'
import { _renderType } from '../../uBoot.js'
import { game } from '../../uBoot.js'
import { defineGetterSetter } from '../../../core/platform/uClass.js'
import { inject } from '../../../core/platform/uClass.js'
import { uStudio } from '../CocoStudio.js'
/**
 * The Bone of Armature, it has bone data, display manager and transform data for armature.
 * @class * @extends uStudio.Node
 *
 * @param {String} [name] The name of the bone
 * @example
 *
 * var bone = new uStudio.Bone("head");
 *
 * @property boneData - - The bone data
 * @property armature - - The armature
 * @property parentBone - - The parent bone
 * @property childArmature - - The child armature
 * @property childrenBone - - <@readonly> All children bones
 * @property tween - - <@readonly> Tween
 * @property tweenData - - <@readonly> The tween data
 * @property colliderFilter - - The collider filter
 * @property displayManager - - The displayManager
 * @property ignoreMovementBoneData - - Indicate whether force the bone to show When CCArmature play a animation and there isn't a CCMovementBoneData of this bone in this CCMovementData.
 * @property name - - The name of the bone
 * @property blendDirty - - Indicate whether the blend is dirty
 *
 */
uStudio.Bone = uStudio.Node.extend(/** @lends uStudio.Bone# */{
    _boneData: null,
    _armature: null,
    _childArmature: null,
    _displayManager: null,
    ignoreMovementBoneData: false,
    _tween: null,
    _tweenData: null,
    _parentBone: null,
    _boneTransformDirty: false,
    _worldTransform: null,
    _blendFunc: null,
    blendDirty: false,
    _worldInfo: null,
    _armatureParentBone: null,
    _dataVersion: 0,
    _className: "Bone",

    ctor: function (name: any) {
        Node.prototype.ctor.call(this);
        this._tweenData = null;
        this._parentBone = null;
        this._armature = null;
        this._childArmature = null;
        this._boneData = null;
        this._tween = null;
        this._displayManager = null;
        this.ignoreMovementBoneData = false;

        this._worldTransform = affineTransformMake(1, 0, 0, 1, 0, 0);
        this._boneTransformDirty = true;
        this._blendFunc = new BlendFunc(BLEND_SRC, BLEND_DST);
        this.blendDirty = false;
        this._worldInfo = null;

        this._armatureParentBone = null;
        this._dataVersion = 0;

        uStudio.Bone.prototype.init.call(this, name);
    },

    /**
     * Initializes a uStudio.Bone with the specified name
     * @param name - bone name
     * @returns {Boolean}
     */
    init: function (name: any) {
//        Node.prototype.init.call(this);
        if (name)
            this._name = name;
        this._tweenData = new uStudio.FrameData();

        this._tween = new uStudio.Tween(this);

        this._displayManager = new uStudio.DisplayManager(this);

        this._worldInfo = new uStudio.BaseData();
        this._boneData = new uStudio.BaseData();

        return true;
    },

    /**
     * Sets the boneData to uStudio.Bone.
     * @param boneData - */
    setBoneData: function (boneData: any) {
        assert(boneData, "_boneData must not be null");

        if (this._boneData !== boneData)
            this._boneData = boneData;

        this.setName(this._boneData.name);
        this._localZOrder = this._boneData.zOrder;
        this._displayManager.initDisplayList(boneData);
    },

    /**
     * Returns boneData of uStudio.Bone.
     * @returns {uStudio.BoneData}
     */
    getBoneData: function () {
        return this._boneData;
    },

    /**
     * Sets the armature reference to uStudio.Bone.
     * @param armature - */
    setArmature: function (armature: any) {
        this._armature = armature;
        if (armature) {
            this._tween.setAnimation(this._armature.getAnimation());
            this._dataVersion = this._armature.getArmatureData().dataVersion;
            this._armatureParentBone = this._armature.getParentBone();
        } else
            this._armatureParentBone = null;
    },

    /**
     * Returns the armature reference of uStudio.Bone.
     * @returns {uStudio.Armature}
     */
    getArmature: function () {
        return this._armature;
    },

    /**
     * Updates worldTransform by tween data and updates display state
     * @param delta - */
    update: function (delta: any) {
        if (this._parentBone)
            this._boneTransformDirty = this._boneTransformDirty || this._parentBone.isTransformDirty();

        if (this._armatureParentBone && !this._boneTransformDirty)
            this._boneTransformDirty = this._armatureParentBone.isTransformDirty();

        if (this._boneTransformDirty) {
            var locTweenData = this._tweenData;
            if (this._dataVersion >= uStudio.CONST_VERSION_COMBINED) {
                uStudio.TransformHelp.nodeConcat(locTweenData, this._boneData);
                locTweenData.scaleX -= 1;
                locTweenData.scaleY -= 1;
            }

            var locWorldInfo = this._worldInfo;
            locWorldInfo.copy(locTweenData);
            locWorldInfo.x = locTweenData.x + this._position.x;
            locWorldInfo.y = locTweenData.y + this._position.y;
            locWorldInfo.scaleX = locTweenData.scaleX * this._scaleX;
            locWorldInfo.scaleY = locTweenData.scaleY * this._scaleY;
            locWorldInfo.skewX = locTweenData.skewX + this._skewX + degreesToRadians(this._rotationX);
            locWorldInfo.skewY = locTweenData.skewY + this._skewY - degreesToRadians(this._rotationY);

            if (this._parentBone)
                this._applyParentTransform(this._parentBone);
            else {
                if (this._armatureParentBone)
                    this._applyParentTransform(this._armatureParentBone);
            }

            uStudio.TransformHelp.nodeToMatrix(locWorldInfo, this._worldTransform);
            if (this._armatureParentBone)
                affineTransformConcatIn(this._worldTransform, this._armature.getNodeToParentTransform());            //TODO TransformConcat
        }

        uStudio.displayFactory.updateDisplay(this, delta, this._boneTransformDirty || this._armature.getArmatureTransformDirty());
        for (var i = 0; i < this._children.length; i++) {
            var childBone = this._children[i];
            childBone.update(delta);
        }
        this._boneTransformDirty = false;
    },

    _applyParentTransform: function (parent: any) {
        var locWorldInfo = this._worldInfo;
        var locParentWorldTransform = parent._worldTransform;
        var locParentWorldInfo = parent._worldInfo;
        var x = locWorldInfo.x;
        var y = locWorldInfo.y;
        locWorldInfo.x = x * locParentWorldTransform.a + y * locParentWorldTransform.c + locParentWorldInfo.x;
        locWorldInfo.y = x * locParentWorldTransform.b + y * locParentWorldTransform.d + locParentWorldInfo.y;
        locWorldInfo.scaleX = locWorldInfo.scaleX * locParentWorldInfo.scaleX;
        locWorldInfo.scaleY = locWorldInfo.scaleY * locParentWorldInfo.scaleY;
        locWorldInfo.skewX = locWorldInfo.skewX + locParentWorldInfo.skewX;
        locWorldInfo.skewY = locWorldInfo.skewY + locParentWorldInfo.skewY;
    },

    /**
     * Sets BlendFunc to uStudio.Bone.
     * @param blendFunc - blendFunc or src of blendFunc
     * @param {Number} [dst] dst of blendFunc
     */
    setBlendFunc: function (blendFunc: any, dst: any) {
        var locBlendFunc = this._blendFunc, srcValue: any, dstValue: any;
        if (dst === undefined) {
            srcValue = blendFunc.src;
            dstValue = blendFunc.dst;
        } else {
            srcValue = blendFunc;
            dstValue = dst;
        }
        if (locBlendFunc.src !== srcValue || locBlendFunc.dst !== dstValue) {
            locBlendFunc.src = srcValue;
            locBlendFunc.dst = dstValue;
            this.blendDirty = true;
        }
    },

    /**
     * Updates display color
     */
    updateColor: function () {
        var display = this._displayManager.getDisplayRenderNode();
        if (display !== null) {
            var cmd = this._renderCmd;
            display.setColor(
                color(
                    cmd._displayedColor.r * this._tweenData.r / 255,
                    cmd._displayedColor.g * this._tweenData.g / 255,
                    cmd._displayedColor.b * this._tweenData.b / 255));
            display.setOpacity(cmd._displayedOpacity * this._tweenData.a / 255);
        }
    },

    /**
     * Updates display zOrder
     */
    updateZOrder: function () {
        if (this._armature.getArmatureData().dataVersion >= uStudio.CONST_VERSION_COMBINED) {
            this.setLocalZOrder(this._tweenData.zOrder + this._boneData.zOrder);
        } else {
            this.setLocalZOrder(this._tweenData.zOrder);
        }
    },

    /**
     * Adds a child to this bone, and it will let this child call setParent(uStudio.Bone) function to set self to it's parent
     * @param child - */
    addChildBone: function (child: any) {
        assert(child, "Argument must be non-nil");
        assert(!child.parentBone, "child already added. It can't be added again");

        if (this._children.indexOf(child) < 0) {
            this._children.push(child);
            child.setParentBone(this);
        }
    },

    /**
     * Removes a child bone
     * @param bone - * @param recursion - */
    removeChildBone: function (bone: any, recursion: any) {
        if (this._children.length > 0 && this._children.getIndex(bone) !== -1) {
            if (recursion) {
                var _uBones = bone._children;
                for (var i = 0; i < _uBones.length; i++) {
                    var _uBone = _uBones[i];
                    bone.removeChildBone(_uBone, recursion);
                }
            }

            bone.setParentBone(null);
            bone.getDisplayManager().setCurrentDecorativeDisplay(null);
            arrayRemoveObject(this._children, bone);
        }
    },

    /**
     * Removes itself from its parent uStudio.Bone.
     * @param recursion - */
    removeFromParent: function (recursion: any) {
        if (this._parentBone)
            this._parentBone.removeChildBone(this, recursion);
    },

    /**
     * Sets parent bone to uStudio.Bone.
     * If _parent is NUll, then also remove this bone from armature.
     * It will not set the uStudio.Armature, if you want to add the bone to a uStudio.Armature, you should use uStudio.Armature.addBone(bone, parentName).
     * @param parent - the parent bone.
     */
    setParentBone: function (parent: any) {
        this._parentBone = parent;
    },

    /**
     * Returns the parent bone of uStudio.Bone.
     * @returns {uStudio.Bone}
     */
    getParentBone: function () {
        return this._parentBone;
    },

    /**
     * Sets uStudio.Bone's child armature
     * @param armature - */
    setChildArmature: function (armature: any) {
        if (this._childArmature !== armature) {
            if (armature == null && this._childArmature)
                this._childArmature.setParentBone(null);
            this._childArmature = armature;
        }
    },

    /**
     * Returns uStudio.Bone's child armature.
     * @returns {uStudio.Armature}
     */
    getChildArmature: function () {
        return this._childArmature;
    },

    /**
     * Return the tween of uStudio.Bone
     * @returns {uStudio.Tween}
     */
    getTween: function () {
        return this._tween;
    },

    /**
     * Sets the local zOrder to uStudio.Bone.
     * @param zOrder - */
    setLocalZOrder: function (zOrder: any) {
        if (this._localZOrder !== zOrder)
            Node.prototype.setLocalZOrder.call(this, zOrder);
    },

    /**
     * Return the worldTransform of uStudio.Bone.
     * @returns {AffineTransform}
     */
    getNodeToArmatureTransform: function () {
        return this._worldTransform;
    },

    /**
     * Returns the world transform of uStudio.Bone.
     * @override
     * @returns {AffineTransform}
     */
    getNodeToWorldTransform: function () {
        return affineTransformConcat(this._worldTransform, this._armature.getNodeToWorldTransform());
    },

    /**
     * Returns the display render node.
     * @returns {Node}
     */
    getDisplayRenderNode: function () {
        return this._displayManager.getDisplayRenderNode();
    },

    /**
     * Returns the type of display render node
     * @returns {Number}
     */
    getDisplayRenderNodeType: function () {
        return this._displayManager.getDisplayRenderNodeType();
    },

    /**
     * Add display and use  _displayData init the display.
     * If index already have a display, then replace it.
     * If index is current display index, then also change display to _index
     * @param displayData - it include the display information, like DisplayType.
     *          If you want to create a sprite display, then create a CCSpriteDisplayData param
     *@param index - the index of the display you want to replace or add to
     *          -1 : append display from back
     */
    addDisplay: function (displayData: any, index: any) {
        index = index || 0;
        return this._displayManager.addDisplay(displayData, index);
    },

    /**
     * Removes display by index.
     * @param index - display renderer's index
     */
    removeDisplay: function (index: any) {
        this._displayManager.removeDisplay(index);
    },

    /**
     * Changes display by index
     * @deprecated since v3.0, please use changeDisplayWithIndex instead.
     * @param index - * @param force - */
    changeDisplayByIndex: function (index: any, force: any) {
        log("changeDisplayByIndex is deprecated. Use changeDisplayWithIndex instead.");
        this.changeDisplayWithIndex(index, force);
    },

    /**
     * Changes display by name
     * @deprecated since v3.0, please use changeDisplayWithName instead.
     * @param name - * @param force - */
    changeDisplayByName: function (name: any, force: any) {
        log("changeDisplayByName is deprecated. Use changeDisplayWithName instead.");
        this.changeDisplayWithName(name, force);
    },

    /**
     * Changes display with index
     * @param index - * @param force - */
    changeDisplayWithIndex: function (index: any, force: any) {
        this._displayManager.changeDisplayWithIndex(index, force);
    },

    /**
     * Changes display with name
     * @param name - * @param force - */
    changeDisplayWithName: function (name: any, force: any) {
        this._displayManager.changeDisplayWithName(name, force);
    },

    /**
     * Returns the collide detector of uStudio.Bone.
     * @returns {*}
     */
    getColliderDetector: function () {
        var decoDisplay = this._displayManager.getCurrentDecorativeDisplay();
        if (decoDisplay) {
            var detector = decoDisplay.getColliderDetector();
            if (detector)
                return detector;
        }
        return null;
    },

    /**
     * Sets collider filter to uStudio.Bone.
     * @param filter - */
    setColliderFilter: function (filter: any) {
        var displayList = this._displayManager.getDecorativeDisplayList();
        for (var i = 0; i < displayList.length; i++) {
            var locDecoDisplay = displayList[i];
            var locDetector = locDecoDisplay.getColliderDetector();
            if (locDetector)
                locDetector.setColliderFilter(filter);
        }
    },

    /**
     * Returns collider filter of uStudio.Bone.
     * @returns {ColliderFilter}
     */
    getColliderFilter: function () {
        var decoDisplay = this.displayManager.getCurrentDecorativeDisplay();
        if (decoDisplay) {
            var detector = decoDisplay.getColliderDetector();
            if (detector)
                return detector.getColliderFilter();
        }
        return null;
    },

    /**
     * Sets uStudio.Bone's transform dirty flag.
     * @param dirty - */
    setTransformDirty: function (dirty: any) {
        this._boneTransformDirty = dirty;
    },

    /**
     * Returns uStudio.Bone's transform dirty flag whether is dirty.
     * @returns {Boolean}
     */
    isTransformDirty: function () {
        return this._boneTransformDirty;
    },

    /**
     * displayManager dirty getter
     * @returns {uStudio.DisplayManager}
     */
    getDisplayManager: function () {
        return this._displayManager;
    },

    /**
     *    When CCArmature play a animation, if there is not a CCMovementBoneData of this bone in this CCMovementData, this bone will hide.   <br/>
     *    Set IgnoreMovementBoneData to true, then this bone will also show.
     * @param bool - */
    setIgnoreMovementBoneData: function (bool: any) {
        this._ignoreMovementBoneData = bool;
    },

    /**
     * Returns whether is ignore movement bone data.
     * @returns {Boolean}
     */
    isIgnoreMovementBoneData: function () {
        return this._ignoreMovementBoneData;
    },

    /**
     * Returns the blendFunc of uStudio.Bone.
     * @returns {BlendFunc}
     */
    getBlendFunc: function () {
        return new BlendFunc(this._blendFunc.src, this._blendFunc.dst);
    },

    /**
     * Sets blend dirty flag
     * @param dirty - */
    setBlendDirty: function (dirty: any) {
        this._blendDirty = dirty;
    },

    /**
     * Returns the blend dirty flag whether is dirty.
     * @returns {Boolean|*|uStudio.Bone._blendDirty}
     */
    isBlendDirty: function () {
        return this._blendDirty;
    },

    /**
     * Returns the tweenData of uStudio.Bone.
     * @returns {uStudio.FrameData}
     */
    getTweenData: function () {
        return this._tweenData;
    },

    /**
     * Returns the world information of uStudio.Bone.
     * @returns {uStudio.BaseData}
     */
    getWorldInfo: function () {
        return this._worldInfo;
    },

    /**
     * Returns the children of uStudio.Bone
     * @returns {Array}
     * @deprecated since v3.0, please use getChildren instead.
     */
    getChildrenBone: function () {
        return this._children;
    },

    /**
     * Returns the worldTransform of uStudio.Bone.
     * @returns {AffineTransform}
     * @deprecated since v3.0, please use getNodeToArmatureTransform instead.
     */
    nodeToArmatureTransform: function () {
        return this.getNodeToArmatureTransform();
    },

    /**
     * @deprecated
     * Returns the world affine transform matrix. The matrix is in Pixels.
     * @returns {AffineTransform}
     */
    nodeToWorldTransform: function () {
        return this.getNodeToWorldTransform();
    },

    /**
     * Returns the collider body list in this bone.
     * @returns {Array|null}
     * @deprecated since v3.0, please use getColliderDetector to get a delector, and calls its getColliderBodyList instead.
     */
    getColliderBodyList: function () {
        var detector = this.getColliderDetector();
        if (detector)
            return detector.getColliderBodyList();
        return null;
    },

    /**
     * Returns whether is ignore movement bone data.
     * @returns {Boolean}
     * @deprecated since v3.0, please isIgnoreMovementBoneData instead.
     */
    getIgnoreMovementBoneData: function () {
        return this.isIgnoreMovementBoneData();
    },

    _createRenderCmd: function () {
        if (_renderType === game.RENDER_TYPE_CANVAS)
            return new uStudio.Bone.CanvasRenderCmd(this);
        else
            return new uStudio.Bone.WebGLRenderCmd(this);
    }
});

var _p = uStudio.Bone.prototype;

// Extended properties
/** @expose */
_p.boneData;
defineGetterSetter(_p, "boneData", _p.getBoneData, _p.setBoneData);
/** @expose */
_p.armature;
defineGetterSetter(_p, "armature", _p.getArmature, _p.setArmature);
/** @expose */
_p.childArmature;
defineGetterSetter(_p, "childArmature", _p.getChildArmature, _p.setChildArmature);
/** @expose */
_p.childrenBone;
defineGetterSetter(_p, "childrenBone", _p.getChildrenBone);
/** @expose */
_p.tween;
defineGetterSetter(_p, "tween", _p.getTween);
/** @expose */
_p.tweenData;
defineGetterSetter(_p, "tweenData", _p.getTweenData);
/** @expose */
_p.colliderFilter;
defineGetterSetter(_p, "colliderFilter", _p.getColliderFilter, _p.setColliderFilter);

_p = null;

/**
 * Allocates and initializes a bone.
 * @returns {uStudio.Bone}
 * @deprecated since v3.1, please use new construction instead
 */
uStudio.Bone.create = function (name: any) {
    return new uStudio.Bone(name);
};

uStudio.Bone.RenderCmd = {
    _updateColor: function () {
        var node = this._node;
        var display = node._displayManager.getDisplayRenderNode();
        if (display !== null) {
            var displayCmd = display._renderCmd;
            display.setColor(this._displayedColor);
            display.setOpacity(this._displayedOpacity);
            displayCmd._syncDisplayColor(node._tweenData);
            displayCmd._syncDisplayOpacity(node._tweenData.a);
            displayCmd._updateColor();
        }
    },

    transform: function (parentCmd: any, recursive: any) {
        if (!this._transform) {
            this._transform = {a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0};
            this._worldTransform = {a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0};
        }

        var node = this._node,
            t = this._transform,
            wt = this._worldTransform,
            pt = parentCmd ? parentCmd._worldTransform : null;

        if (pt) {
            this.originTransform();
            affineTransformConcatIn(t, node._worldTransform);
        }

        if (pt) {
            wt.a = t.a * pt.a + t.b * pt.c;
            wt.b = t.a * pt.b + t.b * pt.d;
            wt.c = t.c * pt.a + t.d * pt.c;
            wt.d = t.c * pt.b + t.d * pt.d;
            wt.tx = t.tx * pt.a + t.ty * pt.c + pt.tx;
            wt.ty = t.tx * pt.b + t.ty * pt.d + pt.ty;
        }
        else {
            wt.a = t.a;
            wt.b = t.b;
            wt.c = t.c;
            wt.d = t.d;
            wt.tx = t.tx;
            wt.ty = t.ty;
        }
    }
};

(function () {
    uStudio.Bone.CanvasRenderCmd = function (renderable: any) {
        this._rootCtor(renderable);
        this._needDraw = false;
    };

    var proto = uStudio.Bone.CanvasRenderCmd.prototype = Object.create(Node.CanvasRenderCmd.prototype);
    inject(uStudio.Bone.RenderCmd, proto);
    proto.constructor = uStudio.Bone.CanvasRenderCmd;
})();

(function () {
    if (!Node.WebGLRenderCmd)
        return;
    uStudio.Bone.WebGLRenderCmd = function (renderable: any) {
        this._rootCtor(renderable);
        this._needDraw = false;
    };

    var proto = uStudio.Bone.WebGLRenderCmd.prototype = Object.create(Node.WebGLRenderCmd.prototype);
    inject(uStudio.Bone.RenderCmd, proto);
    proto.constructor = uStudio.Bone.WebGLRenderCmd;
})();
