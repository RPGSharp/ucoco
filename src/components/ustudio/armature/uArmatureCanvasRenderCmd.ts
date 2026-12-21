import { Node } from '../../../core/base-nodes/uNode.js'
import { p } from '../../../core/cocoa/uGeometry.js'
import { Point } from '../../../core/cocoa/uGeometry.js'
import { CustomRenderCmd } from '../../../core/base-nodes/uNodeCanvasRenderCmd.js'
import { inject } from '../../../core/platform/uClass.js'
import { _renderContext } from '../../uBoot.js'
import { affineTransformConcatIn } from '../../../core/cocoa/uAffineTransform.js'
import { BlendFunc } from '../../../core/platform/uTypes.js'
import { renderer } from '../../uBoot.js'
import { uStudio } from '../CocoStudio.js'
(function () {
    uStudio.Armature.RenderCmd = {
        _updateAnchorPointInPoint: function () {
            var node = this._node;
            var contentSize = node._contentSize, anchorPoint = node._anchorPoint, offsetPoint = node._offsetPoint;
            this._anchorPointInPoints.x = contentSize.width * anchorPoint.x - offsetPoint.x;
            this._anchorPointInPoints.y = contentSize.height * anchorPoint.y - offsetPoint.y;

            this._realAnchorPointInPoints.x = contentSize.width * anchorPoint.x;
            this._realAnchorPointInPoints.y = contentSize.height * anchorPoint.y;
            this.setDirtyFlag(Node._dirtyFlags.transformDirty);
        },

        getAnchorPointInPoints: function () {
            return p(this._realAnchorPointInPoints);
        }
    };
})();

(function () {
    uStudio.Armature.CanvasRenderCmd = function (renderableObject: any) {
        this._rootCtor(renderableObject);
        this._needDraw = true;

        this._realAnchorPointInPoints = new Point(0, 0);
        this._canUseDirtyRegion = true;
        this._startRenderCmd = new CustomRenderCmd(this, this._startCmdCallback);
        this._RestoreRenderCmd = new CustomRenderCmd(this, this._RestoreCmdCallback);
        this._startRenderCmd._canUseDirtyRegion = true;
        this._RestoreRenderCmd._canUseDirtyRegion = true;

        this._transform = {a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0};
        this._worldTransform = {a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0};
    };

    var proto = uStudio.Armature.CanvasRenderCmd.prototype = Object.create(Node.CanvasRenderCmd.prototype);
    inject(uStudio.Armature.RenderCmd, proto);
    proto.constructor = uStudio.Armature.CanvasRenderCmd;

    proto._startCmdCallback = function (ctx: any, scaleX: any, scaleY: any) {
        var node = this._node, parent = node._parent;
        this.transform(parent ? parent._renderCmd : null);

        var wrapper = ctx || _renderContext;
        wrapper.save();
        //set to armature mode
        wrapper._switchToArmatureMode(true, this._worldTransform, scaleX, scaleY);
    };

    proto.transform = function (parentCmd: any, recursive: any) {
        this.originTransform(parentCmd, recursive);

        var locChildren = this._node._children;
        for (var i = 0, len = locChildren.length; i < len; i++) {
            var selBone = locChildren[i];
            var boneCmd = selBone._renderCmd;
            if (selBone && selBone.getDisplayRenderNode) {
                var boneType = selBone.getDisplayRenderNodeType();
                var selNode = selBone.getDisplayRenderNode();
                if (selNode && selNode._renderCmd) {
                    var cmd = selNode._renderCmd;
                    cmd.transform(null);   //must be null, use transform in armature mode
                    if (boneType !== uStudio.DISPLAY_TYPE_ARMATURE && boneType !== uStudio.DISPLAY_TYPE_SPRITE) {
                        affineTransformConcatIn(cmd._worldTransform, selBone._worldTransform);
                    }

                    //update displayNode's color and opacity, because skin didn't call visit()
                    var flags = Node._dirtyFlags, locFlag = cmd._dirtyFlag, boneFlag = boneCmd._dirtyFlag;
                    var colorDirty = boneFlag & flags.colorDirty,
                        opacityDirty = boneFlag & flags.opacityDirty;
                    if (colorDirty)
                        boneCmd._updateDisplayColor(this._displayedColor);
                    if (opacityDirty)
                        boneCmd._updateDisplayOpacity(this._displayedOpacity);
                    if (colorDirty || opacityDirty)
                        boneCmd._updateColor();

                    var parentColor = selBone._renderCmd._displayedColor, parentOpacity = selBone._renderCmd._displayedOpacity;
                    colorDirty = locFlag & flags.colorDirty;
                    opacityDirty = locFlag & flags.opacityDirty;
                    if (colorDirty)
                        cmd._updateDisplayColor(parentColor);
                    if (opacityDirty)
                        cmd._updateDisplayOpacity(parentOpacity);
                    if (colorDirty || opacityDirty) {
                        cmd._updateColor();
                    }
                }
            }
        }
    };

    proto._RestoreCmdCallback = function (wrapper: any) {
        this._cacheDirty = false;
        wrapper._switchToArmatureMode(false);
        wrapper.restore();
    };

    proto.initShaderCache = function () {
    };
    proto.setShaderProgram = function () {
    };
    proto.updateChildPosition = function (dis: any, bone: any) {
        dis.visit();
        // renderer.pushRenderCommand(dis._renderCmd);
    };

    proto.rendering = function (ctx: any, scaleX: any, scaleY: any) {
        var node = this._node;
        var locChildren = node._children;
        var alphaPremultiplied = BlendFunc.ALPHA_PREMULTIPLIED, alphaNonPremultipled = BlendFunc.ALPHA_NON_PREMULTIPLIED;
        for (var i = 0, len = locChildren.length; i < len; i++) {
            var selBone = locChildren[i];
            if (selBone && selBone.getDisplayRenderNode) {
                var selNode = selBone.getDisplayRenderNode();
                if (null === selNode)
                    continue;

                selBone._renderCmd._syncStatus(this);
                switch (selBone.getDisplayRenderNodeType()) {
                    case uStudio.DISPLAY_TYPE_SPRITE:
                        selNode.visit(selBone);
                        break;
                    case uStudio.DISPLAY_TYPE_ARMATURE:
                        selNode._renderCmd.rendering(ctx, scaleX, scaleY);
                        break;
                    default:
                        selNode.visit(selBone);
                        break;
                }
            } else if (selBone instanceof Node) {
                this._visitNormalChild(selBone);
                // selBone.visit(this);
            }
        }
    };

    proto._visitNormalChild = function (childNode: any) {
        if (!childNode)
            return;

        var cmd = childNode._renderCmd;
        // quick return if not visible
        if (!childNode._visible)
            return;
        cmd._curLevel = this._curLevel + 1;

        //visit for canvas
        var i: any, children = childNode._children, child: any;
        cmd._syncStatus(this);
        //because armature use transform, not setTransform
        cmd.transform(null);

        var len = children.length;
        if (len > 0) {
            childNode.sortAllChildren();
            // draw children zOrder < 0
            for (i = 0; i < len; i++) {
                child = children[i];
                if (child._localZOrder < 0)
                    child.visit(childNode);
                else
                    break;
            }
            renderer.pushRenderCommand(cmd);
            for (; i < len; i++)
                children[i].visit(childNode);
        } else {
            renderer.pushRenderCommand(cmd);
        }
        this._dirtyFlag = 0;
    };

    proto.visit = function (parentCmd: any) {
        var node = this._node;
        // quick return if not visible. children won't be drawn.
        if (!node._visible)
            return;

        this._syncStatus(parentCmd);
        node.sortAllChildren();

        renderer.pushRenderCommand(this._startRenderCmd);
        this.rendering();
        renderer.pushRenderCommand(this._RestoreRenderCmd);

        this._cacheDirty = false;
    };
})();
