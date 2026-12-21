// Legacy globals kept for type checking only; runtime behavior is unchanged.
declare const skin: any
import '../../../core/base-nodes/uNodeCanvasRenderCmd.js'
import '../../../core/base-nodes/uNodeWebGLRenderCmd.js'
import { BlendFunc } from '../../../core/platform/uTypes.js'
import { Node } from '../../../core/base-nodes/uNode.js'
import { p } from '../../../core/cocoa/uGeometry.js'
import { size } from '../../../core/cocoa/uGeometry.js'
import { rect } from '../../../core/cocoa/uGeometry.js'
import { log } from '../../uDebugger.js'
import { assert } from '../../../RuntimeState.js'
import { color } from '../../../core/platform/uTypes.js'
import { renderer } from '../../uBoot.js'
import { rectGetMinX } from '../../../core/cocoa/uGeometry.js'
import { rectGetMinY } from '../../../core/cocoa/uGeometry.js'
import { rectGetMaxX } from '../../../core/cocoa/uGeometry.js'
import { rectGetMaxY } from '../../../core/cocoa/uGeometry.js'
import { rectApplyAffineTransform } from '../../../core/cocoa/uAffineTransform.js'
import { arrayRemoveObject } from '../../../core/platform/uMacro.js'
import { _renderType } from '../../uBoot.js'
import { game } from '../../uBoot.js'
import { DrawNode } from '../../../shape-nodes/uDrawNode.js'
import { uUI } from '../../../ui/bases/system/CocosGUI.js'
import { uStudio } from '../CocoStudio.js'
//9980397

/**
 * BoneNode
 * base class
 * @class */
uStudio.BoneNode = (function (this: any) {
var SkinNode = uStudio.SkinNode;
var type = {
        p: p,
        size: size,
        rect: rect
    };
    var debug = {
        log: log,
        assert: assert
    };

    var BoneNode = Node.extend(/** @lends uStudio.BoneNode# */{
        _customCommand: null,
        _blendFunc: null,

        _rackColor: null,

        _rackLength: null,
        _rackWidth: null,

        _childBones: null,
        _boneSkins: null,
        _rootSkeleton: null,

        _squareVertices: null,
        _squareColors: null,
        _noMVPVertices: null,

        ctor: function (length: any) {
            Node.prototype.ctor.call(this);
            // null
            // length
            // _isRackShow -> _renderCmd._debug
            if (this._squareVertices === null)
                this._squareVertices = [
                    {x: 0, y: 0}, {x: 0, y: 0}, {x: 0, y: 0}, {x: 0, y: 0}
                ];

            this._rackColor = color.WHITE;
            this._blendFunc = BlendFunc.ALPHA_NON_PREMULTIPLIED;

            this._childBones = [];
            this._boneSkins = [];

            this._rackLength = length === undefined ? 50 : length;
            this._rackWidth = 20;
            this._updateVertices();
            //this._updateColor();
        },

        visit: function (parent: any) {
            this._visit && this._visit(parent && parent._renderCmd);
        },

        addSkin: function (skin: any, display: any, hideOthers: any/*false*/) {
            // skin, display
            // skin, display, hideOthers
            var boneSkins = this._boneSkins;
            debug.assert(skin != null, "Argument must be non-nil");
            if (hideOthers) {
                for (var i = 0; i < boneSkins.length; i++) {
                    boneSkins[i].setVisible(false);
                }
            }
            Node.prototype.addChild.call(this, skin);
            this._boneSkins.push(skin);
            skin.setVisible(display);
        },

        getChildBones: function () {
            return this._childBones;
        },

        getSkins: function () {
            return this._boneSkins;
        },

        displaySkin: function (skin: any, hideOthers: any) {
            var boneSkins = this._boneSkins;
            var boneSkin: any, i: any;
            if (typeof skin === "string") {
                for (i = 0; i < boneSkins.length; i++) {
                    boneSkin = boneSkins[i];
                    if (skin == boneSkin.getName()) {
                        boneSkin.setVisible(true);
                    } else if (hideOthers) {
                        boneSkin.setVisible(false);
                    }
                }
            } else {
                for (i = 0; i < boneSkins.length; i++) {
                    boneSkin = boneSkins[i];
                    if (boneSkin == skin) {
                        boneSkin.setVisible(true);
                    } else if (hideOthers) {
                        boneSkin.setVisible(false);
                    }
                }
            }
        },

        getVisibleSkins: function () {
            var displayingSkins = [];
            var boneSkins = this._boneSkins;
            for (var boneSkin: any, i = 0; i < boneSkins.length; i++) {
                boneSkin = boneSkins[i];
                if (boneSkin.isVisible()) {
                    displayingSkins.push(boneSkin);
                }
            }
            return displayingSkins;
        },

        getRootSkeletonNode: function () {
            return this._rootSkeleton;
        },

        getAllSubBones: function () {
            var allBones = [];
            var boneStack = []; // for avoid recursive
            var childBones = this._childBones;
            for (var i = 0; i < childBones.length; i++) {
                boneStack.push(childBones[i]);
            }

            while (boneStack.length > 0) {
                var top: any = boneStack.pop();
                allBones.push(top);
                var topChildren: any = top.getChildBones();
                for (var j = 0; j < topChildren; j++) {
                    boneStack.push(topChildren[j]);
                }
            }
            return allBones;
        },

        getAllSubSkins: function () {
            var allBones = this.getAllSubBones();
            var allSkins = [];
            for (var i = 0; i < allBones.length; i++) {
                var skins = allBones[i].getSkins();
                for (var j = 0; j < skins.length; j++) {
                    allSkins.push(skins[i]);
                }
            }
            return allSkins;
        },

        addChild: function (child: any, localZOrder: any, tag: any) {
            //child, localZOrder, tag
            //child, localZOrder, name
            Node.prototype.addChild.call(this, child, localZOrder, tag);
            this._addToChildrenListHelper(child);
        },

        removeChild: function (child: any, cleanup: any) {
            if (this._children.indexOf(child) !== -1) {
                Node.prototype.removeChild.call(this, child, cleanup);
                this._removeFromChildrenListHelper(child);
            }
        },

        setBlendFunc: function (blendFunc: any) {
            var ob = this._blendFunc;
            if (blendFunc && ob.src !== blendFunc.src && ob.dst !== blendFunc.dst) {
                this._blendFunc = blendFunc;
                var boneSkins = this._boneSkins;
                for (var boneSkin: any, i = 0; i < boneSkins.length; i++) {
                    boneSkin = boneSkins[i];
                    boneSkin.setBlendFunc(blendFunc);
                }
            }
        },

        getBlendFunc: function () {
            return this._blendFunc;
        },

        setDebugDrawLength: function (length: any) {
            this._rackLength = length;
            this._updateVertices();
        },

        getDebugDrawLength: function () {
            return this._rackLength;
        },

        setDebugDrawWidth: function (width: any) {
            this._rackWidth = width;
            this._updateVertices();
        },

        getDebugDrawWidth: function () {
            return this._rackWidth;
        },

        setDebugDrawEnabled: function (isDebugDraw: any) {
            var renderCmd = this._renderCmd;
            if (renderCmd._debug === isDebugDraw)
                return;

            renderCmd._debug = isDebugDraw;
            renderer.childrenOrderDirty = true;

            if (this._visible && null != this._rootSkeleton) {
                this._rootSkeleton._subBonesDirty = true;
                this._rootSkeleton._subBonesOrderDirty = true;
            }
        },

        isDebugDrawEnabled: function () {
            return this._renderCmd._debug;
        },

        setDebugDrawColor: function (color: any) {
            this._rackColor = color;
        },

        getDebugDrawColor: function () {
            return this._rackColor;
        },

        getVisibleSkinsRect: function () {
            var minx: any, miny: any, maxx: any, maxy = 0;
            minx = miny = maxx = maxy;
            var first = true;

            var displayRect = type.rect(0, 0, 0, 0);
            if (this._renderCmd._debug && this._rootSkeleton != null && this._rootSkeleton._renderCmd._debug) {
                maxx = this._rackWidth;
                maxy = this._rackLength;
                first = false;
            }

            var boneSkins = this._boneSkins;
            for (var skin: any, i = 0; i < boneSkins.length; i++) {
                skin = boneSkins[i];
                var r = skin.getBoundingBox();
                if (!skin.isVisible() || (r.x === 0 && r.y === 0 && r.width === 0 && r.height === 0))
                    continue;

                if (first) {
                    minx = rectGetMinX(r);
                    miny = rectGetMinY(r);
                    maxx = rectGetMaxX(r);
                    maxy = rectGetMaxY(r);

                    first = false;
                } else {
                    minx = Math.min(rectGetMinX(r), minx);
                    miny = Math.min(rectGetMinY(r), miny);
                    maxx = Math.max(rectGetMaxX(r), maxx);
                    maxy = Math.max(rectGetMaxY(r), maxy);
                }
                (displayRect as any).setRect(minx, miny, maxx - minx, maxy - miny);
            }
            return displayRect;
        },

        getBoundingBox: function () {
            var boundingBox = this.getVisibleSkinsRect();
            return rectApplyAffineTransform(boundingBox, this.getNodeToParentAffineTransform());
        },

        batchBoneDrawToSkeleton: function (bone: any) {
        },

        setLocalZOrder: function (localZOrder: any) {
            Node.prototype.setLocalZOrder.call(this, localZOrder);
            if (this._rootSkeleton != null)
                this._rootSkeleton._subBonesOrderDirty = true;
        },

        setName: function (name: any) {
            var rootSkeleton = this._rootSkeleton;
            var oldName = this.getName();
            Node.prototype.setName.call(this, name);
            if (rootSkeleton != null) {
                var oIter = rootSkeleton._subBonesMap[oldName];
                var nIter = rootSkeleton._subBonesMap[name];
                if (oIter && !nIter) {
                    delete rootSkeleton._subBonesMap[oIter];
                    rootSkeleton._subBonesMap[name] = oIter;
                }
            }
        },

        setContentSize: function (contentSize: any) {
            Node.prototype.setContentSize.call(this, contentSize);
            this._updateVertices();
        },

        setAnchorPoint: function (anchorPoint: any) {
            Node.prototype.setAnchorPoint.call(this, anchorPoint);
            this._updateVertices();
        },

        setVisible: function (visible: any) {
            if (this._visible == visible)
                return;
            Node.prototype.setVisible.call(this, visible);
            if (this._rootSkeleton != null) {
                this._rootSkeleton._subBonesDirty = true;
                this._rootSkeleton._subBonesOrderDirty = true;
            }
        },

        _addToChildrenListHelper: function (child: any) {
            if (child instanceof BoneNode) {
                this._addToBoneList(child);
            } else {
                //if (child instanceof SkinNode) {
                this._addToSkinList(child);
                //}
            }
        },

        _removeFromChildrenListHelper: function (child: any) {
            if (child instanceof BoneNode) {
                this._removeFromBoneList(child);
            } else {
                if (child instanceof SkinNode)
                    this._removeFromSkinList(skin);
            }
        },

        _removeFromBoneList: function (bone: any) {
            if (
                this._rootSkeleton != null &&
                bone instanceof uStudio.SkeletonNode &&
                bone._rootSkeleton === this._rootSkeleton
            ) {
                bone._rootSkeleton = null;
                var subBones = bone.getAllSubBones();
                subBones.push(bone);
                for (var subBone: any, i = 0; i < subBones.length; i++) {
                    subBone = subBones[i];
                    subBone._rootSkeleton = null;
                    delete this._rootSkeleton._subBonesMap[subBone.getName()];
                    this._rootSkeleton._subBonesDirty = true;
                    this._rootSkeleton._subBonesOrderDirty = true;
                }
            } else {
                this._rootSkeleton._subBonesDirty = true;
                this._rootSkeleton._subBonesOrderDirty = true;
            }
            arrayRemoveObject(this._childBones, bone);
        },

        _setRootSkeleton: function (rootSkeleton: any) {
            this._rootSkeleton = rootSkeleton;
            var subBones = this.getAllSubBones();
            for (var i = 0; i < subBones.length; i++) {
                this._addToBoneList(subBones[i]);
            }
        },

        _addToBoneList: function (bone: any) {
            if (this._childBones.indexOf(bone) === -1)
                this._childBones.push(bone);
            if (this._rootSkeleton != null) {
                var skeletonNode = bone;
                if (!(skeletonNode instanceof SkinNode) && !bone._rootSkeleton) {// not nest skeleton
                    var subBones = bone.getAllSubBones();
                    subBones.push(bone);
                    for (var subBone: any, i = 0; i < subBones.length; i++) {
                        subBone = subBones[i];
                        subBone._setRootSkeleton(this._rootSkeleton);
                        var bonename = subBone.getName();
                        if (!this._rootSkeleton._subBonesMap[bonename]) {
                            this._rootSkeleton._subBonesMap[subBone.getName()] = subBone;
                            this._rootSkeleton._subBonesDirty = true;
                            this._rootSkeleton._subBonesOrderDirty = true;
                        } else {
                            log("already has a bone named %s in skeleton %s", bonename, this._rootSkeleton.getName());
                            this._rootSkeleton._subBonesDirty = true;
                            this._rootSkeleton._subBonesOrderDirty = true;
                        }
                    }
                }
            }
        },

        _visitSkins: function () {
            var cmd = this._renderCmd;
            // quick return if not visible
            if (!this._visible)
                return;

            var parentCmd = cmd.getParentRenderCmd();
            if (parentCmd)
                cmd._curLevel = parentCmd._curLevel + 1;

            //visit for canvas
            var i: any, children = this._boneSkins, child: any;
            //var i, children = this._children, child;
            cmd._syncStatus(parentCmd);
            var len = children.length;
            if (len > 0) {
                this.sortAllChildren();
                // draw children zOrder < 0
                for (i = 0; i < len; i++) {
                    child = children[i];
                    if (child._localZOrder < 0)
                        child.visit(this);
                    else
                        break;
                }
                for (; i < len; i++)
                    children[i].visit(this);
            }
            cmd._dirtyFlag = 0;
        },

        _addToSkinList: function (skin: any) {
            this._boneSkins.push(skin);
            if (skin.getBlendFunc) {
                var blendFunc = skin.getBlendFunc();
                if (this._blendFunc.src !== blendFunc.src && this._blendFunc.dst !== blendFunc.dst)
                    skin.setBlendFunc(this._blendFunc);
            }
        },

        _removeFromSkinList: function (skin: any) {
            arrayRemoveObject(this._boneSkins, skin);
        },

        sortAllChildren: function () {
            this._sortArray(this._childBones);
            this._sortArray(this._boneSkins);
            Node.prototype.sortAllChildren.call(this);
        },

        _sortArray: function (array: any) {
            if (!array)
                return;
            var len = array.length, i: any, j: any, tmp: any;
            for (i = 1; i < len; i++) {
                tmp = array[i];
                j = i - 1;
                while (j >= 0) {
                    if (tmp._localZOrder < array[j]._localZOrder) {
                        array[j + 1] = array[j];
                    } else if (tmp._localZOrder === array[j]._localZOrder && tmp.arrivalOrder < array[j].arrivalOrder) {
                        array[j + 1] = array[j];
                    } else {
                        break;
                    }
                    j--;
                }
                array[j + 1] = tmp;
            }
        },

        _updateVertices: function () {
            var squareVertices = this._squareVertices,
                anchorPointInPoints = this._renderCmd._anchorPointInPoints;
            if (this._rackLength != squareVertices[2].x - anchorPointInPoints.x ||
                squareVertices[3].y != this._rackWidth / 2 - anchorPointInPoints.y) {

                squareVertices[1].x = squareVertices[1].y = squareVertices[3].y = 0;
                squareVertices[0].x = squareVertices[2].x = this._rackLength * .1;
                squareVertices[2].y = this._rackWidth * .5;
                squareVertices[0].y = -squareVertices[2].y;
                squareVertices[3].x = this._rackLength;

                for (var i = 0; i < squareVertices.length; i++) {
                    squareVertices[i].x += anchorPointInPoints.x;
                    squareVertices[i].y += anchorPointInPoints.y;
                }

                this._renderCmd.updateDebugPoint(squareVertices);
            }
        },

        _createRenderCmd: function () {
            if (_renderType === game.RENDER_TYPE_CANVAS)
                return new (BoneNodeCanvasCmd as any)(this);
            else
                return new (BoneNodeWebGLCmd as any)(this);
        }
    });

    BoneNode.create = function (length: any, color: any) {
        // null
        // length
        // length, color
        return new uUI.BoneNode(length, color);
    };

    var BoneNodeCanvasCmd = (function (this: any) {

        var BoneNodeCanvasCmd = function (this: any, node: any) {
            this._rootCtor(node);
            this._debug = false;
            this._color = color.WHITE;
            this._drawNode = new DrawNode();
        };

        var proto = BoneNodeCanvasCmd.prototype = Object.create(Node.CanvasRenderCmd.prototype);
        proto.constructor = BoneNodeCanvasCmd;

        proto.updateDebugPoint = function (points: any) {
            this._drawNode.clear();
            this._drawNode.drawPoly(points, this._color, 0, this._color);
        };

        proto.transform = function (parentCmd: any, recursive: any) {
            var rootSkeleton = this._node._rootSkeleton;
            this.originTransform(parentCmd, recursive);
            if (rootSkeleton && rootSkeleton._renderCmd._debug) {
                this._drawNode._renderCmd.transform(this);
            }
        };

        return BoneNodeCanvasCmd;

    })();

    var BoneNodeWebGLCmd = (function (this: any) {

        var BoneNodeWebGLCmd = function (this: any, node: any) {
            this._rootCtor(node);
            this._debug = false;
            this._color = color.WHITE;
            this._drawNode = new DrawNode();
        };

        var proto = BoneNodeWebGLCmd.prototype = Object.create(Node.WebGLRenderCmd.prototype);
        proto.constructor = BoneNodeWebGLCmd;

        proto.updateDebugPoint = function (points: any) {
            this._drawNode.clear();
            this._drawNode.drawPoly(points, this._color, 0, this._color);
        };

        proto.transform = function (parentCmd: any, recursive: any) {
            var rootSkeleton = this._node._rootSkeleton;
            this.originTransform(parentCmd, recursive);
            if (rootSkeleton && rootSkeleton._renderCmd._debug) {
                this._drawNode._renderCmd.transform(this);
            }
        };

        return BoneNodeWebGLCmd;

    })();

    return BoneNode;

})();
