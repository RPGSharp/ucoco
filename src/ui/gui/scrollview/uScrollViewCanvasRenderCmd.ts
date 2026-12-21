import '../../../core/layers/uLayerCanvasRenderCmd.js'
import { ScrollView } from './uScrollView.js'
import { CustomRenderCmd } from '../../../core/base-nodes/uNodeCanvasRenderCmd.js'
import { Layer } from '../../../core/layers/uLayer.js'
import { _renderContext } from '../../../components/uBoot.js'
(function () {
    ScrollView.CanvasRenderCmd = function (renderable: any) {
        this._layerCmdCtor(renderable);
        this._needDraw = false;

        this.startCmd = new CustomRenderCmd(this, this._startCmd);
        this.startCmd._canUseDirtyRegion = true;
        this.endCmd = new CustomRenderCmd(this, this._endCmd);
        this.endCmd._canUseDirtyRegion = true;
    };

    var proto = ScrollView.CanvasRenderCmd.prototype = Object.create(Layer.CanvasRenderCmd.prototype);
    proto.constructor = ScrollView.CanvasRenderCmd;

    proto._startCmd = function (ctx: any, scaleX: any, scaleY: any) {
        var node = this._node;
        var wrapper = ctx || _renderContext, context = wrapper.getContext();
        wrapper.save();

        if (node._clippingToBounds) {
            this._scissorRestored = false;
            wrapper.setTransform(this._worldTransform, scaleX, scaleY);

            var locScaleX = node.getScaleX(), locScaleY = node.getScaleY();

            var getWidth = (node._viewSize.width * locScaleX);
            var getHeight = (node._viewSize.height * locScaleY);

            context.beginPath();
            context.rect(0, 0, getWidth, -getHeight);
            context.closePath();
            context.clip();
        }
    };

    proto._endCmd = function (wrapper: any) {
        wrapper = wrapper || _renderContext;
        wrapper.restore();
    };
})();
