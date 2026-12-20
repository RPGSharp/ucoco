import { onGameReady } from '../../../src/runtime-state.js'
export let INVALID_INDEX
export let PI
export let FLT_MAX
export let FLT_MIN
export let RAD
export let DEG
export let UINT_MAX
export let swap
export let lerp
export let rand
export let randomMinus1To1
export let random0To1
export let degreesToRadians
export let radiansToDegrees
export let radiansToDegress
export let REPEAT_FOREVER
export let nodeDrawSetup
export let enableDefaultGLStates
export let disableDefaultGLStates
export let incrementGLDraws
export let FLT_EPSILON
export let contentScaleFactor
export let pointPointsToPixels
export let pointPixelsToPoints
export let _pointPixelsToPointsOut
export let sizePointsToPixels
export let sizePixelsToPoints
export let _sizePixelsToPointsOut
export let rectPixelsToPoints
export let rectPointsToPixels
export let ONE
export let ZERO
export let SRC_ALPHA
export let SRC_ALPHA_SATURATE
export let SRC_COLOR
export let DST_ALPHA
export let DST_COLOR
export let ONE_MINUS_SRC_ALPHA
export let ONE_MINUS_SRC_COLOR
export let ONE_MINUS_DST_ALPHA
export let ONE_MINUS_DST_COLOR
export let ONE_MINUS_CONSTANT_ALPHA
export let ONE_MINUS_CONSTANT_COLOR
export let LINEAR
export let REPEAT
export let CLAMP_TO_EDGE
export let MIRRORED_REPEAT
export let BLEND_SRC
export let BLEND_DST
export let checkGLErrorDebug
export let ORIENTATION_PORTRAIT
export let ORIENTATION_LANDSCAPE
export let ORIENTATION_AUTO
export let CONCURRENCY_HTTP_REQUEST_COUNT
export let BATCH_VERTEX_COUNT
export let VERTEX_ATTRIB_FLAG_NONE
export let VERTEX_ATTRIB_FLAG_POSITION
export let VERTEX_ATTRIB_FLAG_COLOR
export let VERTEX_ATTRIB_FLAG_TEX_COORDS
export let VERTEX_ATTRIB_FLAG_POS_COLOR_TEX
export let GL_ALL
export let VERTEX_ATTRIB_POSITION
export let VERTEX_ATTRIB_COLOR
export let VERTEX_ATTRIB_TEX_COORDS
export let VERTEX_ATTRIB_MAX
export let UNIFORM_PMATRIX
export let UNIFORM_MVMATRIX
export let UNIFORM_MVPMATRIX
export let UNIFORM_TIME
export let UNIFORM_SINTIME
export let UNIFORM_COSTIME
export let UNIFORM_RANDOM01
export let UNIFORM_SAMPLER
export let UNIFORM_MAX
export let SHADER_POSITION_TEXTURECOLOR
export let SHADER_SPRITE_POSITION_TEXTURECOLOR
export let SHADER_SPRITE_POSITION_TEXTURECOLOR_GRAY
export let SHADER_POSITION_TEXTURECOLORALPHATEST
export let SHADER_SPRITE_POSITION_TEXTURECOLORALPHATEST
export let SHADER_POSITION_COLOR
export let SHADER_SPRITE_POSITION_COLOR
export let SHADER_POSITION_TEXTURE
export let SHADER_POSITION_TEXTURE_UCOLOR
export let SHADER_POSITION_TEXTUREA8COLOR
export let SHADER_POSITION_UCOLOR
export let SHADER_POSITION_LENGTHTEXTURECOLOR
export let UNIFORM_PMATRIX_S
export let UNIFORM_MVMATRIX_S
export let UNIFORM_MVPMATRIX_S
export let UNIFORM_TIME_S
export let UNIFORM_SINTIME_S
export let UNIFORM_COSTIME_S
export let UNIFORM_RANDOM01_S
export let UNIFORM_SAMPLER_S
export let UNIFORM_ALPHA_TEST_VALUE_S
export let ATTRIBUTE_NAME_COLOR
export let ATTRIBUTE_NAME_POSITION
export let ATTRIBUTE_NAME_TEX_COORD
export let ATTRIBUTE_NAME_MVMAT
export let ITEM_SIZE
export let CURRENT_ITEM
export let ZOOM_ACTION_TAG
export let NORMAL_TAG
export let SELECTED_TAG
export let DISABLE_TAG
export let arrayVerifyType
export let arrayRemoveObject
export let arrayRemoveArray
export let arrayAppendObjectsToIndex
export let copyArray
import { isObject } from '../../../CCBoot.js'
import { isUndefined } from '../../../CCBoot.js'
import { log } from '../../../CCDebugger.js'
import { _LogInfos } from '../../../CCDebugger.js'
import { g_NumberOfDraws, incGNumberOfDraws } from '../CCDirector.js'
import { director } from '../../../CCBoot.js'
import { p } from '../cocoa/CCGeometry.js'
import { size } from '../cocoa/CCGeometry.js'
import { rect } from '../cocoa/CCGeometry.js'
import { _renderType } from '../../../CCBoot.js'
import { OPTIMIZE_BLEND_FUNC_FOR_PREMULTIPLIED_ALPHA } from './CCConfig.js'
import { _renderContext } from '../../../CCBoot.js'
import { game } from '../../../CCBoot.js'
import { onSysReady } from '../../../src/runtime-state.js'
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
 * @constant
 * @type Number
 */
INVALID_INDEX = -1;

/**
 * PI is the ratio of a circle's circumference to its diameter.
 * @constant
 * @type Number
 */
PI = Math.PI;

/**
 * @constant
 * @type Number
 */
FLT_MAX = parseFloat('3.402823466e+38F');

/**
 * @constant
 * @type Number
 */
FLT_MIN = parseFloat("1.175494351e-38F");

/**
 * @constant
 * @type Number
 */
RAD = PI / 180;

/**
 * @constant
 * @type Number
 */
DEG = 180 / PI;

/**
 * maximum unsigned int value
 * @constant
 * @type Number
 */
UINT_MAX = 0xffffffff;

/**
 * <p>
 * simple macro that swaps 2 variables<br/>
 *  modified from c++ macro, you need to pass in the x and y variables names in string, <br/>
 *  and then a reference to the whole object as third variable
 * </p>
 * @param {String} x
 * @param {String} y
 * @param {Object} ref
 * @function
 * @deprecated since v3.0
 */
swap = function (x, y, ref) {
    if (isObject(ref) && !isUndefined(ref.x) && !isUndefined(ref.y)) {
        var tmp = ref[x];
        ref[x] = ref[y];
        ref[y] = tmp;
    } else
        log(_LogInfos.swap);
};

/**
 * <p>
 *     Linear interpolation between 2 numbers, the ratio sets how much it is biased to each end
 * </p>
 * @param {Number} a number A
 * @param {Number} b number B
 * @param {Number} r ratio between 0 and 1
 * @function
 * @example
 * cc.lerp(2,10,0.5)//returns 6<br/>
 * cc.lerp(2,10,0.2)//returns 3.6
 */
lerp = function (a, b, r) {
    return a + (b - a) * r;
};

/**
 * get a random number from 0 to 0xffffff
 * @function
 * @returns {number}
 */
rand = function () {
	return Math.random() * 0xffffff;
};

/**
 * returns a random float between -1 and 1
 * @return {Number}
 * @function
 */
randomMinus1To1 = function () {
    return (Math.random() - 0.5) * 2;
};

/**
 * returns a random float between 0 and 1
 * @return {Number}
 * @function
 */
random0To1 = Math.random;

/**
 * converts degrees to radians
 * @param {Number} angle
 * @return {Number}
 * @function
 */
degreesToRadians = function (angle) {
    return angle * RAD;
};

/**
 * converts radians to degrees
 * @param {Number} angle
 * @return {Number}
 * @function
 */
radiansToDegrees = function (angle) {
    return angle * DEG;
};
/**
 * converts radians to degrees
 * @param {Number} angle
 * @return {Number}
 * @function
 */
radiansToDegress = function (angle) {
    log(_LogInfos.radiansToDegress);
    return angle * DEG;
};

/**
 * @constant
 * @type Number
 */
REPEAT_FOREVER = Number.MAX_VALUE - 1;

/**
 * Helpful macro that setups the GL server state, the correct GL program and sets the Model View Projection matrix
 * @param {cc.Node} node setup node
 * @function
 */
nodeDrawSetup = function (node) {
    //cc.glEnable(node._glServerState);
    if (node._shaderProgram) {
        //cc._renderContext.useProgram(node._shaderProgram._programObj);
        node._glProgramState.apply();
        node._shaderProgram.setUniformForModelViewAndProjectionMatrixWithMat4();
    }
};

/**
 * <p>
 *     GL states that are enabled:<br/>
 *       - GL_TEXTURE_2D<br/>
 *       - GL_VERTEX_ARRAY<br/>
 *       - GL_TEXTURE_COORD_ARRAY<br/>
 *       - GL_COLOR_ARRAY<br/>
 * </p>
 * @function
 */
enableDefaultGLStates = function () {
    //TODO OPENGL STUFF
    /*
     glEnableClientState(GL_VERTEX_ARRAY);
     glEnableClientState(GL_COLOR_ARRAY);
     glEnableClientState(GL_TEXTURE_COORD_ARRAY);
     glEnable(GL_TEXTURE_2D);*/
};

/**
 * <p>
 *   Disable default GL states:<br/>
 *     - GL_TEXTURE_2D<br/>
 *     - GL_TEXTURE_COORD_ARRAY<br/>
 *     - GL_COLOR_ARRAY<br/>
 * </p>
 * @function
 */
disableDefaultGLStates = function () {
    //TODO OPENGL
    /*
     glDisable(GL_TEXTURE_2D);
     glDisableClientState(GL_COLOR_ARRAY);
     glDisableClientState(GL_TEXTURE_COORD_ARRAY);
     glDisableClientState(GL_VERTEX_ARRAY);
     */
};

/**
 * <p>
 *  Increments the GL Draws counts by one.<br/>
 *  The number of calls per frame are displayed on the screen when the CCDirector's stats are enabled.<br/>
 * </p>
 * @param {Number} addNumber
 * @function
 */
incrementGLDraws = function (addNumber) {
    incGNumberOfDraws(addNumber);
};

/**
 * @constant
 * @type Number
 */
FLT_EPSILON = 0.0000001192092896;

/**
 * <p>
 *     On Mac it returns 1;<br/>
 *     On iPhone it returns 2 if RetinaDisplay is On. Otherwise it returns 1
 * </p>
 * @return {Number}
 * @function
 */
contentScaleFactor = function () {
    return director._contentScaleFactor;
};

/**
 * Converts a Point in points to pixels
 * @param {cc.Point} points
 * @return {cc.Point}
 * @function
 */
pointPointsToPixels = function (points) {
    var scale = contentScaleFactor();
    return p(points.x * scale, points.y * scale);
};

/**
 * Converts a Point in pixels to points
 * @param {cc.Rect} pixels
 * @return {cc.Point}
 * @function
 */
pointPixelsToPoints = function (pixels) {
	var scale = contentScaleFactor();
	return p(pixels.x / scale, pixels.y / scale);
};

_pointPixelsToPointsOut = function(pixels, outPoint){
	var scale = contentScaleFactor();
	outPoint.x = pixels.x / scale;
	outPoint.y = pixels.y / scale;
};

/**
 * Converts a Size in points to pixels
 * @param {cc.Size} sizeInPoints
 * @return {cc.Size}
 * @function
 */
sizePointsToPixels = function (sizeInPoints) {
    var scale = contentScaleFactor();
    return size(sizeInPoints.width * scale, sizeInPoints.height * scale);
};

/**
 * Converts a size in pixels to points
 * @param {cc.Size} sizeInPixels
 * @return {cc.Size}
 * @function
 */
sizePixelsToPoints = function (sizeInPixels) {
    var scale = contentScaleFactor();
    return size(sizeInPixels.width / scale, sizeInPixels.height / scale);
};

_sizePixelsToPointsOut = function (sizeInPixels, outSize) {
    var scale = contentScaleFactor();
    outSize.width = sizeInPixels.width / scale;
    outSize.height = sizeInPixels.height / scale;
};

/**
 * Converts a rect in pixels to points
 * @param {cc.Rect} pixel
 * @return {cc.Rect}
 * @function
 */
rectPixelsToPoints = function (pixel) {
    var scale = contentScaleFactor();
    return rect(pixel.x / scale, pixel.y / scale,
        pixel.width / scale, pixel.height / scale);
};

/**
 * Converts a rect in points to pixels
 * @param {cc.Rect} point
 * @return {cc.Rect}
 * @function
 */
rectPointsToPixels = function (point) {
   var scale = contentScaleFactor();
    return rect(point.x * scale, point.y * scale,
        point.width * scale, point.height * scale);
};

//some gl constant variable
/**
 * @constant
 * @type Number
 */
ONE = 1;

/**
 * @constant
 * @type Number
 */
ZERO = 0;

/**
 * @constant
 * @type Number
 */
SRC_ALPHA = 0x0302;

/**
 * @constant
 * @type Number
 */
SRC_ALPHA_SATURATE = 0x308;

/**
 * @constant
 * @type Number
 */
SRC_COLOR = 0x300;

/**
 * @constant
 * @type Number
 */
DST_ALPHA = 0x304;

/**
 * @constant
 * @type Number
 */
DST_COLOR = 0x306;

/**
 * @constant
 * @type Number
 */
ONE_MINUS_SRC_ALPHA = 0x0303;

/**
 * @constant
 * @type Number
 */
ONE_MINUS_SRC_COLOR = 0x301;

/**
 * @constant
 * @type Number
 */
ONE_MINUS_DST_ALPHA = 0x305;

/**
 * @constant
 * @type Number
 */
ONE_MINUS_DST_COLOR = 0x0307;

/**
 * @constant
 * @type Number
 */
ONE_MINUS_CONSTANT_ALPHA	= 0x8004;

/**
 * @constant
 * @type Number
 */
ONE_MINUS_CONSTANT_COLOR	= 0x8002;

/**
 * the constant variable equals gl.LINEAR for texture
 * @constant
 * @type Number
 */
LINEAR	= 0x2601;

/**
 * the constant variable equals gl.REPEAT for texture
 * @constant
 * @type Number
 */
REPEAT	= 0x2901;

/**
 * the constant variable equals gl.CLAMP_TO_EDGE for texture
 * @constant
 * @type Number
 */
CLAMP_TO_EDGE	= 0x812f;

/**
 * the constant variable equals gl.MIRRORED_REPEAT for texture
 * @constant
 * @type Number
 */
MIRRORED_REPEAT   = 0x8370;

/**
 * default gl blend src function. Compatible with premultiplied alpha images.
 * @constant
 * @name cc.BLEND_SRC
 * @type Number
 */
BLEND_SRC = SRC_ALPHA;
onGameReady(function (game) {
game.addEventListener(game.EVENT_RENDERER_INITED, function () {
    if (_renderType === game.RENDER_TYPE_WEBGL
         && OPTIMIZE_BLEND_FUNC_FOR_PREMULTIPLIED_ALPHA) {
        BLEND_SRC = ONE;
    }
});
})

/**
 * default gl blend dst function. Compatible with premultiplied alpha images.
 * @constant
 * @type Number
 */
BLEND_DST = ONE_MINUS_SRC_ALPHA;

/**
 * Check webgl error.Error will be shown in console if exists.
 * @function
 */
checkGLErrorDebug = function () {
    if (_renderType === game.RENDER_TYPE_WEBGL) {
        var _error = _renderContext.getError();
        if (_error) {
            log(_LogInfos.checkGLErrorDebug, _error);
        }
    }
};

//Possible device orientations
/**
 * Device oriented vertically, home button on the bottom (UIDeviceOrientationPortrait)
 * @constant
 * @type Number
 */
ORIENTATION_PORTRAIT = 1;

/**
 * Device oriented horizontally, home button on the right (UIDeviceOrientationLandscapeLeft)
 * @constant
 * @type Number
 */
ORIENTATION_LANDSCAPE = 2;

/**
 * Device oriented vertically, home button on the top (UIDeviceOrientationPortraitUpsideDown)
 * @constant
 * @type Number
 */
ORIENTATION_AUTO = 3;

/**
 * The limit count for concurrency http request, useful in some mobile browsers
 * Adjust its value with the test results based on your game, the preset value is just a placeholder
 * @constant
 * @type Number
 */
onSysReady(function (sys) {
    CONCURRENCY_HTTP_REQUEST_COUNT = sys.isMobile ? 20 : 0;
});

/**
 * The maximum vertex count for a single batched draw call.
 * @constant
 * @type Number
 */
BATCH_VERTEX_COUNT = 2000;


// ------------------- vertex attrib flags -----------------------------
/**
 * @constant
 * @type {Number}
 */
VERTEX_ATTRIB_FLAG_NONE = 0;
/**
 * @constant
 * @type {Number}
 */
VERTEX_ATTRIB_FLAG_POSITION = 1 << 0;
/**
 * @constant
 * @type {Number}
 */
VERTEX_ATTRIB_FLAG_COLOR = 1 << 1;
/**
 * @constant
 * @type {Number}
 */
VERTEX_ATTRIB_FLAG_TEX_COORDS = 1 << 2;
/**
 * @constant
 * @type {Number}
 */
VERTEX_ATTRIB_FLAG_POS_COLOR_TEX = ( VERTEX_ATTRIB_FLAG_POSITION | VERTEX_ATTRIB_FLAG_COLOR | VERTEX_ATTRIB_FLAG_TEX_COORDS );

/**
 * GL server side states
 * @constant
 * @type {Number}
 */
GL_ALL = 0;

//-------------Vertex Attributes-----------
/**
 * @constant
 * @type {Number}
 */
VERTEX_ATTRIB_POSITION = 0;
/**
 * @constant
 * @type {Number}
 */
VERTEX_ATTRIB_COLOR = 1;
/**
 * @constant
 * @type {Number}
 */
VERTEX_ATTRIB_TEX_COORDS = 2;
/**
 * @constant
 * @type {Number}
 */
VERTEX_ATTRIB_MAX = 7;

//------------Uniforms------------------
/**
 * @constant
 * @type {Number}
 */
UNIFORM_PMATRIX = 0;
/**
 * @constant
 * @type {Number}
 */
UNIFORM_MVMATRIX = 1;
/**
 * @constant
 * @type {Number}
 */
UNIFORM_MVPMATRIX = 2;
/**
 * @constant
 * @type {Number}
 */
UNIFORM_TIME = 3;
/**
 * @constant
 * @type {Number}
 */
UNIFORM_SINTIME = 4;
/**
 * @constant
 * @type {Number}
 */
UNIFORM_COSTIME = 5;
/**
 * @constant
 * @type {Number}
 */
UNIFORM_RANDOM01 = 6;
/**
 * @constant
 * @type {Number}
 */
UNIFORM_SAMPLER = 7;
/**
 * @constant
 * @type {Number}
 */
UNIFORM_MAX = 8;

//------------Shader Name---------------
/**
 * @constant
 * @type {String}
 */
SHADER_POSITION_TEXTURECOLOR = "ShaderPositionTextureColor";
/**
 * @constant
 * @type {String}
 */
SHADER_SPRITE_POSITION_TEXTURECOLOR = "ShaderSpritePositionTextureColor";
/**
 * @constant
 * @type {String}
 */
SHADER_SPRITE_POSITION_TEXTURECOLOR_GRAY = "ShaderSpritePositionTextureColorGray";
/**
 * @constant
 * @type {String}
 */
SHADER_POSITION_TEXTURECOLORALPHATEST = "ShaderPositionTextureColorAlphaTest";
/**
 * @constant
 * @type {String}
 */
SHADER_SPRITE_POSITION_TEXTURECOLORALPHATEST = "ShaderSpritePositionTextureColorAlphaTest";
/**
 * @constant
 * @type {String}
 */
SHADER_POSITION_COLOR = "ShaderPositionColor";
/**
 * @constant
 * @type {String}
 */
SHADER_SPRITE_POSITION_COLOR = "ShaderSpritePositionColor";
/**
 * @constant
 * @type {String}
 */
SHADER_POSITION_TEXTURE = "ShaderPositionTexture";
/**
 * @constant
 * @type {String}
 */
SHADER_POSITION_TEXTURE_UCOLOR = "ShaderPositionTextureUColor";
/**
 * @constant
 * @type {String}
 */
SHADER_POSITION_TEXTUREA8COLOR = "ShaderPositionTextureA8Color";
/**
 * @constant
 * @type {String}
 */
SHADER_POSITION_UCOLOR = "ShaderPositionUColor";
/**
 * @constant
 * @type {String}
 */
SHADER_POSITION_LENGTHTEXTURECOLOR = "ShaderPositionLengthTextureColor";

//------------uniform names----------------
/**
 * @constant
 * @type {String}
 */
UNIFORM_PMATRIX_S = "CC_PMatrix";
/**
 * @constant
 * @type {String}
 */
UNIFORM_MVMATRIX_S = "CC_MVMatrix";
/**
 * @constant
 * @type {String}
 */
UNIFORM_MVPMATRIX_S = "CC_MVPMatrix";
/**
 * @constant
 * @type {String}
 */
UNIFORM_TIME_S = "CC_Time";
/**
 * @constant
 * @type {String}
 */
UNIFORM_SINTIME_S = "CC_SinTime";
/**
 * @constant
 * @type {String}
 */
UNIFORM_COSTIME_S = "CC_CosTime";
/**
 * @constant
 * @type {String}
 */
UNIFORM_RANDOM01_S = "CC_Random01";
/**
 * @constant
 * @type {String}
 */
UNIFORM_SAMPLER_S = "CC_Texture0";
/**
 * @constant
 * @type {String}
 */
UNIFORM_ALPHA_TEST_VALUE_S = "CC_alpha_value";

//------------Attribute names--------------
/**
 * @constant
 * @type {String}
 */
ATTRIBUTE_NAME_COLOR = "a_color";
/**
 * @constant
 * @type {String}
 */
ATTRIBUTE_NAME_POSITION = "a_position";
/**
 * @constant
 * @type {String}
 */
ATTRIBUTE_NAME_TEX_COORD = "a_texCoord";
/**
 * @constant
 * @type {String}
 */
ATTRIBUTE_NAME_MVMAT = "a_mvMatrix";


/**
 * default size for font size
 * @constant
 * @type Number
 */
ITEM_SIZE = 32;

/**
 * default tag for current item
 * @constant
 * @type Number
 */
CURRENT_ITEM = 0xc0c05001;
/**
 * default tag for zoom action tag
 * @constant
 * @type Number
 */
ZOOM_ACTION_TAG = 0xc0c05002;
/**
 * default tag for normal
 * @constant
 * @type Number
 */
NORMAL_TAG = 8801;

/**
 * default selected tag
 * @constant
 * @type Number
 */
SELECTED_TAG = 8802;

/**
 * default disabled tag
 * @constant
 * @type Number
 */
DISABLE_TAG = 8803;


// Array utils

/**
 * Verify Array's Type
 * @param {Array} arr
 * @param {function} type
 * @return {Boolean}
 * @function
 */
arrayVerifyType = function (arr, type) {
    if (arr && arr.length > 0) {
        for (var i = 0; i < arr.length; i++) {
            if (!(arr[i] instanceof  type)) {
                log("element type is wrong!");
                return false;
            }
        }
    }
    return true;
};

/**
 * Searches for the first occurrence of object and removes it. If object is not found the function has no effect.
 * @function
 * @param {Array} arr Source Array
 * @param {*} delObj  remove object
 */
arrayRemoveObject = function (arr, delObj) {
    for (var i = 0, l = arr.length; i < l; i++) {
        if (arr[i] === delObj) {
            arr.splice(i, 1);
            break;
        }
    }
};

/**
 * Removes from arr all values in minusArr. For each Value in minusArr, the first matching instance in arr will be removed.
 * @function
 * @param {Array} arr Source Array
 * @param {Array} minusArr minus Array
 */
arrayRemoveArray = function (arr, minusArr) {
    for (var i = 0, l = minusArr.length; i < l; i++) {
        arrayRemoveObject(arr, minusArr[i]);
    }
};

/**
 * Inserts some objects at index
 * @function
 * @param {Array} arr
 * @param {Array} addObjs
 * @param {Number} index
 * @return {Array}
 */
arrayAppendObjectsToIndex = function(arr, addObjs,index){
    arr.splice.apply(arr, [index, 0].concat(addObjs));
    return arr;
};

/**
 * Copy an array's item to a new array (its performance is better than Array.slice)
 * @param {Array} arr
 * @return {Array}
 */
copyArray = function(arr){
    var i, len = arr.length, arr_clone = new Array(len);
    for (i = 0; i < len; i += 1)
        arr_clone[i] = arr[i];
    return arr_clone;
};
