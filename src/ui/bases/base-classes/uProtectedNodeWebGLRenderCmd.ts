import '../../../core/base-nodes/uNodeWebGLRenderCmd.js'
import { Node } from '../../../core/base-nodes/uNode.js'
import { ProtectedNode } from './uProtectedNode.js'
import { inject } from '../../../core/platform/uClass.js'
(function () {
    if (!Node.WebGLRenderCmd)
        return;
    ProtectedNode.WebGLRenderCmd = function (renderable: any) {
        this._rootCtor(renderable);
    };

    var proto = ProtectedNode.WebGLRenderCmd.prototype = Object.create(Node.WebGLRenderCmd.prototype);
    inject(ProtectedNode.RenderCmd, proto);
    proto.constructor = ProtectedNode.WebGLRenderCmd;
    proto._pNodeCmdCtor = ProtectedNode.WebGLRenderCmd;

    proto.transform = function (parentCmd: any, recursive: any) {
        this.originTransform(parentCmd, recursive);

        var i: any, len: any,
            locChildren = this._node._protectedChildren;
        if (recursive && locChildren && locChildren.length !== 0) {
            for (i = 0, len = locChildren.length; i < len; i++) {
                locChildren[i]._renderCmd.transform(this, recursive);
            }
        }
    };

    proto.pNodeTransform = proto.transform;
})();
