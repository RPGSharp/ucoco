export let shaderCache
import { SHADER_POSITION_TEXTURECOLOR } from '../core/platform/CCMacro.js'
import { SHADER_POSITION_TEXTURECOLORALPHATEST } from '../core/platform/CCMacro.js'
import { SHADER_POSITION_COLOR } from '../core/platform/CCMacro.js'
import { SHADER_POSITION_TEXTURE } from '../core/platform/CCMacro.js'
import { SHADER_POSITION_TEXTURE_UCOLOR } from '../core/platform/CCMacro.js'
import { SHADER_POSITION_TEXTUREA8COLOR } from '../core/platform/CCMacro.js'
import { SHADER_POSITION_UCOLOR } from '../core/platform/CCMacro.js'
import { SHADER_POSITION_LENGTHTEXTURECOLOR } from '../core/platform/CCMacro.js'
import { SHADER_SPRITE_POSITION_TEXTURECOLOR } from '../core/platform/CCMacro.js'
import { SHADER_SPRITE_POSITION_TEXTURECOLORALPHATEST } from '../core/platform/CCMacro.js'
import { SHADER_SPRITE_POSITION_COLOR } from '../core/platform/CCMacro.js'
import { SHADER_SPRITE_POSITION_TEXTURECOLOR_GRAY } from '../core/platform/CCMacro.js'
import { SHADER_POSITION_TEXTURE_COLOR_VERT } from './CCShaders.js'
import { SHADER_POSITION_TEXTURE_COLOR_FRAG } from './CCShaders.js'
import { ATTRIBUTE_NAME_POSITION } from '../core/platform/CCMacro.js'
import { VERTEX_ATTRIB_POSITION } from '../core/platform/CCMacro.js'
import { ATTRIBUTE_NAME_COLOR } from '../core/platform/CCMacro.js'
import { VERTEX_ATTRIB_COLOR } from '../core/platform/CCMacro.js'
import { ATTRIBUTE_NAME_TEX_COORD } from '../core/platform/CCMacro.js'
import { VERTEX_ATTRIB_TEX_COORDS } from '../core/platform/CCMacro.js'
import { SHADER_SPRITE_POSITION_TEXTURE_COLOR_VERT } from './CCShaders.js'
import { SHADER_SPRITE_POSITION_TEXTURE_COLOR_GRAY_FRAG } from './CCShaders.js'
import { SHADER_POSITION_TEXTURE_COLOR_ALPHATEST_FRAG } from './CCShaders.js'
import { SHADER_POSITION_COLOR_VERT } from './CCShaders.js'
import { SHADER_POSITION_COLOR_FRAG } from './CCShaders.js'
import { SHADER_SPRITE_POSITION_COLOR_VERT } from './CCShaders.js'
import { SHADER_POSITION_TEXTURE_VERT } from './CCShaders.js'
import { SHADER_POSITION_TEXTURE_FRAG } from './CCShaders.js'
import { SHADER_POSITION_TEXTURE_UCOLOR_VERT } from './CCShaders.js'
import { SHADER_POSITION_TEXTURE_UCOLOR_FRAG } from './CCShaders.js'
import { SHADER_POSITION_TEXTURE_A8COLOR_VERT } from './CCShaders.js'
import { SHADER_POSITION_TEXTURE_A8COLOR_FRAG } from './CCShaders.js'
import { SHADER_POSITION_UCOLOR_VERT } from './CCShaders.js'
import { SHADER_POSITION_UCOLOR_FRAG } from './CCShaders.js'
import { SHADER_POSITION_COLOR_LENGTH_TEXTURE_VERT } from './CCShaders.js'
import { SHADER_POSITION_COLOR_LENGTH_TEXTURE_FRAG } from './CCShaders.js'
import { log } from '../../CCDebugger.js'
import { GLProgram } from './CCGLProgram.js'
/****************************************************************************
 Copyright (c) 2008-2010 Ricardo Quesada
 Copyright (c) 2011-2012 cocos2d-x.org
 Copyright (c) 2013-2014 Chukong Technologies Inc.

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

/**
 * cc.shaderCache is a singleton object that stores manages GL shaders
 * @class
 * @name cc.shaderCache
 */
shaderCache = /** @lends cc.shaderCache# */{

    /**
     * @public
     * @constant
     * @type {Number}
     */
    TYPE_POSITION_TEXTURECOLOR: 0,
    /**
     * @public
     * @constant
     * @type {Number}
     */
    TYPE_POSITION_TEXTURECOLOR_ALPHATEST: 1,
    /**
     * @public
     * @constant
     * @type {Number}
     */
    TYPE_POSITION_COLOR: 2,
    /**
     * @public
     * @constant
     * @type {Number}
     */
    TYPE_POSITION_TEXTURE: 3,
    /**
     * @public
     * @constant
     * @type {Number}
     */
    TYPE_POSITION_TEXTURE_UCOLOR: 4,
    /**
     * @public
     * @constant
     * @type {Number}
     */
    TYPE_POSITION_TEXTURE_A8COLOR: 5,
    /**
     * @public
     * @constant
     * @type {Number}
     */
    TYPE_POSITION_UCOLOR: 6,
    /**
     * @public
     * @constant
     * @type {Number}
     */
    TYPE_POSITION_LENGTH_TEXTURECOLOR: 7,
    /**
     * @public
     * @constant
     * @type {Number}
     */
    TYPE_SPRITE_POSITION_TEXTURECOLOR: 8,
    /**
     * @public
     * @constant
     * @type {Number}
     */
    TYPE_SPRITE_POSITION_TEXTURECOLOR_ALPHATEST: 9,
    /**
     * @public
     * @constant
     * @type {Number}
     */
    TYPE_SPRITE_POSITION_COLOR: 10,
    /**
     * @public
     * @constant
     * @type {Number}
     */
    TYPE_SPRITE_POSITION_TEXTURECOLOR_GRAY: 11,
    /**
     * @public
     * @constant
     * @type {Number}
     */
    TYPE_MAX: 11,

    _keyMap: [
        "ShaderPositionTextureColor",
        "ShaderPositionTextureColorAlphaTest",
        "ShaderPositionColor",
        "ShaderPositionTexture",
        "ShaderPositionTextureUColor",
        "ShaderPositionTextureA8Color",
        "ShaderPositionUColor",
        "ShaderPositionLengthTextureColor",
        "ShaderSpritePositionTextureColor",
        "ShaderSpritePositionTextureColorAlphaTest",
        "ShaderSpritePositionColor",
        "ShaderSpritePositionTextureColorGray"
    ],

    _programs: {},

    _init: function () {
        this.loadDefaultShaders();
        return true;
    },

    _loadDefaultShader: function (program, type) {
        switch (type) {
            case "ShaderPositionTextureColor":
                program.initWithVertexShaderByteArray(SHADER_POSITION_TEXTURE_COLOR_VERT, SHADER_POSITION_TEXTURE_COLOR_FRAG);
                program.addAttribute(ATTRIBUTE_NAME_POSITION, VERTEX_ATTRIB_POSITION);
                program.addAttribute(ATTRIBUTE_NAME_COLOR, VERTEX_ATTRIB_COLOR);
                program.addAttribute(ATTRIBUTE_NAME_TEX_COORD, VERTEX_ATTRIB_TEX_COORDS);
                break;
            case "ShaderSpritePositionTextureColor":
                program.initWithVertexShaderByteArray(SHADER_SPRITE_POSITION_TEXTURE_COLOR_VERT, SHADER_POSITION_TEXTURE_COLOR_FRAG);
                program.addAttribute(ATTRIBUTE_NAME_POSITION, VERTEX_ATTRIB_POSITION);
                program.addAttribute(ATTRIBUTE_NAME_COLOR, VERTEX_ATTRIB_COLOR);
                program.addAttribute(ATTRIBUTE_NAME_TEX_COORD, VERTEX_ATTRIB_TEX_COORDS);
              break;
            case "ShaderSpritePositionTextureColorGray":
              program.initWithVertexShaderByteArray(SHADER_SPRITE_POSITION_TEXTURE_COLOR_VERT, SHADER_SPRITE_POSITION_TEXTURE_COLOR_GRAY_FRAG);
              program.addAttribute(ATTRIBUTE_NAME_POSITION, VERTEX_ATTRIB_POSITION);
              program.addAttribute(ATTRIBUTE_NAME_COLOR, VERTEX_ATTRIB_COLOR);
              program.addAttribute(ATTRIBUTE_NAME_TEX_COORD, VERTEX_ATTRIB_TEX_COORDS);
              break;
            case "ShaderPositionTextureColorAlphaTest":
                program.initWithVertexShaderByteArray(SHADER_POSITION_TEXTURE_COLOR_VERT, SHADER_POSITION_TEXTURE_COLOR_ALPHATEST_FRAG);
                program.addAttribute(ATTRIBUTE_NAME_POSITION, VERTEX_ATTRIB_POSITION);
                program.addAttribute(ATTRIBUTE_NAME_COLOR, VERTEX_ATTRIB_COLOR);
                program.addAttribute(ATTRIBUTE_NAME_TEX_COORD, VERTEX_ATTRIB_TEX_COORDS);
                break;
            case "ShaderSpritePositionTextureColorAlphaTest":
                program.initWithVertexShaderByteArray(SHADER_SPRITE_POSITION_TEXTURE_COLOR_VERT, SHADER_POSITION_TEXTURE_COLOR_ALPHATEST_FRAG);
                program.addAttribute(ATTRIBUTE_NAME_POSITION, VERTEX_ATTRIB_POSITION);
                program.addAttribute(ATTRIBUTE_NAME_COLOR, VERTEX_ATTRIB_COLOR);
                program.addAttribute(ATTRIBUTE_NAME_TEX_COORD, VERTEX_ATTRIB_TEX_COORDS);
                break;
            case "ShaderPositionColor":
                program.initWithVertexShaderByteArray(SHADER_POSITION_COLOR_VERT, SHADER_POSITION_COLOR_FRAG);
                program.addAttribute(ATTRIBUTE_NAME_POSITION, VERTEX_ATTRIB_POSITION);
                program.addAttribute(ATTRIBUTE_NAME_COLOR, VERTEX_ATTRIB_COLOR);
                break;
            case "ShaderSpritePositionColor":
                program.initWithVertexShaderByteArray(SHADER_SPRITE_POSITION_COLOR_VERT, SHADER_POSITION_COLOR_FRAG);
                program.addAttribute(ATTRIBUTE_NAME_POSITION, VERTEX_ATTRIB_POSITION);
                program.addAttribute(ATTRIBUTE_NAME_COLOR, VERTEX_ATTRIB_COLOR);
                break;
            case "ShaderPositionTexture":
                program.initWithVertexShaderByteArray(SHADER_POSITION_TEXTURE_VERT, SHADER_POSITION_TEXTURE_FRAG);
                program.addAttribute(ATTRIBUTE_NAME_POSITION, VERTEX_ATTRIB_POSITION);
                program.addAttribute(ATTRIBUTE_NAME_TEX_COORD, VERTEX_ATTRIB_TEX_COORDS);
                break;
            case "ShaderPositionTextureUColor":
                program.initWithVertexShaderByteArray(SHADER_POSITION_TEXTURE_UCOLOR_VERT, SHADER_POSITION_TEXTURE_UCOLOR_FRAG);
                program.addAttribute(ATTRIBUTE_NAME_POSITION, VERTEX_ATTRIB_POSITION);
                program.addAttribute(ATTRIBUTE_NAME_TEX_COORD, VERTEX_ATTRIB_TEX_COORDS);
                break;
            case "ShaderPositionTextureA8Color":
                program.initWithVertexShaderByteArray(SHADER_POSITION_TEXTURE_A8COLOR_VERT, SHADER_POSITION_TEXTURE_A8COLOR_FRAG);
                program.addAttribute(ATTRIBUTE_NAME_POSITION, VERTEX_ATTRIB_POSITION);
                program.addAttribute(ATTRIBUTE_NAME_COLOR, VERTEX_ATTRIB_COLOR);
                program.addAttribute(ATTRIBUTE_NAME_TEX_COORD, VERTEX_ATTRIB_TEX_COORDS);
                break;
            case "ShaderPositionUColor":
                program.initWithVertexShaderByteArray(SHADER_POSITION_UCOLOR_VERT, SHADER_POSITION_UCOLOR_FRAG);
                program.addAttribute("aVertex", VERTEX_ATTRIB_POSITION);
                break;
            case "ShaderPositionLengthTextureColor":
                program.initWithVertexShaderByteArray(SHADER_POSITION_COLOR_LENGTH_TEXTURE_VERT, SHADER_POSITION_COLOR_LENGTH_TEXTURE_FRAG);
                program.addAttribute(ATTRIBUTE_NAME_POSITION, VERTEX_ATTRIB_POSITION);
                program.addAttribute(ATTRIBUTE_NAME_TEX_COORD, VERTEX_ATTRIB_TEX_COORDS);
                program.addAttribute(ATTRIBUTE_NAME_COLOR, VERTEX_ATTRIB_COLOR);
                break;
            default:
                log("cocos2d: cc.shaderCache._loadDefaultShader, error shader type");
                return;
        }

        program.link();
        program.updateUniforms();

        //cc.checkGLErrorDebug();
    },

    /**
     * loads the default shaders
     */
    loadDefaultShaders: function () {
        for (var i = 0; i < this.TYPE_MAX; ++i) {
            var key = this._keyMap[i];
            this.programForKey(key);
        }
    },

    /**
     * reload the default shaders
     */
    reloadDefaultShaders: function () {
        // reset all programs and reload them

        // Position Texture Color shader
        var program = this.programForKey("ShaderPositionTextureColor");
        program.reset();
        this._loadDefaultShader(program, "ShaderPositionTextureColor");

        // Sprite Position Texture Color shader
        program = this.programForKey("ShaderSpritePositionTextureColor");
        program.reset();
        this._loadDefaultShader(program, "ShaderSpritePositionTextureColor");

        // Position Texture Color alpha test
        program = this.programForKey("ShaderPositionTextureColorAlphaTest");
        program.reset();
        this._loadDefaultShader(program, "ShaderPositionTextureColorAlphaTest");

        // Sprite Position Texture Color alpha shader
        program = this.programForKey("ShaderSpritePositionTextureColorAlphaTest");
        program.reset();
        this._loadDefaultShader(program, "ShaderSpritePositionTextureColorAlphaTest");

        //
        // Position, Color shader
        //
        program = this.programForKey("ShaderPositionColor");
        program.reset();
        this._loadDefaultShader(program, "ShaderPositionColor");

        //
        // Position Texture shader
        //
        program = this.programForKey("ShaderPositionTexture");
        program.reset();
        this._loadDefaultShader(program, "ShaderPositionTexture");

        //Position Texture Gray shader
        program = this.programForKey(SHADER_SPRITE_POSITION_TEXTURE_COLOR_GRAY_FRAG);
        program.reset();
        this._loadDefaultShader(program, SHADER_SPRITE_POSITION_TEXTURE_COLOR_GRAY_FRAG);

        //
        // Position, Texture attribs, 1 Color as uniform shader
        //
        program = this.programForKey("ShaderPositionTextureUColor");
        program.reset();
        this._loadDefaultShader(program, "ShaderPositionTextureUColor");

        //
        // Position Texture A8 Color shader
        //
        program = this.programForKey("ShaderPositionTextureA8Color");
        program.reset();
        this._loadDefaultShader(program, "ShaderPositionTextureA8Color");

        //
        // Position and 1 color passed as a uniform (to similate glColor4ub )
        //
        program = this.programForKey("ShaderPositionUColor");
        program.reset();
        this._loadDefaultShader(program, "ShaderPositionUColor");
    },

    /**
     * returns a GL program for a given key
     * @param {String} key
     */
    programForKey: function (key) {
        if (!this._programs[key]) {
            var program = new GLProgram();
            this._loadDefaultShader(program, key);
            this._programs[key] = program;
        }

        return this._programs[key];
    },

    /**
     * returns a GL program for a shader name
     * @param {String} shaderName
     * @return {cc.GLProgram}
     */
    getProgram: function (shaderName) {
        return this.programForKey(shaderName);
    },

    /**
     * adds a CCGLProgram to the cache for a given name
     * @param {cc.GLProgram} program
     * @param {String} key
     */
    addProgram: function (program, key) {
        this._programs[key] = program;
    }
};
