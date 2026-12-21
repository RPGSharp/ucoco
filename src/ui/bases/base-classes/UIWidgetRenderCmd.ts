import './uProtectedNodeCanvasRenderCmd.js'
import './uProtectedNodeWebGLRenderCmd.js'
import { onGameReady } from '../../../RuntimeState.js'
import { _renderType } from '../../../components/uBoot.js'
import { ProtectedNode } from './uProtectedNode.js'
import { renderer } from '../../../components/uBoot.js'
import { uUI } from '../system/CocosGUI.js'
onGameReady(function (game: any) {
game.addEventListener(game.EVENT_RENDERER_INITED, function () {
    if (_renderType === game.RENDER_TYPE_CANVAS) {
        uUI.Widget.CanvasRenderCmd = function (renderable: any) {
            this._pNodeCmdCtor(renderable);
            this._needDraw = false;
        };

        var proto = uUI.Widget.CanvasRenderCmd.prototype = Object.create(ProtectedNode.CanvasRenderCmd.prototype);
        proto.constructor = uUI.Widget.CanvasRenderCmd;

        proto.visit = function (parentCmd: any) {
            var node = this._node;

            parentCmd = parentCmd || this.getParentRenderCmd();
            if (parentCmd)
                this._curLevel = parentCmd._curLevel + 1;

            if (isNaN(node._customZ)) {
                node._vertexZ = renderer.assignedZ;
                renderer.assignedZ += renderer.assignedZStep;
            }

            node._adaptRenderers();
            this._syncStatus(parentCmd);
        };

        proto.transform = function (parentCmd: any, recursive: any) {
            if (!this._transform) {
                this._transform = {a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0};
                this._worldTransform = {a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0};
            }

            var node = this._node;
            if (node._visible && node._running) {
                node._adaptRenderers();
                if(!this._usingLayoutComponent){
                    var widgetParent = node.getWidgetParent();
                    if (widgetParent) {
                        var parentSize = widgetParent.getContentSize();
                        if (parentSize.width !== 0 && parentSize.height !== 0) {
                            node._position.x = parentSize.width * node._positionPercent.x;
                            node._position.y = parentSize.height * node._positionPercent.y;
                        }
                    }
                }
                this.pNodeTransform(parentCmd, recursive);
            }
        };

        proto.widgetTransform = proto.transform;
    } else {
        uUI.Widget.WebGLRenderCmd = function (renderable: any) {
            this._pNodeCmdCtor(renderable);
            this._needDraw = false;
        };

        var proto = uUI.Widget.WebGLRenderCmd.prototype = Object.create(ProtectedNode.WebGLRenderCmd.prototype);
        proto.constructor = uUI.Widget.WebGLRenderCmd;

        proto.visit = function (parentCmd: any) {
            var node = this._node;

            parentCmd = parentCmd || this.getParentRenderCmd();
            if (parentCmd)
                this._curLevel = parentCmd._curLevel + 1;

            if (isNaN(node._customZ)) {
                node._vertexZ = renderer.assignedZ;
                renderer.assignedZ += renderer.assignedZStep;
            }

            node._adaptRenderers();
            this._syncStatus(parentCmd);
        };

        proto.transform = function (parentCmd: any, recursive: any) {
            if (!this._transform) {
                this._transform = {a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0};
                this._worldTransform = {a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0};
            }

            var node = this._node;
            if (node._visible && node._running) {
                node._adaptRenderers();

                if(!this._usingLayoutComponent) {
                    var widgetParent = node.getWidgetParent();
                    if (widgetParent) {
                        var parentSize = widgetParent.getContentSize();
                        if (parentSize.width !== 0 && parentSize.height !== 0) {
                            node._position.x = parentSize.width * node._positionPercent.x;
                            node._position.y = parentSize.height * node._positionPercent.y;
                        }
                    }
                }
                this.pNodeTransform(parentCmd, recursive);
            }
        };

        proto.widgetTransform = proto.transform;
    }
});
})
