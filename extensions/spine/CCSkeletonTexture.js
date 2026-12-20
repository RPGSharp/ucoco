import { inherits } from '../../CCBoot.js'
import { extend } from '../../CCBoot.js'
import { _renderType } from '../../CCBoot.js'
import { game } from '../../CCBoot.js'
import { _renderContext } from '../../CCBoot.js'
import { glBindTexture2D } from '../../cocos2d/shaders/CCGLStateCache.js'
import { sp } from './Spine.js'
/****************************************************************************
 Copyright (c) 2017 Chukong Technologies Inc.

 http://www.cocos2d-x.org

 Permission is hereby granted, free of charge, to any person obtaining a copy
 of this software and associated documentation files (the "Software"), to deal
 in the Software without restriction, including without limitation the rights
 to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 copies of the Software, and to permit persons to whom the Software is
 furnished to do so, subject to the following conditions:

 The above copyright notice and this permission notice shall be included in
 all copies or substantial portions of the Software.

 THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 THE SOFTWARE.
 ****************************************************************************/

sp.SkeletonTexture = function (image) {
    sp.spine.Texture.call(this, image);
};
inherits(sp.SkeletonTexture, sp.spine.Texture);
extend(sp.SkeletonTexture.prototype, {
    name: 'sp.SkeletonTexture',
    _texture: null,

    setRealTexture: function(tex) {
        this._texture = tex;
    },

    getRealTexture: function() {
        return this._texture;
    },

    setFilters: function(minFilter, magFilter) {
        if (_renderType === game.RENDER_TYPE_WEBGL) {
            var gl = _renderContext;
            this.bind();
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, minFilter);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, magFilter);
        }
    },

    setWraps: function(uWrap, vWrap) {
        if (_renderType === game.RENDER_TYPE_WEBGL) {
            var gl = _renderContext;
            this.bind();
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, uWrap);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, vWrap);
        }
    },

    dispose: function() {
    },

    bind: function() {
        if (_renderType === game.RENDER_TYPE_WEBGL) {
            glBindTexture2D(this._texture);
        }
    }
});