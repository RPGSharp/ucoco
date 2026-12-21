// Legacy globals/types kept for type checking only; runtime behavior is unchanged.
declare const gl: any
export let MotionStreak: any
import { Node } from '../core/base-nodes/uNode.js'
import { p } from '../core/cocoa/uGeometry.js'
import { BlendFunc } from '../core/platform/uTypes.js'
import { SRC_ALPHA } from '../core/platform/uMacro.js'
import { ONE_MINUS_SRC_ALPHA } from '../core/platform/uMacro.js'
import { log } from '../components/uDebugger.js'
import { isString } from '../components/uBoot.js'
import { textureCache } from '../core/textures/uTextureCache.js'
import { pDistanceSQ } from '../core/support/uPointExtension.js'
import { vertexLineToPolygon } from '../core/support/uVertex.js'
import { _renderType } from '../components/uBoot.js'
import { game } from '../components/uBoot.js'
/**
 * MotionStreak manages a Ribbon based on it's motion in absolute space.                 <br/>
 * You construct it with a fadeTime, minimum segment size, texture path, texture            <br/>
 * length and color. The fadeTime controls how long it takes each vertex in                 <br/>
 * the streak to fade out, the minimum segment size it how many pixels the                  <br/>
 * streak will move before adding a new ribbon segment, and the texture                     <br/>
 * length is the how many pixels the texture is stretched across. The texture               <br/>
 * is vertically aligned along the streak segment.
 * @class * @extends Node
 *
 * @property texture - - Texture used for the motion streak.
 * @property fastMode - - Indicate whether use fast mode.
 * @property startingPositionInitialized - - Indicate whether starting position initialized.
 * @example
 * //example
 * new MotionStreak(2, 3, 32, color.GREEN, s_streak);
 */
MotionStreak = Node.extend(/** @lends MotionStreak# */{
    texture: null,
    fastMode: false,
    startingPositionInitialized: false,

    _blendFunc: null,

    _stroke: 0,
    _fadeDelta: 0,
    _minSeg: 0,

    _maxPoints: 0,
    _nuPoints: 0,
    _previousNuPoints: 0,

    /* Pointers */
    _pointVertexes: null,
    _pointState: null,

    // webgl
    _vertices: null,
    _colorPointer: null,
    _texCoords: null,

    _verticesBuffer: null,
    _colorPointerBuffer: null,
    _texCoordsBuffer: null,
    _className: "MotionStreak",

    /**
     * creates and initializes a motion streak with fade in seconds, minimum segments, stroke's width, color, texture filename or texture   <br/>
     * Constructor of MotionStreak
     * @param fade - time to fade
     * @param minSeg - minimum segment size
     * @param stroke - stroke's width
     * @param color - * @param texture - texture filename or texture
     */
    ctor: function (fade: any, minSeg: any, stroke: any, color: any, texture: any) {
        Node.prototype.ctor.call(this);
        this._positionR = p(0, 0);
        this._blendFunc = new BlendFunc(SRC_ALPHA, ONE_MINUS_SRC_ALPHA);

        this.fastMode = false;
        this.startingPositionInitialized = false;

        this.texture = null;

        this._stroke = 0;
        this._fadeDelta = 0;
        this._minSeg = 0;

        this._maxPoints = 0;
        this._nuPoints = 0;
        this._previousNuPoints = 0;

        /** Pointers */
        this._pointVertexes = null;
        this._pointState = null;

        // webgl
        this._vertices = null;
        this._colorPointer = null;
        this._texCoords = null;

        this._verticesBuffer = null;
        this._colorPointerBuffer = null;
        this._texCoordsBuffer = null;

        if (texture !== undefined)
            this.initWithFade(fade, minSeg, stroke, color, texture);
    },

    /**
     * Gets the texture.
     * @returns {Texture2D}
     */
    getTexture: function () {
        return this.texture;
    },

    /**
     * Set the texture.
     * @param texture - */
    setTexture: function (texture: any) {
        if (this.texture !== texture)
            this.texture = texture;
    },

    /**
     * Gets the blend func.
     * @returns {BlendFunc}
     */
    getBlendFunc: function () {
        return this._blendFunc;
    },

    /**
     * Set the blend func.
     * @param src - * @param dst - */
    setBlendFunc: function (src: any, dst: any) {
        if (dst === undefined) {
            this._blendFunc = src;
        } else {
            this._blendFunc.src = src;
            this._blendFunc.dst = dst;
        }
    },

    /**
     * Gets opacity.
     * @warning MotionStreak.getOpacity has not been supported.
     * @returns {number}
     */
    getOpacity: function () {
        log("MotionStreak.getOpacity has not been supported.");
        return 0;
    },

    /**
     * Set opacity.
     * @warning MotionStreak.setOpacity has not been supported.
     * @param opacity
     */
    setOpacity: function (opacity: any) {
        log("MotionStreak.setOpacity has not been supported.");
    },

    /**
     * set opacity modify RGB.
     * @warning MotionStreak.setOpacityModifyRGB has not been supported.
     * @param value
     */
    setOpacityModifyRGB: function (value: any) {
    },

    /**
     * Checking OpacityModifyRGB.
     * @returns {boolean}
     */
    isOpacityModifyRGB: function () {
        return false;
    },

    /**
     * Checking fast mode.
     * @returns {boolean}
     */
    isFastMode: function () {
        return this.fastMode;
    },

    /**
     * set fast mode
     * @param fastMode - */
    setFastMode: function (fastMode: any) {
        this.fastMode = fastMode;
    },

    /**
     * Checking starting position initialized.
     * @returns {boolean}
     */
    isStartingPositionInitialized: function () {
        return this.startingPositionInitialized;
    },

    /**
     * Set Starting Position Initialized.
     * @param startingPositionInitialized - */
    setStartingPositionInitialized: function (startingPositionInitialized: any) {
        this.startingPositionInitialized = startingPositionInitialized;
    },

    /**
     * Get stroke.
     * @returns {Number} stroke
     */
    getStroke: function () {
        return this._stroke;
    },

    /**
     * Set stroke.
     * @param stroke - */
    setStroke: function (stroke: any) {
        this._stroke = stroke;
    },

    /**
     * initializes a motion streak with fade in seconds, minimum segments, stroke's width, color and texture filename or texture
     * @param fade - time to fade
     * @param minSeg - minimum segment size
     * @param stroke - stroke's width
     * @param color - * @param texture - texture filename or texture
     * @returns {Boolean}
     */
    initWithFade: function (fade: any, minSeg: any, stroke: any, color: any, texture: any) {
        if (!texture)
            throw new Error("MotionStreak.initWithFade(): Invalid filename or texture");

        if (isString(texture))
            texture = textureCache.addImage(texture);

        Node.prototype.setPosition.call(this, p(0, 0));
        this.anchorX = 0;
        this.anchorY = 0;
        this.ignoreAnchor = true;
        this.startingPositionInitialized = false;

        this.fastMode = true;
        this._minSeg = (minSeg === -1.0) ? (stroke / 5.0) : minSeg;
        this._minSeg *= this._minSeg;

        this._stroke = stroke;
        this._fadeDelta = 1.0 / fade;

        var locMaxPoints = (0 | (fade * 60)) + 2;
        this._maxPoints = locMaxPoints;
        this._nuPoints = 0;
        this._pointState = new Float32Array(locMaxPoints);
        this._pointVertexes = new Float32Array(locMaxPoints * 2);

        this._vertices = new Float32Array(locMaxPoints * 4);
        this._texCoords = new Float32Array(locMaxPoints * 4);
        this._colorPointer = new Uint8Array(locMaxPoints * 8);

        this._verticesBuffer = gl.createBuffer();
        this._texCoordsBuffer = gl.createBuffer();
        this._colorPointerBuffer = gl.createBuffer();

        // Set blend mode
        this._blendFunc.src = gl.SRC_ALPHA;
        this._blendFunc.dst = gl.ONE_MINUS_SRC_ALPHA;

        this.texture = texture;
        this.color = color;
        this.scheduleUpdate();

        //bind buffer
        gl.bindBuffer(gl.ARRAY_BUFFER, this._verticesBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, this._vertices, gl.DYNAMIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, this._texCoordsBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, this._texCoords, gl.DYNAMIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, this._colorPointerBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, this._colorPointer, gl.DYNAMIC_DRAW);

        return true;
    },

    /**
     * color used for the tint
     * @param color - */
    tintWithColor: function (color: any) {
        this.color = color;

        // Fast assignation
        var locColorPointer = this._colorPointer;
        for (var i = 0, len = this._nuPoints * 2; i < len; i++) {
            locColorPointer[i * 4] = color.r;
            locColorPointer[i * 4 + 1] = color.g;
            locColorPointer[i * 4 + 2] = color.b;
        }
    },

    /**
     * Remove all living segments of the ribbon
     */
    reset: function () {
        this._nuPoints = 0;
    },

    /**
     * Set the position. <br />
     *
     * @param position - * @param {Number} [yValue=undefined] If not exists, the first parameter must be Point.
     */
    setPosition: function (position: any, yValue: any) {
        this.startingPositionInitialized = true;
        if (yValue === undefined) {
            this._positionR.x = position.x;
            this._positionR.y = position.y;
        } else {
            this._positionR.x = position;
            this._positionR.y = yValue;
        }
    },

    /**
     * Gets the position.x
     * @returns {Number}
     */
    getPositionX: function () {
        return this._positionR.x;
    },

    /**
     * Set the position.x
     * @param x - */
    setPositionX: function (x: any) {
        this._positionR.x = x;
        if (!this.startingPositionInitialized)
            this.startingPositionInitialized = true;
    },

    /**
     * Gets the position.y
     * @returns {Number}
     */
    getPositionY: function () {
        return this._positionR.y;
    },

    /**
     * Set the position.y
     * @param y - */
    setPositionY: function (y: any) {
        this._positionR.y = y;
        if (!this.startingPositionInitialized)
            this.startingPositionInitialized = true;
    },

    /**
     * <p>schedules the "update" method.                                                                           <br/>
     * It will use the order number 0. This method will be called every frame.                                  <br/>
     * Scheduled methods with a lower order value will be called before the ones that have a higher order value.<br/>
     * Only one "update" method could be scheduled per node.</p>
     * @param delta - */
    update: function (delta: any) {
        if (!this.startingPositionInitialized)
            return;

        //TODO update the color    (need move to render cmd)
        this._renderCmd._updateDisplayColor();

        delta *= this._fadeDelta;

        var i: any, newIdx: any, newIdx2: any, i2: any;
        var mov = 0;

        // Update current points
        var locNuPoints = this._nuPoints;
        var locPointState = this._pointState, locPointVertexes = this._pointVertexes, locVertices = this._vertices;
        var locColorPointer = this._colorPointer;

        for (i = 0; i < locNuPoints; i++) {
            locPointState[i] -= delta;

            if (locPointState[i] <= 0)
                mov++;
            else {
                newIdx = i - mov;
                if (mov > 0) {
                    // Move data
                    locPointState[newIdx] = locPointState[i];
                    // Move point
                    locPointVertexes[newIdx * 2] = locPointVertexes[i * 2];
                    locPointVertexes[newIdx * 2 + 1] = locPointVertexes[i * 2 + 1];

                    // Move vertices
                    i2 = i * 2;
                    newIdx2 = newIdx * 2;
                    locVertices[newIdx2 * 2] = locVertices[i2 * 2];
                    locVertices[newIdx2 * 2 + 1] = locVertices[i2 * 2 + 1];
                    locVertices[(newIdx2 + 1) * 2] = locVertices[(i2 + 1) * 2];
                    locVertices[(newIdx2 + 1) * 2 + 1] = locVertices[(i2 + 1) * 2 + 1];

                    // Move color
                    i2 *= 4;
                    newIdx2 *= 4;
                    locColorPointer[newIdx2 + 0] = locColorPointer[i2 + 0];
                    locColorPointer[newIdx2 + 1] = locColorPointer[i2 + 1];
                    locColorPointer[newIdx2 + 2] = locColorPointer[i2 + 2];
                    locColorPointer[newIdx2 + 4] = locColorPointer[i2 + 4];
                    locColorPointer[newIdx2 + 5] = locColorPointer[i2 + 5];
                    locColorPointer[newIdx2 + 6] = locColorPointer[i2 + 6];
                } else
                    newIdx2 = newIdx * 8;

                var op = locPointState[newIdx] * 255.0;
                locColorPointer[newIdx2 + 3] = op;
                locColorPointer[newIdx2 + 7] = op;
            }
        }
        locNuPoints -= mov;

        // Append new point
        var appendNewPoint = true;
        if (locNuPoints >= this._maxPoints)
            appendNewPoint = false;
        else if (locNuPoints > 0) {
            var a1 = pDistanceSQ(p(locPointVertexes[(locNuPoints - 1) * 2], locPointVertexes[(locNuPoints - 1) * 2 + 1]),
                    this._positionR) < this._minSeg;
            var a2 = (locNuPoints === 1) ? false : (pDistanceSQ(
                p(locPointVertexes[(locNuPoints - 2) * 2], locPointVertexes[(locNuPoints - 2) * 2 + 1]), this._positionR) < (this._minSeg * 2.0));
            if (a1 || a2)
                appendNewPoint = false;
        }

        if (appendNewPoint) {
            locPointVertexes[locNuPoints * 2] = this._positionR.x;
            locPointVertexes[locNuPoints * 2 + 1] = this._positionR.y;
            locPointState[locNuPoints] = 1.0;

            // Color assignment
            var offset = locNuPoints * 8;

            var locDisplayedColor = this.getDisplayedColor();
            locColorPointer[offset] = locDisplayedColor.r;
            locColorPointer[offset + 1] = locDisplayedColor.g;
            locColorPointer[offset + 2] = locDisplayedColor.b;
            //*((ccColor3B*)(m_pColorPointer + offset+4)) = this._color;
            locColorPointer[offset + 4] = locDisplayedColor.r;
            locColorPointer[offset + 5] = locDisplayedColor.g;
            locColorPointer[offset + 6] = locDisplayedColor.b;

            // Opacity
            locColorPointer[offset + 3] = 255;
            locColorPointer[offset + 7] = 255;

            // Generate polygon
            if (locNuPoints > 0 && this.fastMode) {
                if (locNuPoints > 1)
                    vertexLineToPolygon(locPointVertexes, this._stroke, this._vertices, locNuPoints, 1);
                else
                    vertexLineToPolygon(locPointVertexes, this._stroke, this._vertices, 0, 2);
            }
            locNuPoints++;
        }

        if (!this.fastMode)
            vertexLineToPolygon(locPointVertexes, this._stroke, this._vertices, 0, locNuPoints);

        // Updated Tex Coords only if they are different than previous step
        if (locNuPoints && this._previousNuPoints !== locNuPoints) {
            var texDelta = 1.0 / locNuPoints;
            var locTexCoords = this._texCoords;
            for (i = 0; i < locNuPoints; i++) {
                locTexCoords[i * 4] = 0;
                locTexCoords[i * 4 + 1] = texDelta * i;

                locTexCoords[(i * 2 + 1) * 2] = 1;
                locTexCoords[(i * 2 + 1) * 2 + 1] = texDelta * i;
            }

            this._previousNuPoints = locNuPoints;
        }

        this._nuPoints = locNuPoints;
    },

    _createRenderCmd: function () {
        if (_renderType === game.RENDER_TYPE_WEBGL)
            return new MotionStreak.WebGLRenderCmd(this);
        else
            return null;  //MotionStreak doesn't support Canvas mode
    }
});

/**
 * Please use new MotionStreak instead. <br />
 * Creates and initializes a motion streak with fade in seconds, minimum segments, stroke's width, color, texture filename or texture
 * @deprecated since v3.0 please use new MotionStreak instead.
 * @param fade - time to fade
 * @param minSeg - minimum segment size
 * @param stroke - stroke's width
 * @param color - * @param texture - texture filename or texture
 * @returns {MotionStreak}
 * @example
 * //example
 * new MotionStreak(2, 3, 32, color.GREEN, s_streak);
 */
MotionStreak.create = function (fade: any, minSeg: any, stroke: any, color: any, texture: any) {
    return new MotionStreak(fade, minSeg, stroke, color, texture);
};
