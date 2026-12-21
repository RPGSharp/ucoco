import './uNodeCanvasRenderCmd.js'
import { Node } from './uNode.js'
import { color } from '../platform/uTypes.js'
import { GLProgramState } from '../../shaders/uGLProgramState.js'
// ------------------------------ The Node's render command for WebGL ----------------------------------
(function () {
    Node.WebGLRenderCmd = function (renderable: any) {
        this._node = renderable;
        this._anchorPointInPoints = {x: 0, y: 0};
        this._displayedColor = color(255, 255, 255, 255);
        this._glProgramState = null;
    };

    var proto = Node.WebGLRenderCmd.prototype = Object.create(Node.RenderCmd.prototype);
    proto.constructor = Node.WebGLRenderCmd;
    proto._rootCtor = Node.WebGLRenderCmd;

    proto._updateColor = function () {
    };

    proto.setShaderProgram = function (shaderProgram: any) {
        this._glProgramState = GLProgramState.getOrCreateWithGLProgram(shaderProgram);
    };

    proto.getShaderProgram = function () {
        return this._glProgramState ? this._glProgramState.getGLProgram() : null;
    };

    proto.getGLProgramState = function () {
        return this._glProgramState;
    };

    proto.setGLProgramState = function (glProgramState: any) {
        this._glProgramState = glProgramState;
    };

    // Use a property getter/setter for backwards compatability, and
    // to ease the transition from using glPrograms directly, to 
    // using glProgramStates. 
    Object.defineProperty(proto, '_shaderProgram', {
        set: function (value: any) { this.setShaderProgram(value); },
        get: function () { return this.getShaderProgram(); }
    });
    /** @expose */
    proto._shaderProgram;
})();
