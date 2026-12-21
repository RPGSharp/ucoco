// Legacy globals/types kept for type checking only; runtime behavior is unchanged.
declare const rect: any
import '../base-nodes/uNodeWebGLRenderCmd.js'
import { rect as _uRect } from '../cocoa/uGeometry.js'
import { Sprite } from './uSprite.js'
import { shaderCache } from '../../shaders/uShaderCache.js'
import { SHADER_SPRITE_POSITION_TEXTURECOLOR } from '../platform/uMacro.js'
import { Node } from '../base-nodes/uNode.js'
import { log } from '../../components/uDebugger.js'
import { _LogInfos } from '../../components/uDebugger.js'
import { rectEqualToRect } from '../cocoa/uGeometry.js'
import { pointEqualToPoint } from '../cocoa/uGeometry.js'
import { _rectEqualToZero } from '../cocoa/uGeometry.js'
import { renderer } from '../../components/uBoot.js'
import { rectPointsToPixels } from '../platform/uMacro.js'
import { FIX_ARTIFACTS_BY_STRECHING_TEXEL } from '../platform/uConfig.js'
import { ONE } from '../platform/uMacro.js'
import { BLEND_DST } from '../platform/uMacro.js'
import { SRC_ALPHA } from '../platform/uMacro.js'
import { error } from '../../components/uDebugger.js'
//Sprite's WebGL render command
(function () {

    Sprite.WebGLRenderCmd = function (renderable: any) {
        this._rootCtor(renderable);
        this._needDraw = true;

        this._vertices = [
            {x: 0, y: 0, u: 0, v: 0}, // tl
            {x: 0, y: 0, u: 0, v: 0}, // bl
            {x: 0, y: 0, u: 0, v: 0}, // tr
            {x: 0, y: 0, u: 0, v: 0}  // br
        ];
        this._color = new Uint32Array(1);
        this._dirty = false;
        this._recursiveDirty = false;

        this._shaderProgram = shaderCache.programForKey(SHADER_SPRITE_POSITION_TEXTURECOLOR);
    };

    var proto = Sprite.WebGLRenderCmd.prototype = Object.create(Node.WebGLRenderCmd.prototype);
    proto.constructor = Sprite.WebGLRenderCmd;
    proto._spriteCmdCtor = Sprite.WebGLRenderCmd;

    proto.updateBlendFunc = function (blendFunc: any) {
    };

    proto.setDirtyFlag = function (dirtyFlag: any) {
        Node.WebGLRenderCmd.prototype.setDirtyFlag.call(this, dirtyFlag);
        this._dirty = true;
    };

    proto.setDirtyRecursively = function (value: any) {
        this._recursiveDirty = value;
        this._dirty = value;
        // recursively set dirty
        var locChildren = this._node._children, child: any, l = locChildren ? locChildren.length : 0;
        for (var i = 0; i < l; i++) {
            child = locChildren[i];
            (child instanceof Sprite) && child._renderCmd.setDirtyRecursively(value);
        }
    };

    proto._setBatchNodeForAddChild = function (child: any) {
        var node = this._node;
        if (node._batchNode) {
            if (!(child instanceof Sprite)) {
                log(_LogInfos.Sprite_addChild);
                return false;
            }
            if (child.texture._webTextureObj !== node.textureAtlas.texture._webTextureObj)
                log(_LogInfos.Sprite_addChild_2);

            //put it in descendants array of batch node
            node._batchNode.appendChild(child);
            if (!node._reorderChildDirty)
                node._setReorderChildDirtyRecursively();
        }
        return true;
    };

    proto._handleTextureForRotatedTexture = function (texture: any) {
        return texture;
    };

    proto.isFrameDisplayed = function (frame: any) {
        var node = this._node;
        return (rectEqualToRect(frame.getRect(), node._rect) && frame.getTexture().getName() === node._texture.getName()
        && pointEqualToPoint(frame.getOffset(), node._unflippedOffsetPositionFromCenter));
    };

    proto._textureLoadedCallback = function (sender: any) {
        if (this._textureLoaded)
            return;

        this._textureLoaded = true;
        var locRect = this._rect;
        if (!locRect) {
            locRect = rect(0, 0, sender.width, sender.height);
        } else if (_rectEqualToZero(locRect)) {
            locRect.width = sender.width;
            locRect.height = sender.height;
        }

        this.texture = sender;
        this.setTextureRect(locRect, this._rectRotated);

        // by default use "Self Render".
        // if the sprite is added to a batchnode, then it will automatically switch to "batchnode Render"
        this.setBatchNode(this._batchNode);
        this.dispatchEvent("load");

        // Force refresh the render command list
        renderer.childrenOrderDirty = true;
    };

    proto._setTextureCoords = function (rect: any, needConvert: any) {
        if (needConvert === undefined)
            needConvert = true;
        if (needConvert)
            rect = rectPointsToPixels(rect);
        var node = this._node;

        var tex = node._batchNode ? node.textureAtlas.texture : node._texture;
        var uvs = this._vertices;
        if (!tex)
            return;

        var atlasWidth = tex.pixelsWidth;
        var atlasHeight = tex.pixelsHeight;

        var left: any, right: any, top: any, bottom: any, tempSwap: any;
        if (node._rectRotated) {
            if (FIX_ARTIFACTS_BY_STRECHING_TEXEL) {
                left = (2 * rect.x + 1) / (2 * atlasWidth);
                right = left + (rect.height * 2 - 2) / (2 * atlasWidth);
                top = (2 * rect.y + 1) / (2 * atlasHeight);
                bottom = top + (rect.width * 2 - 2) / (2 * atlasHeight);
            } else {
                left = rect.x / atlasWidth;
                right = (rect.x + rect.height) / atlasWidth;
                top = rect.y / atlasHeight;
                bottom = (rect.y + rect.width) / atlasHeight;
            }

            if (node._flippedX) {
                tempSwap = top;
                top = bottom;
                bottom = tempSwap;
            }

            if (node._flippedY) {
                tempSwap = left;
                left = right;
                right = tempSwap;
            }

            uvs[0].u = right;  // tl
            uvs[0].v = top;    // tl
            uvs[1].u = left;   // bl
            uvs[1].v = top;    // bl
            uvs[2].u = right;  // tr
            uvs[2].v = bottom; // tr
            uvs[3].u = left;   // br
            uvs[3].v = bottom; // br
        } else {
            if (FIX_ARTIFACTS_BY_STRECHING_TEXEL) {
                left = (2 * rect.x + 1) / (2 * atlasWidth);
                right = left + (rect.width * 2 - 2) / (2 * atlasWidth);
                top = (2 * rect.y + 1) / (2 * atlasHeight);
                bottom = top + (rect.height * 2 - 2) / (2 * atlasHeight);
            } else {
                left = rect.x / atlasWidth;
                right = (rect.x + rect.width) / atlasWidth;
                top = rect.y / atlasHeight;
                bottom = (rect.y + rect.height) / atlasHeight;
            }

            if (node._flippedX) {
                tempSwap = left;
                left = right;
                right = tempSwap;
            }

            if (node._flippedY) {
                tempSwap = top;
                top = bottom;
                bottom = tempSwap;
            }

            uvs[0].u = left;   // tl
            uvs[0].v = top;    // tl
            uvs[1].u = left;   // bl
            uvs[1].v = bottom; // bl
            uvs[2].u = right;  // tr
            uvs[2].v = top;    // tr
            uvs[3].u = right;  // br
            uvs[3].v = bottom; // br
        }
    };

    proto._setColorDirty = function () {
    };

    proto._updateBlendFunc = function () {
        if (this._batchNode) {
            log(_LogInfos.Sprite__updateBlendFunc);
            return;
        }

        // it's possible to have an untextured sprite
        var node = this._node,
            blendFunc = node._blendFunc;
        if (!node._texture || !node._texture.hasPremultipliedAlpha()) {
            if (blendFunc.src === ONE && blendFunc.dst === BLEND_DST) {
                blendFunc.src = SRC_ALPHA;
            }
            node.opacityModifyRGB = false;
        } else {
            if (blendFunc.src === SRC_ALPHA && blendFunc.dst === BLEND_DST) {
                blendFunc.src = ONE;
            }
            node.opacityModifyRGB = true;
        }
    };

    proto._setTexture = function (texture: any) {
        var node = this._node;
        if (node._texture !== texture) {
            node._textureLoaded = texture ? texture._textureLoaded : false;
            node._texture = texture;

            // Update texture rect and blend func
            if (texture) {
                var texSize = texture._contentSize;
                var rect = _uRect(0, 0, texSize.width, texSize.height);
                node.setTextureRect(rect);
                this._updateBlendFunc();
            }

            if (node._textureLoaded) {
                // Force refresh the render command list
                renderer.childrenOrderDirty = true;
            }
        }
    };

    proto._checkTextureBoundary = function (texture: any, rect: any, rotated: any) {
        if (texture && texture.url) {
            var _x: any, _y: any;
            if (rotated) {
                _x = rect.x + rect.height;
                _y = rect.y + rect.width;
            } else {
                _x = rect.x + rect.width;
                _y = rect.y + rect.height;
            }
            if (_x > texture.width) {
                error(_LogInfos.RectWidth, texture.url);
            }
            if (_y > texture.height) {
                error(_LogInfos.RectHeight, texture.url);
            }
        }
    };

    proto.transform = function (parentCmd: any, recursive: any) {
        this.originTransform(parentCmd, recursive);

        var node = this._node,
            lx = node._offsetPosition.x, rx = lx + node._rect.width,
            by = node._offsetPosition.y, ty = by + node._rect.height,
            wt = this._worldTransform,
            wtx = wt.tx, wty = wt.ty,
            lxa = lx * wt.a, lxb = lx * wt.b, rxa = rx * wt.a, rxb = rx * wt.b,
            tyc = ty * wt.c, tyd = ty * wt.d, byc = by * wt.c, byd = by * wt.d;

        var vertices = this._vertices;
        vertices[0].x = lxa + tyc + wtx; // tl
        vertices[0].y = lxb + tyd + wty;
        vertices[1].x = lxa + byc + wtx; // bl
        vertices[1].y = lxb + byd + wty;
        vertices[2].x = rxa + tyc + wtx; // tr
        vertices[2].y = rxb + tyd + wty;
        vertices[3].x = rxa + byc + wtx; // br
        vertices[3].y = rxb + byd + wty;
    };

    proto.needDraw = function () {
        var node = this._node, locTexture = node._texture;
        return (this._needDraw && locTexture);
    };

    proto.uploadData = function (f32buffer: any, ui32buffer: any, vertexDataOffset: any) {
        var node = this._node, locTexture = node._texture;
        if (!(locTexture && locTexture._textureLoaded && node._rect.width && node._rect.height) || !this._displayedOpacity)
            return 0;

        // Fill in vertex data with quad information (4 vertices for sprite)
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
        this._color[0] = ((opacity << 24) | (b << 16) | (g << 8) | r);
        var z = node._vertexZ;

        var vertices = this._vertices;
        var i: any, len = vertices.length, vertex: any, offset = vertexDataOffset;
        for (i = 0; i < len; ++i) {
            vertex = vertices[i];
            f32buffer[offset] = vertex.x;
            f32buffer[offset + 1] = vertex.y;
            f32buffer[offset + 2] = z;
            ui32buffer[offset + 3] = this._color[0];
            f32buffer[offset + 4] = vertex.u;
            f32buffer[offset + 5] = vertex.v;
            offset += 6;
        }

        return len;
    };
})();
