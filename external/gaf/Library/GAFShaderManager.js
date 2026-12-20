import { GLProgram } from '../../../cocos2d/shaders/CCGLProgram.js'
import { assert } from '../../../src/runtime-state.js'
import { ATTRIBUTE_NAME_POSITION } from '../../../cocos2d/core/platform/CCMacro.js'
import { VERTEX_ATTRIB_POSITION } from '../../../cocos2d/core/platform/CCMacro.js'
import { ATTRIBUTE_NAME_COLOR } from '../../../cocos2d/core/platform/CCMacro.js'
import { VERTEX_ATTRIB_COLOR } from '../../../cocos2d/core/platform/CCMacro.js'
import { ATTRIBUTE_NAME_TEX_COORD } from '../../../cocos2d/core/platform/CCMacro.js'
import { VERTEX_ATTRIB_TEX_COORDS } from '../../../cocos2d/core/platform/CCMacro.js'
import { SHADER_POSITION_TEXTURE_COLOR_VERT } from '../../../cocos2d/shaders/CCShaders.js'
import { _renderType } from '../../../CCBoot.js'
import { game } from '../../../CCBoot.js'
import { gaf } from '../GAFMacros.js'

gaf._glShaderInit = function() {
    gaf._Uniforms = {
        ColorTransformMult: -1,
        ColorTransformOffset: -1,
        ColorMatrixBody: -1,
        ColorMatrixAppendix: -1,
        BlurTexelOffset: -1,
        GlowTexelOffset: -1,
        GlowColor: -1
    };

    gaf._shaderCreate = function (fs, vs) {
        var program = new GLProgram();
        var result = program.initWithVertexShaderByteArray(vs, fs);
        assert(result, "Shader init error");
        program.addAttribute(ATTRIBUTE_NAME_POSITION, VERTEX_ATTRIB_POSITION);
        program.addAttribute(ATTRIBUTE_NAME_COLOR, VERTEX_ATTRIB_COLOR);
        program.addAttribute(ATTRIBUTE_NAME_TEX_COORD, VERTEX_ATTRIB_TEX_COORDS);
        result = program.link();
        assert(result, "Shader linking error");
        program.updateUniforms();
        return program;
    };

    gaf._shaderCreateAlpha = function () {
        var program = gaf._shaderCreate(gaf.SHADER_COLOR_MATRIX_FRAG, SHADER_POSITION_TEXTURE_COLOR_VERT);
        gaf._Uniforms.ColorTransformMult = program.getUniformLocationForName(gaf.UNIFORM_ALPHA_TINT_MULT);
        gaf._Uniforms.ColorTransformOffset = program.getUniformLocationForName(gaf.UNIFORM_ALPHA_TINT_OFFSET);
        gaf._Uniforms.ColorMatrixBody = program.getUniformLocationForName(gaf.UNIFORM_ALPHA_COLOR_MATRIX_BODY);
        gaf._Uniforms.ColorMatrixAppendix = program.getUniformLocationForName(gaf.UNIFORM_ALPHA_COLOR_MATRIX_APPENDIX);
        return program;
    };

    gaf._shaderCreateBlur = function () {
        var program = gaf._shaderCreate(gaf.SHADER_GAUSSIAN_BLUR_FRAG, SHADER_POSITION_TEXTURE_COLOR_VERT);
        gaf._Uniforms.BlurTexelOffset = program._glContext.getUniformLocation(program._programObj, gaf.UNIFORM_BLUR_TEXEL_OFFSET);

        return program;
    };

    gaf._shaderCreateGlow = function () {
        var program = gaf._shaderCreate(gaf.SHADER_GLOW_FRAG, SHADER_POSITION_TEXTURE_COLOR_VERT);
        gaf._Uniforms.GlowTexelOffset = program._glContext.getUniformLocation(program._programObj, gaf.UNIFORM_GLOW_TEXEL_OFFSET);
        gaf._Uniforms.GlowColor = program._glContext.getUniformLocation(program._programObj, gaf.UNIFORM_GLOW_COLOR);
        return program;
    };

    gaf._Shaders = {
        Alpha: gaf._shaderCreateAlpha(),
        Blur: gaf._shaderCreateBlur(),
        Glow: gaf._shaderCreateGlow()
    };
};

gaf._setupShaders = function() {
    if (_renderType === game.RENDER_TYPE_WEBGL) {
        gaf._glShaderInit();
    }
    else {
        delete gaf._glShaderInit;
    }
};
