import { renderer } from '../../../../components/uBoot.js'
import { view } from '../../../../components/uBoot.js'
import { _renderContext } from '../../../../components/uBoot.js'
import { uUI } from '../../system/CocosGUI.js'
(function () {
    if (!uUI.ProtectedNode.CanvasRenderCmd)
        return;
    uUI.ScrollView.CanvasRenderCmd = function (renderable: any) {
        this._layoutCmdCtor(renderable);
        //this._needDraw = true;
        this._dirty = false;
    };

    var proto = uUI.ScrollView.CanvasRenderCmd.prototype = Object.create(uUI.Layout.CanvasRenderCmd.prototype);
    proto.constructor = uUI.ScrollView.CanvasRenderCmd;

    proto.rendering = function (ctx: any) {
        var currentID = this._node.__instanceId;
        var i: any, locCmds = renderer._cacheToCanvasCmds[currentID], len: any,
            scaleX = view.getScaleX(),
            scaleY = view.getScaleY();
        var context = ctx || _renderContext;
        context.computeRealOffsetY();

        this._node.updateChildren();

        for (i = 0, len = locCmds.length; i < len; i++) {
            var checkNode = locCmds[i]._node;
            if (checkNode instanceof uUI.ScrollView)
                continue;
            if (checkNode && checkNode._parent && checkNode._parent._inViewRect === false)
                continue;
            locCmds[i].rendering(context, scaleX, scaleY);
        }
    };
})();
