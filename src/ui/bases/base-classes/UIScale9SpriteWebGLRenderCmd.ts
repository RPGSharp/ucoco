import '../../../core/base-nodes/uNodeWebGLRenderCmd.js'
import { Node } from '../../../core/base-nodes/uNode.js'
import { shaderCache } from '../../../shaders/uShaderCache.js'
import { SHADER_SPRITE_POSITION_TEXTURECOLOR } from '../../../core/platform/uMacro.js'
import { SHADER_SPRITE_POSITION_TEXTURECOLOR_GRAY } from '../../../core/platform/uMacro.js'
import { uUI } from '../system/CocosGUI.js'
(function() {
    if(!Node.WebGLRenderCmd) return;

    uUI.Scale9Sprite.WebGLRenderCmd = function (renderable: any) {
        Node.WebGLRenderCmd.call(this, renderable);

        this._needDraw = true;

        this._color = new Uint32Array(1);
        this._dirty = false;
        this._shaderProgram = shaderCache.programForKey(SHADER_SPRITE_POSITION_TEXTURECOLOR);
    };



    var Scale9Sprite = uUI.Scale9Sprite;
    var proto = uUI.Scale9Sprite.WebGLRenderCmd.prototype = Object.create(Node.WebGLRenderCmd.prototype);
    proto.constructor = uUI.Scale9Sprite.WebGLRenderCmd;

    proto.needDraw = function () {
        return this._needDraw && this._node.loaded();
    };

    proto._uploadSliced = function (vertices: any, uvs: any, color: any, z: any, f32buffer: any, ui32buffer: any, offset: any) {
        var off: any;
        for (var r = 0; r < 3; ++r) {
            for (var c = 0; c < 3; ++c) {
                off = r*8 + c*2;
                // lb
                f32buffer[offset] = vertices[off];
                f32buffer[offset+1] = vertices[off+1];
                f32buffer[offset+2] = z;
                ui32buffer[offset+3] = color[0];
                f32buffer[offset+4] = uvs[off];
                f32buffer[offset+5] = uvs[off+1];
                offset += 6;
                // rb
                f32buffer[offset] = vertices[off+2];
                f32buffer[offset + 1] = vertices[off+3];
                f32buffer[offset + 2] = z;
                ui32buffer[offset + 3] = color[0];
                f32buffer[offset + 4] = uvs[off+2];
                f32buffer[offset + 5] = uvs[off+3];
                offset += 6;
                // lt
                f32buffer[offset] = vertices[off+8];
                f32buffer[offset + 1] = vertices[off+9];
                f32buffer[offset + 2] = z;
                ui32buffer[offset + 3] = color[0];
                f32buffer[offset + 4] = uvs[off+8];
                f32buffer[offset + 5] = uvs[off+9];
                offset += 6;
                // rt
                f32buffer[offset] = vertices[off+10];
                f32buffer[offset + 1] = vertices[off+11];
                f32buffer[offset + 2] = z;
                ui32buffer[offset + 3] = color[0];
                f32buffer[offset + 4] = uvs[off+10];
                f32buffer[offset + 5] = uvs[off+11];
                offset += 6;
            }
        }
        return 36;
    };

    proto.transform = function (parentCmd: any, recursive: any) {
        this.originTransform(parentCmd, recursive);
        this._node._rebuildQuads();
    };

    proto._setColorDirty = function () {
    };

    proto.uploadData = function (f32buffer: any, ui32buffer: any, vertexDataOffset: any){
        var node = this._node;
        if (this._displayedOpacity === 0) {
            return 0;
        }

        // Rebuild vertex data
        if (node._quadsDirty) {
            node._rebuildQuads();
        }

        // Color & z
        var opacity = this._displayedOpacity;
        var r = this._displayedColor.r,
            g = this._displayedColor.g,
            b = this._displayedColor.b;
        if (node._opacityModifyRGB) {
            var a = opacity / 255;
            r *= a;
            g *= a;
            b *= a;
        }
        this._color[0] = ((opacity<<24) | (b<<16) | (g<<8) | r);
        var z = node._vertexZ;

        // Upload data
        var vertices = node._vertices;
        var uvs = node._uvs;
        var types = Scale9Sprite.RenderingType;
        var offset = vertexDataOffset;
        var len = 0;
        switch (node._renderingType) {
          case types.SIMPLE:
              // Inline for performance
              len = this._node._vertCount;
              for (var i = 0, srcOff = 0; i < len; i++, srcOff += 2) {
                  f32buffer[offset] = vertices[srcOff];
                  f32buffer[offset + 1] = vertices[srcOff+1];
                  f32buffer[offset + 2] = z;
                  ui32buffer[offset + 3] = this._color[0];
                  f32buffer[offset + 4] = uvs[srcOff];
                  f32buffer[offset + 5] = uvs[srcOff+1];
                  offset += 6;
              }
              break;
          case types.SLICED:
              len = this._uploadSliced(vertices, uvs, this._color, z, f32buffer, ui32buffer, offset);
              break;
        }
        return len;
    };

    proto.setState = function (state: any) {
        if (state === Scale9Sprite.state.NORMAL) {
            this._shaderProgram = shaderCache.programForKey(SHADER_SPRITE_POSITION_TEXTURECOLOR);
        } else if (state === Scale9Sprite.state.GRAY) {
            this._shaderProgram = shaderCache.programForKey(SHADER_SPRITE_POSITION_TEXTURECOLOR_GRAY);
        }
    };


})();
