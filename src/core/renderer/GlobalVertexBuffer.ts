// Legacy globals/types kept for type checking only; runtime behavior is unchanged.
declare const gl: any
import { V3F_C4B_T2F_Quad } from '../platform/uTypes.js'
var GlobalVertexBuffer = (function (this: any, ) {

var VERTICES_SIZE = 888;

var GlobalVertexBuffer = function (this: any, gl: any, byteLength: any) {
    // WebGL buffer
    this.gl = gl;
    this.vertexBuffer = gl.createBuffer();

    this.size = VERTICES_SIZE;
    this.byteLength = byteLength || VERTICES_SIZE * 4 * V3F_C4B_T2F_Quad.BYTES_PER_ELEMENT;
    
    // buffer data and views
    this.data = new ArrayBuffer(this.byteLength);
    this.dataArray = new Float32Array(this.data);

    // Init buffer data
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, this.dataArray, gl.DYNAMIC_DRAW);

    this._dirty = false;
    this._spaces = {
        0: this.byteLength
    };
};
GlobalVertexBuffer.prototype = {
    constructor: GlobalVertexBuffer,

    allocBuffer: function (offset: any, size: any) {
        var space = this._spaces[offset];
        if (space && space >= size) {
            // Remove the space
            delete this._spaces[offset];
            if (space > size) {
                var newOffset = offset + size;
                this._spaces[newOffset] = space - size;
            }
            return true;
        }
        else {
            return false;
        }
    },

    requestBuffer: function (size: any) {
        var key: any, offset: any, available: any;
        for (key in this._spaces) {
            offset = parseInt(key);
            available = this._spaces[key];
            if (available >= size && this.allocBuffer(offset, size)) {
                return offset;
            }
        }
        return -1;
    },

    freeBuffer: function (offset: any, size: any) {
        var spaces = this._spaces;
        var i: any, key: any, end: any;
        // Merge with previous space
        for (key in spaces) {
            i = parseInt(key);
            if (i > offset) {
                break;
            }
            if (i + spaces[key] >= offset) {
                size = size + offset - i;
                offset = i;
                break;
            }
        }

        end = offset + size;
        // Merge with next space 
        if (this._spaces[end]) {
            size += this._spaces[end];
            delete this._spaces[end];
        }

        this._spaces[offset] = size;
    },

    setDirty: function () {
        this._dirty = true;
    },

    update: function () {
        if (this._dirty) {
            this.gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
            // Note: Can memorize different dirty zones and update them separately, maybe faster
            this.gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.dataArray);
            this._dirty = false;
        }
    },

    updateSubData: function (offset: any, dataArray: any) {
        this.gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
        this.gl.bufferSubData(gl.ARRAY_BUFFER, offset, dataArray);
    },

    destroy: function () {
        this.gl.deleteBuffer(this.vertexBuffer);

        this.data = null;
        this.positions = null;
        this.colors = null;
        this.texCoords = null;

        this.vertexBuffer = null;
    }
};

return GlobalVertexBuffer;

})();

export { GlobalVertexBuffer };