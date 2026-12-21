// Legacy globals kept for type checking only; runtime behavior is unchanged.
declare const gl: any
import { renderer } from '../../../../components/uBoot.js'
import { _renderContext } from '../../../../components/uBoot.js'
import { uUI } from '../../system/CocosGUI.js'
(function () {
    if (!uUI.ProtectedNode.WebGLRenderCmd)
        return;
    uUI.ScrollView.WebGLRenderCmd = function (renderable: any) {
        this._layoutCmdCtor(renderable);
        this._needDraw = true;
        this._dirty = false;
    };

    var proto = uUI.ScrollView.WebGLRenderCmd.prototype = Object.create(uUI.Layout.WebGLRenderCmd.prototype);
    proto.constructor = uUI.ScrollView.WebGLRenderCmd;

    proto.rendering = function (ctx: any) {
        var currentID = this._node.__instanceId,
            locCmds = renderer._cacheToBufferCmds[currentID],
            i: any, len: any, checkNode: any, cmd: any,
            context = ctx || _renderContext;
        if (!locCmds) {
            return;
        }

        this._node.updateChildren();

        // Reset buffer for rendering
        context.bindBuffer(gl.ARRAY_BUFFER, null);

        for (i = 0, len = locCmds.length; i < len; i++) {
            cmd = locCmds[i];
            checkNode = cmd._node;
            if (checkNode && checkNode._parent && checkNode._parent._inViewRect === false)
                continue;

            if (cmd.uploadData) {
                renderer._uploadBufferData(cmd);
            }
            else {
                if (cmd._batchingSize > 0) {
                    renderer._batchRendering();
                }
                cmd.rendering(context);
            }
            renderer._batchRendering();
        }
    };
})();
