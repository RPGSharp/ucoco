import '../../../../core/sprites/uSpriteCanvasRenderCmd.js'
import '../../../../core/sprites/uSpriteWebGLRenderCmd.js'
import { Node } from '../../../../core/base-nodes/uNode.js'
import { affineTransformConcatIn } from '../../../../core/cocoa/uAffineTransform.js'
import { affineTransformConcat } from '../../../../core/cocoa/uAffineTransform.js'
import { pointApplyAffineTransform } from '../../../../core/cocoa/uAffineTransform.js'
import { Sprite } from '../../../../core/sprites/uSprite.js'
import { inject } from '../../../../core/platform/uClass.js'
import { uStudio } from '../../CocoStudio.js'
(function () {
    uStudio.Skin.RenderCmd = {
        _realWorldTM: null,
        transform: function (parentCmd: any, recursive: any) {
            if (!this._transform) {
                this._transform = {a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0};
                this._worldTransform = {a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0};
            }

            var node = this._node,
                pt = parentCmd ? parentCmd._worldTransform : null,
                t = this._transform,
                wt = this._worldTransform,
                dirty = this._dirtyFlag & Node._dirtyFlags.transformDirty;

            if (dirty || pt) {
                this.originTransform();
                affineTransformConcatIn(this._transform, node.bone.getNodeToArmatureTransform());
                this._dirtyFlag &= ~Node._dirtyFlags.transformDirty;
            }

            if (pt) {
                wt.a = t.a * pt.a + t.b * pt.c;
                wt.b = t.a * pt.b + t.b * pt.d;
                wt.c = t.c * pt.a + t.d * pt.c;
                wt.d = t.c * pt.b + t.d * pt.d;
                wt.tx = t.tx * pt.a + t.ty * pt.c + pt.tx;
                wt.ty = t.tx * pt.b + t.ty * pt.d + pt.ty;

                var vertices = this._vertices;
                if (vertices) {
                    var lx = node._offsetPosition.x, rx = lx + node._rect.width,
                        by = node._offsetPosition.y, ty = by + node._rect.height;

                    vertices[0].x = lx * wt.a + ty * wt.c + wt.tx; // tl
                    vertices[0].y = lx * wt.b + ty * wt.d + wt.ty;
                    vertices[1].x = lx * wt.a + by * wt.c + wt.tx; // bl
                    vertices[1].y = lx * wt.b + by * wt.d + wt.ty;
                    vertices[2].x = rx * wt.a + ty * wt.c + wt.tx; // tr
                    vertices[2].y = rx * wt.b + ty * wt.d + wt.ty;
                    vertices[3].x = rx * wt.a + by * wt.c + wt.tx; // br
                    vertices[3].y = rx * wt.b + by * wt.d + wt.ty;
                }
            }
            else {
                wt.a = t.a;
                wt.b = t.b;
                wt.c = t.c;
                wt.d = t.d;
                wt.tx = t.tx;
                wt.ty = t.ty;
            }
            var rwtm = this._realWorldTM;
            if (rwtm) {
                rwtm.a = t.a; rwtm.b = t.b; rwtm.c = t.c; rwtm.d = t.d; rwtm.tx = t.tx; rwtm.ty = t.ty;
                affineTransformConcatIn(rwtm, this._node.bone.getArmature()._renderCmd._worldTransform);
            }
        },

        getNodeToWorldTransform: function () {
            return affineTransformConcat(this._transform, this._node.bone.getArmature().getNodeToWorldTransform());
        },

        getNodeToWorldTransformAR: function () {
            var displayTransform = this._transform, node = this._node;
            this._anchorPointInPoints = pointApplyAffineTransform(this._anchorPointInPoints, displayTransform);
            displayTransform.tx = this._anchorPointInPoints.x;
            displayTransform.ty = this._anchorPointInPoints.y;
            return affineTransformConcat(displayTransform, node.bone.getArmature().getNodeToWorldTransform());
        }
    };

    uStudio.Skin.CanvasRenderCmd = function (renderable: any) {
        this._spriteCmdCtor(renderable);
        this._realWorldTM = {a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0};
    };

    var proto = uStudio.Skin.CanvasRenderCmd.prototype = Object.create(Sprite.CanvasRenderCmd.prototype);
    inject(uStudio.Skin.RenderCmd, proto);

    proto.constructor = uStudio.Skin.CanvasRenderCmd;

    proto._updateCurrentRegions = function () {
        var temp = this._currentRegion;
        this._currentRegion = this._oldRegion;
        this._oldRegion = temp;
        //hittest will call the transform, and set region flag to DirtyDouble, and the changes need to be considered for rendering
        if (Node.CanvasRenderCmd.RegionStatus.DirtyDouble === this._regionFlag && (!this._currentRegion.isEmpty())) {
            this._oldRegion.union(this._currentRegion);
        }
        this._currentRegion.updateRegion(this.getLocalBB(), this._realWorldTM);
    };

    uStudio.Skin.WebGLRenderCmd = function (renderable: any) {
        this._spriteCmdCtor(renderable);
    };

    proto = uStudio.Skin.WebGLRenderCmd.prototype = Object.create(Sprite.WebGLRenderCmd.prototype);
    inject(uStudio.Skin.RenderCmd, proto);
    proto.constructor = uStudio.Skin.WebGLRenderCmd;
})();
