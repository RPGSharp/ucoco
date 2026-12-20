import { renderer } from '../../../../CCBoot.js'
import { _renderContext } from '../../../../CCBoot.js'
import { ccui } from '../../system/CocosGUI.js'
(function () {
    if (!ccui.ProtectedNode.WebGLRenderCmd)
        return;
    ccui.ScrollView.WebGLRenderCmd = function (renderable) {
        this._layoutCmdCtor(renderable);
        this._needDraw = true;
        this._dirty = false;
    };

    var proto = ccui.ScrollView.WebGLRenderCmd.prototype = Object.create(ccui.Layout.WebGLRenderCmd.prototype);
    proto.constructor = ccui.ScrollView.WebGLRenderCmd;

    proto.rendering = function (ctx) {
        var currentID = this._node.__instanceId,
            locCmds = renderer._cacheToBufferCmds[currentID],
            i, len, checkNode, cmd,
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
