import { p } from '../../../core/cocoa/uGeometry.js'
import { size } from '../../../core/cocoa/uGeometry.js'
import { rect } from '../../../core/cocoa/uGeometry.js'
import { rectGetMinX } from '../../../core/cocoa/uGeometry.js'
import { rectGetMinY } from '../../../core/cocoa/uGeometry.js'
import { rectGetMaxX } from '../../../core/cocoa/uGeometry.js'
import { rectGetMaxY } from '../../../core/cocoa/uGeometry.js'
import { rectApplyAffineTransform } from '../../../core/cocoa/uAffineTransform.js'
import { renderer } from '../../uBoot.js'
import { uStudio } from '../CocoStudio.js'
//9980397

/**
 * SkeletonNode
 * base class
 * @class */
uStudio.SkeletonNode = (function () {

    var BoneNode = uStudio.BoneNode;

    var type = {
        p: p,
        size: size,
        rect: rect
    };

    var SkeletonNode = BoneNode.extend(/** @lends uStudio.SkeletonNode# */{
        _subBonesMap: null,

        _squareVertices: null,
        _squareColors: null,
        _noMVPVertices: null,
        _skinGroupMap: null,

        _sortedAllBonesDirty: false,
        _sortedAllBones: null,
        _batchedBoneVetices: null,
        _batchedBoneColors: null,
        _batchedVeticesCount: null,
        _batchBoneCommand: null,
        _subOrderedAllBones: null,

        ctor: function () {
            this._squareVertices = [
                {x: 0, y: 0}, {x: 0, y: 0}, {x: 0, y: 0}, {x: 0, y: 0},
                {x: 0, y: 0}, {x: 0, y: 0}, {x: 0, y: 0}, {x: 0, y: 0}
            ];
            this._rootSkeleton = this;
            BoneNode.prototype.ctor.call(this);
            this._subBonesMap = {};
            this._subOrderedAllBones = [];

            this._skinGroupMap = {};

            this._rackLength = this._rackWidth = 20;
            this._updateVertices();
        },

        getBoneNode: function (boneName: any) {
            var item = this._subBonesMap[boneName];
            if (item)
                return item;
            return null;
        },

        getAllSubBonesMap: function () {
            return this._subBonesMap;
        },

        changeSkins: function (boneSkinNameMap: any) {
            //boneSkinNameMap
            //suitName
            if (typeof boneSkinNameMap === "object") {
                var boneSkin: any;
                for (var name in boneSkinNameMap) {
                    boneSkin = boneSkinNameMap[name];
                    var bone = this.getBoneNode(name);
                    if (null !== bone)
                        bone.displaySkin(boneSkin, true);
                }
            } else {
                var suit = this._suitMap[boneSkinNameMap/*suitName*/];
                if (suit)
                    this.changeSkins(suit, true);
            }
        },

        addSkinGroup: function (groupName: any, boneSkinNameMap: any) {
            this._skinGroupMap[groupName] = boneSkinNameMap;
        },

        getBoundingBox: function () {
            var minx: any, miny: any, maxx: any, maxy = 0;
            minx = miny = maxx = maxy;
            var boundingBox = this.getVisibleSkinsRect();
            var first = true;
            if (boundingBox.x !== 0 || boundingBox.y !== 0 || boundingBox.width !== 0 || boundingBox.height !== 0) {
                minx = rectGetMinX(boundingBox);
                miny = rectGetMinY(boundingBox);
                maxx = rectGetMaxX(boundingBox);
                maxy = rectGetMaxY(boundingBox);
                first = false;
            }
            var allBones = this.getAllSubBones();
            for (var bone: any, i = 0; i < allBones.length; i++) {
                bone = allBones[i];
                var r = rectApplyAffineTransform(bone.getVisibleSkinsRect(), bone.getNodeToParentTransform(bone.getRootSkeletonNode()));
                if (r.x === 0 && r.y === 0 && r.width === 0 && r.height === 0)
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
            }
            boundingBox.x = minx;
            boundingBox.y = miny;
            boundingBox.width = maxx - minx;
            boundingBox.height = maxy - miny;
            return rectApplyAffineTransform(boundingBox, this.getNodeToParentTransform());
        },

        _visit: function (parentCmd: any) {
            var cmd = this._renderCmd;
            parentCmd = parentCmd || cmd.getParentRenderCmd();

            // quick return if not visible
            if (!this._visible) {
                cmd._propagateFlagsDown(parentCmd);
                return;
            }
            cmd._syncStatus(parentCmd);

            var i: any, node: any;
            if (this._children.length !== 0) {
                for (i = 0; i < this._children.length; i++) {
                    node = this._children[i];
                    node.visit(this);
                }
            }

            this._checkSubBonesDirty();
            var subOrderedAllBones = this._subOrderedAllBones,
                subOrderedBone: any, subOrderedBoneCmd: any;
            for (i = 0; i < subOrderedAllBones.length; i++) {
                subOrderedBone = subOrderedAllBones[i];
                subOrderedBone._visitSkins();
            }

            if (cmd._debug)
                for (i = 0; i < subOrderedAllBones.length; i++) {
                    subOrderedBoneCmd = subOrderedAllBones[i]._renderCmd;
                    renderer.pushRenderCommand(subOrderedBoneCmd._drawNode._renderCmd);
                }
            cmd._dirtyFlag = 0;
        },

        _checkSubBonesDirty: function () {
            if (this._subBonesDirty) {
                this._updateOrderedAllbones();
                this._subBonesDirty = false;
            }
            if (this._subBonesOrderDirty) {
                this._sortOrderedAllBones();
                this._subBonesOrderDirty = false;
            }
        },

        _updateOrderedAllbones: function () {
            this._subOrderedAllBones.length = 0;
            // update sub bones, get All Visible SubBones
            // get all sub bones as visit with visible
            var boneStack = [];
            var childBones = this._childBones;
            for (var bone: any, i = 0; i < childBones.length; i++) {
                bone = childBones[i];
                if (bone.isVisible())
                    boneStack.push(bone);
            }
            while (boneStack.length > 0) {
                var top = boneStack.pop();
                var topCmd = top._renderCmd;
                topCmd._syncStatus(topCmd.getParentRenderCmd());
                this._subOrderedAllBones.push(top);

                var topChildren = top.getChildBones();

                for (var childbone: any, i = 0; i < topChildren.length; i++) {
                    childbone = topChildren[i];
                    if (childbone.isVisible())
                        boneStack.push(childbone);
                }
            }
        },

        _sortOrderedAllBones: function () {
            this._sortArray(this._subOrderedAllBones);
        },

        // protected
        _updateVertices: function () {
            var squareVertices = this._squareVertices,
                anchorPointInPoints = this._renderCmd._anchorPointInPoints;
            if (this._rackLength != squareVertices[6].x - anchorPointInPoints.x ||
                this._rackWidth != squareVertices[3].y - anchorPointInPoints.y) {
                var radiusl = this._rackLength * .5;
                var radiusw = this._rackWidth * .5;
                var radiusl_2 = radiusl * .25;
                var radiusw_2 = radiusw * .25;
                squareVertices[5].y = squareVertices[2].y = squareVertices[1].y = squareVertices[6].y
                    = squareVertices[0].x = squareVertices[4].x = squareVertices[7].x = squareVertices[3].x = .0;
                squareVertices[5].x = -radiusl; squareVertices[0].y = -radiusw;
                squareVertices[6].x = radiusl;  squareVertices[3].y = radiusw;
                squareVertices[1].x = radiusl_2; squareVertices[7].y = radiusw_2;
                squareVertices[2].x = -radiusl_2; squareVertices[4].y = -radiusw_2;
                for (var i = 0; i < squareVertices.length; i++) {
                    squareVertices[i].x += anchorPointInPoints.x;
                    squareVertices[i].y += anchorPointInPoints.y;
                }
            }
        },

        _updateAllDrawBones: function () {
            this._subDrawBones = {}; //.clear()
            for (var name in this._subBonesMap) {
                var bone = this._subBonesMap[name];
                if (bone.isVisible() && bone.isDebugDrawEnabled())
                    this._subDrawBones.push(bone);
            }
            this._sortArray(this._sortedAllBones);
            this._subDrawBones = false;
        }

    });

    SkeletonNode.create = function () {
        return new SkeletonNode;
    };

    return SkeletonNode;

})();
