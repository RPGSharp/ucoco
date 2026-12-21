import { director } from '../components/uBoot.js'
export let GLProgram: any
export let setProgram: any
import { Class } from '../core/platform/uClass.js'
import { log } from '../components/uDebugger.js'
import { _renderContext } from '../components/uBoot.js'
import { checkGLErrorDebug } from '../core/platform/uMacro.js'
import { loader } from '../components/uBoot.js'
import { game } from '../components/uBoot.js'
import { glDeleteProgram } from './uGLStateCache.js'
import { glUseProgram } from './uGLStateCache.js'
import { UNIFORM_PMATRIX_S } from '../core/platform/uMacro.js'
import { UNIFORM_MVMATRIX_S } from '../core/platform/uMacro.js'
import { UNIFORM_MVPMATRIX_S } from '../core/platform/uMacro.js'
import { UNIFORM_TIME_S } from '../core/platform/uMacro.js'
import { UNIFORM_SINTIME_S } from '../core/platform/uMacro.js'
import { UNIFORM_COSTIME_S } from '../core/platform/uMacro.js'
import { UNIFORM_RANDOM01_S } from '../core/platform/uMacro.js'
import { UNIFORM_SAMPLER_S } from '../core/platform/uMacro.js'
import { math } from '../kazmath/Utility.js'
import { kmGLGetMatrix } from '../kazmath/gl/Matrix.js'
import { KM_GL_PROJECTION } from '../kazmath/gl/Matrix.js'
import { KM_GL_MODELVIEW } from '../kazmath/gl/Matrix.js'
import { kmMat4Multiply } from '../kazmath/Mat4.js'
import { getMat4MultiplyValue } from '../kazmath/Mat4.js'
import { projection_matrix_stack } from '../kazmath/gl/Matrix.js'
import { modelview_matrix_stack } from '../kazmath/gl/Matrix.js'
/**
 * Class that implements a WebGL program
 * @class * @extends Class
 */
GLProgram = Class.extend(/** @lends GLProgram# */{
    _glContext: null,
    _programObj: null,
    _vertShader: null,
    _fragShader: null,
    _uniforms: null,
    _hashForUniforms: null,
    _usesTime: false,
    _projectionUpdated: -1,

    // Uniform cache
    _updateUniform: function (name: any) {
        if (!name)
            return false;

        var updated = false;
        var element = this._hashForUniforms[name];
        var args: any;
        if (Array.isArray(arguments[1])) {
            args = arguments[1];
        } else {
            args = new Array(arguments.length - 1);
            for (var i = 1; i < arguments.length; i += 1) {
                args[i - 1] = arguments[i];
            }
        }

        if (!element || element.length !== args.length) {
            this._hashForUniforms[name] = [].concat(args);
            updated = true;
        } else {
            for (var i = 0; i < args.length; i += 1) {
                // Array and Typed Array inner values could be changed, so we must update them
                if (args[i] !== element[i] || typeof args[i] === 'object') {
                    element[i] = args[i];
                    updated = true;
                }
            }
        }

        return updated;
    },

    _description: function () {
        return "<CCGLProgram = " + this.toString() + " | Program = " + this._programObj.toString() + ", VertexShader = " +
            this._vertShader.toString() + ", FragmentShader = " + this._fragShader.toString() + ">";
    },

    _compileShader: function (shader: any, type: any, source: any) {
        if (!source || !shader)
            return false;

        var preStr = GLProgram._isHighpSupported() ? "precision highp float;\n" : "precision mediump float;\n";
        source = preStr
            + "uniform mat4 CC_PMatrix;         \n"
            + "uniform mat4 CC_MVMatrix;        \n"
            + "uniform mat4 CC_MVPMatrix;       \n"
            + "uniform vec4 CC_Time;            \n"
            + "uniform vec4 CC_SinTime;         \n"
            + "uniform vec4 CC_CosTime;         \n"
            + "uniform vec4 CC_Random01;        \n"
            + "uniform sampler2D CC_Texture0;   \n"
            + "//CC INCLUDES END                \n" + source;

        this._glContext.shaderSource(shader, source);
        this._glContext.compileShader(shader);
        var status = this._glContext.getShaderParameter(shader, this._glContext.COMPILE_STATUS);

        if (!status) {
            log("ucoco: ERROR: Failed to compile shader:\n" + this._glContext.getShaderSource(shader));
            if (type === this._glContext.VERTEX_SHADER)
                log("ucoco: \n" + this.vertexShaderLog());
            else
                log("ucoco: \n" + this.fragmentShaderLog());
        }
        return ( status === true );
    },

    /**
     * Create a GLProgram object
     * @param vShaderFileName - * @param fShaderFileName - * @returns {GLProgram}
     */
    ctor: function (vShaderFileName: any, fShaderFileName: any, glContext: any) {
        this._uniforms = {};
        this._hashForUniforms = {};
        this._glContext = glContext || _renderContext;

        vShaderFileName && fShaderFileName && this.init(vShaderFileName, fShaderFileName);
    },

    /**
     * destroy program
     */
    destroyProgram: function () {
        this._vertShader = null;
        this._fragShader = null;
        this._uniforms = null;
        this._hashForUniforms = null;

        this._glContext.deleteProgram(this._programObj);
    },

    /**
     * Initializes the GLProgram with a vertex and fragment with string
     * @param vertShaderStr - * @param fragShaderStr - * @returns {Boolean}
     */
    initWithVertexShaderByteArray: function (vertShaderStr: any, fragShaderStr: any) {
        var locGL = this._glContext;
        this._programObj = locGL.createProgram();
        //checkGLErrorDebug();

        this._vertShader = null;
        this._fragShader = null;

        if (vertShaderStr) {
            this._vertShader = locGL.createShader(locGL.VERTEX_SHADER);
            if (!this._compileShader(this._vertShader, locGL.VERTEX_SHADER, vertShaderStr)) {
                log("ucoco: ERROR: Failed to compile vertex shader");
            }
        }

        // Create and compile fragment shader
        if (fragShaderStr) {
            this._fragShader = locGL.createShader(locGL.FRAGMENT_SHADER);
            if (!this._compileShader(this._fragShader, locGL.FRAGMENT_SHADER, fragShaderStr)) {
                log("ucoco: ERROR: Failed to compile fragment shader");
            }
        }

        if (this._vertShader)
            locGL.attachShader(this._programObj, this._vertShader);
        checkGLErrorDebug();

        if (this._fragShader)
            locGL.attachShader(this._programObj, this._fragShader);

        if (Object.keys(this._hashForUniforms).length > 0) this._hashForUniforms = {};

        checkGLErrorDebug();
        return true;
    },

    /**
     * Initializes the GLProgram with a vertex and fragment with string
     * @param vertShaderStr - * @param fragShaderStr - * @returns {Boolean}
     */
    initWithString: function (vertShaderStr: any, fragShaderStr: any) {
        return this.initWithVertexShaderByteArray(vertShaderStr, fragShaderStr);
    },

    /**
     * Initializes the CCGLProgram with a vertex and fragment with contents of filenames
     * @param vShaderFilename - * @param fShaderFileName - * @returns {Boolean}
     */
    initWithVertexShaderFilename: function (vShaderFilename: any, fShaderFileName: any) {
        var vertexSource = loader.getRes(vShaderFilename);
        if (!vertexSource) throw new Error("Please load the resource firset : " + vShaderFilename);
        var fragmentSource = loader.getRes(fShaderFileName);
        if (!fragmentSource) throw new Error("Please load the resource firset : " + fShaderFileName);
        return this.initWithVertexShaderByteArray(vertexSource, fragmentSource);
    },

    /**
     * Initializes the CCGLProgram with a vertex and fragment with contents of filenames
     * @param vShaderFilename - * @param fShaderFileName - * @returns {Boolean}
     */
    init: function (vShaderFilename: any, fShaderFileName: any) {
        return this.initWithVertexShaderFilename(vShaderFilename, fShaderFileName);
    },

    /**
     * It will add a new attribute to the shader
     * @param attributeName - * @param index - */
    addAttribute: function (attributeName: any, index: any) {
        this._glContext.bindAttribLocation(this._programObj, index, attributeName);
    },

    /**
     * links the glProgram
     * @returns {Boolean}
     */
    link: function () {
        if (!this._programObj) {
            log("GLProgram.link(): Cannot link invalid program");
            return false;
        }

        this._glContext.linkProgram(this._programObj);

        if (this._vertShader)
            this._glContext.deleteShader(this._vertShader);
        if (this._fragShader)
            this._glContext.deleteShader(this._fragShader);

        this._vertShader = null;
        this._fragShader = null;

        if (game.config[game.CONFIG_KEY.debugMode]) {
            var status = this._glContext.getProgramParameter(this._programObj, this._glContext.LINK_STATUS);
            if (!status) {
                log("ucoco: ERROR: Failed to link program: " + this._glContext.getProgramInfoLog(this._programObj));
                glDeleteProgram(this._programObj);
                this._programObj = null;
                return false;
            }
        }

        return true;
    },

    /**
     * it will call glUseProgram()
     */
    use: function () {
        glUseProgram(this._programObj);
    },

    /**
     * It will create 4 uniforms:
     *  UNIFORM_PMATRIX
     *  UNIFORM_MVMATRIX
     *  UNIFORM_MVPMATRIX
     *  UNIFORM_SAMPLER
     */
    updateUniforms: function () {
        this._addUniformLocation(UNIFORM_PMATRIX_S);
        this._addUniformLocation(UNIFORM_MVMATRIX_S);
        this._addUniformLocation(UNIFORM_MVPMATRIX_S);
        this._addUniformLocation(UNIFORM_TIME_S);
        this._addUniformLocation(UNIFORM_SINTIME_S);
        this._addUniformLocation(UNIFORM_COSTIME_S);
        this._addUniformLocation(UNIFORM_RANDOM01_S);
        this._addUniformLocation(UNIFORM_SAMPLER_S);
        this._usesTime = (this._uniforms[UNIFORM_TIME_S] != null || this._uniforms[UNIFORM_SINTIME_S] != null || this._uniforms[UNIFORM_COSTIME_S] != null);

        this.use();
        // Since sample most probably won't change, set it to 0 now.
        this.setUniformLocationWith1i(this._uniforms[UNIFORM_SAMPLER_S], 0);
    },

    _addUniformLocation: function (name: any) {
        var location = this._glContext.getUniformLocation(this._programObj, name);
        if (location) location._name = name;
        this._uniforms[name] = location;
        return location;
    },

    /**
     * calls retrieves the named uniform location for this shader program.
     * @param name - * @returns {Number}
     */
    getUniformLocationForName: function (name: any) {
        if (!name)
            throw new Error("GLProgram.getUniformLocationForName(): uniform name should be non-null");
        if (!this._programObj)
            throw new Error("GLProgram.getUniformLocationForName(): Invalid operation. Cannot get uniform location when program is not initialized");

        var location = this._uniforms[name] || this._addUniformLocation(name);
        return location;
    },

    /**
     * get uniform MVP matrix
     * @returns {WebGLUniformLocation}
     */
    getUniformMVPMatrix: function () {
        return this._uniforms[UNIFORM_MVPMATRIX_S];
    },

    /**
     * get uniform sampler
     * @returns {WebGLUniformLocation}
     */
    getUniformSampler: function () {
        return this._uniforms[UNIFORM_SAMPLER_S];
    },

    /**
     * calls glUniform1i only if the values are different than the previous call for this same shader program.
     * @param location - * @param i1 - */
    setUniformLocationWith1i: function (location: any, i1: any) {
        var isString = typeof location === 'string';
        var name = isString ? location : location && location._name;
        if (name) {
            if (this._updateUniform(name, i1)) {
                if (isString) location = this.getUniformLocationForName(name);
                this._glContext.uniform1i(location, i1);
            }
        } else {
            this._glContext.uniform1i(location, i1);
        }
    },

    /**
     * calls glUniform2i only if the values are different than the previous call for this same shader program.
     * @param location - * @param i1 - * @param i2 - */
    setUniformLocationWith2i: function (location: any, i1: any, i2: any) {
        var isString = typeof location === 'string';
        var name = isString ? location : location && location._name;
        if (name) {
            if (this._updateUniform(name, i1, i2)) {
                if (isString) location = this.getUniformLocationForName(name);
                this._glContext.uniform2i(location, i1, i2);
            }
        } else {
            this._glContext.uniform2i(location, i1, i2);
        }
    },

    /**
     * calls glUniform3i only if the values are different than the previous call for this same shader program.
     * @param location - * @param i1 - * @param i2 - * @param i3 - */
    setUniformLocationWith3i: function (location: any, i1: any, i2: any, i3: any) {
        var isString = typeof location === 'string';
        var name = isString ? location : location && location._name;
        if (name) {
            if (this._updateUniform(name, i1, i2, i3)) {
                if (isString) location = this.getUniformLocationForName(name);
                this._glContext.uniform3i(location, i1, i2, i3);
            }
        } else {
            this._glContext.uniform3i(location, i1, i2, i3);
        }
    },

    /**
     * calls glUniform4i only if the values are different than the previous call for this same shader program.
     * @param location - * @param i1 - * @param i2 - * @param i3 - * @param i4 - */
    setUniformLocationWith4i: function (location: any, i1: any, i2: any, i3: any, i4: any) {
        var isString = typeof location === 'string';
        var name = isString ? location : location && location._name;
        if (name) {
            if (this._updateUniform(name, i1, i2, i3, i4)) {
                if (isString) location = this.getUniformLocationForName(name);
                this._glContext.uniform4i(location, i1, i2, i3, i4);
            }
        } else {
            this._glContext.uniform4i(location, i1, i2, i3, i4);
        }
    },

    /**
     * calls glUniform2iv
     * @param location - * @param intArray - * @param numberOfArrays - */
    setUniformLocationWith2iv: function (location: any, intArray: any) {
        var isString = typeof location === 'string';
        var name = isString ? location : location && location._name;
        if (name) {
            if (this._updateUniform(name, intArray)) {
                if (isString) location = this.getUniformLocationForName(name);
                this._glContext.uniform2iv(location, intArray);
            }
        } else {
            this._glContext.uniform2iv(location, intArray);
        }
    },

    /**
     * calls glUniform3iv
     * @param location - * @param intArray - */
    setUniformLocationWith3iv: function (location: any, intArray: any) {
        var isString = typeof location === 'string';
        var name = isString ? location : location && location._name;
        if (name) {
            if (this._updateUniform(name, intArray)) {
                if (isString) location = this.getUniformLocationForName(name);
                this._glContext.uniform3iv(location, intArray);
            }
        } else {
            this._glContext.uniform3iv(location, intArray);
        }
    },

    /**
     * calls glUniform4iv
     * @param location - * @param intArray - */
    setUniformLocationWith4iv: function (location: any, intArray: any) {
        var isString = typeof location === 'string';
        var name = isString ? location : location && location._name;
        if (name) {
            if (this._updateUniform(name, intArray)) {
                if (isString) location = this.getUniformLocationForName(name);
                this._glContext.uniform4iv(location, intArray);
            }
        } else {
            this._glContext.uniform4iv(location, intArray);
        }
    },

    /**
     * calls glUniform1i only if the values are different than the previous call for this same shader program.
     * @param location - * @param i1 - */
    setUniformLocationI32: function (location: any, i1: any) {
        this.setUniformLocationWith1i(location, i1);
    },

    /**
     * calls glUniform1f only if the values are different than the previous call for this same shader program.
     * @param location - * @param f1 - */
    setUniformLocationWith1f: function (location: any, f1: any) {
        var isString = typeof location === 'string';
        var name = isString ? location : location && location._name;
        if (name) {
            if (this._updateUniform(name, f1)) {
                if (isString) location = this.getUniformLocationForName(name);
                this._glContext.uniform1f(location, f1);
            }
        } else {
            this._glContext.uniform1f(location, f1);
        }
    },

    /**
     * calls glUniform2f only if the values are different than the previous call for this same shader program.
     * @param location - * @param f1 - * @param f2 - */
    setUniformLocationWith2f: function (location: any, f1: any, f2: any) {
        var isString = typeof location === 'string';
        var name = isString ? location : location && location._name;
        if (name) {
            if (this._updateUniform(name, f1, f2)) {
                if (isString) location = this.getUniformLocationForName(name);
                this._glContext.uniform2f(location, f1, f2);
            }
        } else {
            this._glContext.uniform2f(location, f1, f2);
        }
    },

    /**
     * calls glUniform3f only if the values are different than the previous call for this same shader program.
     * @param location - * @param f1 - * @param f2 - * @param f3 - */
    setUniformLocationWith3f: function (location: any, f1: any, f2: any, f3: any) {
        var isString = typeof location === 'string';
        var name = isString ? location : location && location._name;
        if (name) {
            if (this._updateUniform(name, f1, f2, f3)) {
                if (isString) location = this.getUniformLocationForName(name);
                this._glContext.uniform3f(location, f1, f2, f3);
            }
        } else {
            this._glContext.uniform3f(location, f1, f2, f3);
        }
    },

    /**
     * calls glUniform4f only if the values are different than the previous call for this same shader program.
     * @param location - * @param f1 - * @param f2 - * @param f3 - * @param f4 - */
    setUniformLocationWith4f: function (location: any, f1: any, f2: any, f3: any, f4: any) {
        var isString = typeof location === 'string';
        var name = isString ? location : location && location._name;
        if (name) {
            if (this._updateUniform(name, f1, f2, f3, f4)) {
                if (isString) location = this.getUniformLocationForName(name);
                this._glContext.uniform4f(location, f1, f2, f3, f4);
            }
        } else {
            this._glContext.uniform4f(location, f1, f2, f3, f4);
            log('uniform4f', f1, f2, f3, f4);
        }
    },

    /**
     * calls glUniform2fv
     * @param location - * @param floatArray - */
    setUniformLocationWith2fv: function (location: any, floatArray: any) {
        var isString = typeof location === 'string';
        var name = isString ? location : location && location._name;
        if (name) {
            if (this._updateUniform(name, floatArray)) {
                if (isString) location = this.getUniformLocationForName(name);
                this._glContext.uniform2fv(location, floatArray);
            }
        } else {
            this._glContext.uniform2fv(location, floatArray);
        }
    },

    /**
     * calls glUniform3fv
     * @param location - * @param floatArray - */
    setUniformLocationWith3fv: function (location: any, floatArray: any) {
        var isString = typeof location === 'string';
        var name = isString ? location : location && location._name;
        if (name) {
            if (this._updateUniform(name, floatArray)) {
                if (isString) location = this.getUniformLocationForName(name);
                this._glContext.uniform3fv(location, floatArray);
            }
        } else {
            this._glContext.uniform3fv(location, floatArray);
        }
    },

    /**
     * calls glUniform4fv
     * @param location - * @param floatArray - */
    setUniformLocationWith4fv: function (location: any, floatArray: any) {
        var isString = typeof location === 'string';
        var name = isString ? location : location && location._name;
        if (name) {
            if (this._updateUniform(name, floatArray)) {
                if (isString) location = this.getUniformLocationForName(name);
                this._glContext.uniform4fv(location, floatArray);
            }
        } else {
            this._glContext.uniform4fv(location, floatArray);
            log('uniform4fv', floatArray);
        }
    },

    /**
     * calls glUniformMatrix2fv
     * @param location - * @param matrixArray - */
    setUniformLocationWithMatrix2fv: function (location: any, matrixArray: any) {
        var isString = typeof location === 'string';
        var name = isString ? location : location && location._name;
        if (name) {
            if (this._updateUniform(name, matrixArray)) {
                if (isString) location = this.getUniformLocationForName(name);
                this._glContext.uniformMatrix2fv(location, false, matrixArray);
            }
        } else {
            this._glContext.uniformMatrix2fv(location, false, matrixArray);
        }
    },

    /**
     * calls glUniformMatrix3fv
     * @param location - * @param matrixArray - */
    setUniformLocationWithMatrix3fv: function (location: any, matrixArray: any) {
        var isString = typeof location === 'string';
        var name = isString ? location : location && location._name;
        if (name) {
            if (this._updateUniform(name, matrixArray)) {
                if (isString) location = this.getUniformLocationForName(name);
                this._glContext.uniformMatrix3fv(location, false, matrixArray);
            }
        } else {
            this._glContext.uniformMatrix3fv(location, false, matrixArray);
        }
    },

    /**
     * calls glUniformMatrix4fv
     * @param location - * @param matrixArray - */
    setUniformLocationWithMatrix4fv: function (location: any, matrixArray: any) {
        var isString = typeof location === 'string';
        var name = isString ? location : location && location._name;
        if (name) {
            if (this._updateUniform(name, matrixArray)) {
                if (isString) location = this.getUniformLocationForName(name);
                this._glContext.uniformMatrix4fv(location, false, matrixArray);
            }
        } else {
            this._glContext.uniformMatrix4fv(location, false, matrixArray);
        }
    },

    setUniformLocationF32: function () {
        if (arguments.length < 2)
            return;

        switch (arguments.length) {
            case 2:
                this.setUniformLocationWith1f(arguments[0], arguments[1]);
                break;
            case 3:
                this.setUniformLocationWith2f(arguments[0], arguments[1], arguments[2]);
                break;
            case 4:
                this.setUniformLocationWith3f(arguments[0], arguments[1], arguments[2], arguments[3]);
                break;
            case 5:
                this.setUniformLocationWith4f(arguments[0], arguments[1], arguments[2], arguments[3], arguments[4]);
                break;
        }
    },

    /**
     * will update the builtin uniforms if they are different than the previous call for this same shader program.
     */
    setUniformsForBuiltins: function () {
        var matrixP = new math.Matrix4();
        var matrixMV = new math.Matrix4();
        var matrixMVP = new math.Matrix4();

        kmGLGetMatrix(KM_GL_PROJECTION, matrixP);
        kmGLGetMatrix(KM_GL_MODELVIEW, matrixMV);

        kmMat4Multiply(matrixMVP, matrixP, matrixMV);

        this.setUniformLocationWithMatrix4fv(this._uniforms[UNIFORM_PMATRIX_S], matrixP.mat, 1);
        this.setUniformLocationWithMatrix4fv(this._uniforms[UNIFORM_MVMATRIX_S], matrixMV.mat, 1);
        this.setUniformLocationWithMatrix4fv(this._uniforms[UNIFORM_MVPMATRIX_S], matrixMVP.mat, 1);

        if (this._usesTime) {
// This doesn't give the most accurate global time value.
            // Cocos2D doesn't store a high precision time value, so this will have to do.
            // Getting Mach time per frame per shader using time could be extremely expensive.
            var time = director.getTotalFrames() * director.getAnimationInterval();

            this.setUniformLocationWith4f(this._uniforms[UNIFORM_TIME_S], time / 10.0, time, time * 2, time * 4);
            this.setUniformLocationWith4f(this._uniforms[UNIFORM_SINTIME_S], time / 8.0, time / 4.0, time / 2.0, Math.sin(time));
            this.setUniformLocationWith4f(this._uniforms[UNIFORM_COSTIME_S], time / 8.0, time / 4.0, time / 2.0, Math.cos(time));
        }

        if (this._uniforms[UNIFORM_RANDOM01_S] !== -1)
            this.setUniformLocationWith4f(this._uniforms[UNIFORM_RANDOM01_S], Math.random(), Math.random(), Math.random(), Math.random());
    },

    _setUniformsForBuiltinsForRenderer: function (node: any) {
        if (!node || !node._renderCmd)
            return;

        var matrixP = new math.Matrix4();
        //var matrixMV = new kmMat4();
        var matrixMVP = new math.Matrix4();

        kmGLGetMatrix(KM_GL_PROJECTION, matrixP);
        //kmGLGetMatrix(KM_GL_MODELVIEW, node._stackMatrix);

        kmMat4Multiply(matrixMVP, matrixP, node._renderCmd._stackMatrix);

        this.setUniformLocationWithMatrix4fv(this._uniforms[UNIFORM_PMATRIX_S], matrixP.mat, 1);
        this.setUniformLocationWithMatrix4fv(this._uniforms[UNIFORM_MVMATRIX_S], node._renderCmd._stackMatrix.mat, 1);
        this.setUniformLocationWithMatrix4fv(this._uniforms[UNIFORM_MVPMATRIX_S], matrixMVP.mat, 1);

        if (this._usesTime) {
// This doesn't give the most accurate global time value.
            // Cocos2D doesn't store a high precision time value, so this will have to do.
            // Getting Mach time per frame per shader using time could be extremely expensive.
            var time = director.getTotalFrames() * director.getAnimationInterval();

            this.setUniformLocationWith4f(this._uniforms[UNIFORM_TIME_S], time / 10.0, time, time * 2, time * 4);
            this.setUniformLocationWith4f(this._uniforms[UNIFORM_SINTIME_S], time / 8.0, time / 4.0, time / 2.0, Math.sin(time));
            this.setUniformLocationWith4f(this._uniforms[UNIFORM_COSTIME_S], time / 8.0, time / 4.0, time / 2.0, Math.cos(time));
        }

        if (this._uniforms[UNIFORM_RANDOM01_S] !== -1)
            this.setUniformLocationWith4f(this._uniforms[UNIFORM_RANDOM01_S], Math.random(), Math.random(), Math.random(), Math.random());
    },

    /**
     * will update the MVP matrix on the MVP uniform if it is different than the previous call for this same shader program.
     */
    setUniformForModelViewProjectionMatrix: function () {
        this.setUniformLocationWithMatrix4fv(this._uniforms[UNIFORM_MVPMATRIX_S],
            getMat4MultiplyValue((projection_matrix_stack as any).top, (modelview_matrix_stack as any).top));
    },

    setUniformForModelViewProjectionMatrixWithMat4: function (swapMat4: any) {
        kmMat4Multiply(swapMat4, (projection_matrix_stack as any).top, (modelview_matrix_stack as any).top);
        this.setUniformLocationWithMatrix4fv(this._uniforms[UNIFORM_MVPMATRIX_S], swapMat4.mat);
    },

    setUniformForModelViewAndProjectionMatrixWithMat4: function () {
        this.setUniformLocationWithMatrix4fv(this._uniforms[UNIFORM_MVMATRIX_S], (modelview_matrix_stack as any).top.mat);
        this.setUniformLocationWithMatrix4fv(this._uniforms[UNIFORM_PMATRIX_S], (projection_matrix_stack as any).top.mat);
    },

    _setUniformForMVPMatrixWithMat4: function (modelViewMatrix: any) {
        if (!modelViewMatrix)
            throw new Error("modelView matrix is undefined.");
        this.setUniformLocationWithMatrix4fv(this._uniforms[UNIFORM_MVMATRIX_S], modelViewMatrix.mat);
        this.setUniformLocationWithMatrix4fv(this._uniforms[UNIFORM_PMATRIX_S], (projection_matrix_stack as any).top.mat);
    },

    _updateProjectionUniform: function () {
        var stack: any = projection_matrix_stack;
        if (stack.lastUpdated !== this._projectionUpdated) {
            this._glContext.uniformMatrix4fv(this._uniforms[UNIFORM_PMATRIX_S], false, stack.top.mat);
            this._projectionUpdated = stack.lastUpdated;
        }
    },

    /**
     * returns the vertexShader error log
     * @returns {String}
     */
    vertexShaderLog: function () {
        return this._glContext.getShaderInfoLog(this._vertShader);
    },

    /**
     * returns the vertexShader error log
     * @returns {String}
     */
    getVertexShaderLog: function () {
        return this._glContext.getShaderInfoLog(this._vertShader);
    },

    /**
     * returns the fragmentShader error log
     * @returns {String}
     */
    getFragmentShaderLog: function () {
        return this._glContext.getShaderInfoLog(this._vertShader);
    },

    /**
     * returns the fragmentShader error log
     * @returns {String}
     */
    fragmentShaderLog: function () {
        return this._glContext.getShaderInfoLog(this._fragShader);
    },

    /**
     * returns the program error log
     * @returns {String}
     */
    programLog: function () {
        return this._glContext.getProgramInfoLog(this._programObj);
    },

    /**
     * returns the program error log
     * @returns {String}
     */
    getProgramLog: function () {
        return this._glContext.getProgramInfoLog(this._programObj);
    },

    /**
     *  reload all shaders, this function is designed for android  <br/>
     *  when opengl context lost, so don't call it.
     */
    reset: function () {
        this._vertShader = null;
        this._fragShader = null;
        if (Object.keys(this._uniforms).length > 0) this._uniforms = {};

        // it is already deallocated by android
        //ccGLDeleteProgram(m_uProgram);
        this._glContext.deleteProgram(this._programObj);
        this._programObj = null;

        // Purge uniform hash
        if (Object.keys(this._hashForUniforms).length > 0) this._hashForUniforms = {};
    },

    /**
     * get WebGLProgram object
     * @returns {WebGLProgram}
     */
    getProgram: function () {
        return this._programObj;
    },

    /**
     * Currently JavaScript Bindings (JSB), in some cases, needs to use retain and release. This is a bug in JSB,
     * and the ugly workaround is to use retain/release. So, these 2 methods were added to be compatible with JSB.
     * This is a hack, and should be removed once JSB fixes the retain/release bug
     */
    retain: function () {
    },
    release: function () {
    }
});

/**
 * Create a GLProgram object
 * @deprecated since v3.0, please use new GLProgram(vShaderFileName, fShaderFileName) instead
 * @param vShaderFileName - * @param fShaderFileName - * @returns {GLProgram}
 */
GLProgram.create = function (vShaderFileName: any, fShaderFileName: any) {
    return new GLProgram(vShaderFileName, fShaderFileName);
};

GLProgram._highpSupported = null;

GLProgram._isHighpSupported = function () {
    var ctx = _renderContext;
    if (ctx.getShaderPrecisionFormat && GLProgram._highpSupported == null) {
        var highp = ctx.getShaderPrecisionFormat(ctx.FRAGMENT_SHADER, ctx.HIGH_FLOAT);
        GLProgram._highpSupported = highp.precision !== 0;
    }
    return GLProgram._highpSupported;
};

/**
 * <p>
 *     Sets the shader program for this node
 *
 *     Since v2.0, each rendering node must set its shader program.
 *     It should be set in initialize phase.
 * </p>
 * @function
 * @param node - * @param program - The shader program which fetches from CCShaderCache.
 * @example
 * setGLProgram(node, shaderCache.programForKey(SHADER_POSITION_TEXTURECOLOR));
 */
setProgram = function (node: any, program: any) {
    node.shaderProgram = program;

    var children = node.children;
    if (!children)
        return;

    for (var i = 0; i < children.length; i++)
        setProgram(children[i], program);
};
