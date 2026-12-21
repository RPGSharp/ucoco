import '../core/base-nodes/uNodeWebGLRenderCmd.js'
import { NodeGrid } from './uNodeGrid.js'
import { CustomRenderCmd } from '../core/base-nodes/uNodeCanvasRenderCmd.js'
import { Node } from '../core/base-nodes/uNode.js'
import { current_stack } from '../kazmath/gl/Matrix.js'
import { renderer } from '../components/uBoot.js'
(function () {
    NodeGrid.WebGLRenderCmd = function (renderable: any) {
        this._rootCtor(renderable);
        this._needDraw = false;
        this._gridBeginCommand = new CustomRenderCmd(this, this.onGridBeginDraw);
        this._gridEndCommand = new CustomRenderCmd(this, this.onGridEndDraw);
    };

    var proto = NodeGrid.WebGLRenderCmd.prototype = Object.create(Node.WebGLRenderCmd.prototype);
    proto.constructor = NodeGrid.WebGLRenderCmd;

    proto.visit = function (parentCmd: any) {
        var node = this._node;
        // quick return if not visible
        if (!node._visible)
            return;

        parentCmd = parentCmd || this.getParentRenderCmd();
        if (parentCmd)
            this._curLevel = parentCmd._curLevel + 1;

        var currentStack: any = current_stack;
        currentStack.stack.push(currentStack.top);
        this._syncStatus(parentCmd);
        currentStack.top = this._stackMatrix;

        /*var beforeProjectionType = director.PROJECTION_DEFAULT;
         if (locGrid && locGrid._active) {
         //var backMatrix = new kmMat4();
         //kmMat4Assign(backMatrix, this._stackMatrix);

         beforeProjectionType = director.getProjection();
         //locGrid.set2DProjection();

         //reset this._stackMatrix to current_stack.top
         //kmMat4Assign(currentStack.top, backMatrix);
         }*/
        renderer.pushRenderCommand(this._gridBeginCommand);

        if (node._target)
            node._target.visit();

        var locChildren = node._children;
        if (locChildren && locChildren.length > 0) {
            var childLen = locChildren.length;
            node.sortAllChildren();
            // draw children
            for (var i = 0; i < childLen; i++) {
                var child = locChildren[i];
                child && child.visit();
            }
        }

        //if (locGrid && locGrid._active) {
        //director.setProjection(beforeProjectionType);
        //}
        renderer.pushRenderCommand(this._gridEndCommand);

        this._dirtyFlag = 0;
        currentStack.top = currentStack.stack.pop();
    };

    proto.onGridBeginDraw = function () {
        var locGrid = this._node.grid;
        if (locGrid && locGrid._active)
            locGrid.beforeDraw();
    };

    proto.onGridEndDraw = function () {
        var locGrid = this._node.grid;
        if (locGrid && locGrid._active)
            locGrid.afterDraw(this._node);
    };
})();
