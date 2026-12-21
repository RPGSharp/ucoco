// Legacy globals/types kept for type checking only; runtime behavior is unchanged.
declare const gl: any
import { director } from '../components/uBoot.js'
export let GridBase: any
export let Grid3D: any
export let TiledGrid3D: any
import { Class } from '../core/platform/uClass.js'
import { sys } from '../components/uBoot.js'
import { rect } from '../core/cocoa/uGeometry.js'
import { p } from '../core/cocoa/uGeometry.js'
import { NextPOT } from '../render-texture/uRenderTexture.js'
import { log } from '../components/uDebugger.js'
import { Texture2D } from '../core/textures/uTexture2D.js'
import { _rectEqualToZero } from '../core/cocoa/uGeometry.js'
import { Grabber } from './uGrabber.js'
import { GLProgramState } from '../shaders/uGLProgramState.js'
import { shaderCache } from '../shaders/uShaderCache.js'
import { SHADER_POSITION_TEXTURE } from '../core/platform/uMacro.js'
import { glBindTexture2D } from '../shaders/uGLStateCache.js'
import { _renderContext } from '../components/uBoot.js'
import { kmGLMatrixMode } from '../kazmath/gl/Matrix.js'
import { KM_GL_PROJECTION } from '../kazmath/gl/Matrix.js'
import { kmGLLoadIdentity } from '../kazmath/gl/Matrix.js'
import { math } from '../kazmath/Utility.js'
import { kmGLMultMatrix } from '../kazmath/gl/Matrix.js'
import { KM_GL_MODELVIEW } from '../kazmath/gl/Matrix.js'
import { setProjectionMatrixDirty } from '../shaders/uGLStateCache.js'
import { Vertex3F } from '../core/platform/uTypes.js'
import { VERTEX_ATTRIB_POSITION } from '../core/platform/uMacro.js'
import { VERTEX_ATTRIB_TEX_COORDS } from '../core/platform/uMacro.js'
import { incrementGLDraws } from '../core/platform/uMacro.js'
import { Quad3 } from '../core/platform/uTypes.js'
import { size } from '../core/cocoa/uGeometry.js'
/**
 * Base class for Grid
 * @class * @extends Class
 */
GridBase = Class.extend(/** @lends GridBase# */{
    _active: false,
    _reuseGrid: 0,
    _gridSize: null,
    _gridRect: null,
    _texture: null,
    _step: null,
    _grabber: null,
    _isTextureFlipped: false,
    _glProgramState: null,
    _directorProjection: 0,

    _dirty: false,

    /**
     * create one GridBase Object
     * Constructor of GridBase
     * @param gridSize - * @param {Texture2D} [texture=]
     * @param {Boolean} [flipped=]
     * @param rect - */
    ctor: function (gridSize: any, texture: any, flipped: any, rect: any) {
        sys._checkWebGLRenderMode();
        this._active = false;
        this._reuseGrid = 0;
        this._gridSize = null;
        this._gridRect = new rect();
        this._texture = null;
        this._step = p(0, 0);
        this._grabber = null;
        this._isTextureFlipped = false;
        this._glProgramState = null;
        this._directorProjection = 0;
        this._dirty = false;

        if (gridSize !== undefined)
            this.initWithSize(gridSize, texture, flipped, rect);
    },

    /**
     * whether or not the grid is active
     * @returns {Boolean}
     */
    isActive: function () {
        return this._active;
    },

    /**
     * whether or not the grid is active
     * @param active - */
    setActive: function (active: any) {
        this._active = active;
        if (!active) {
var proj = director.getProjection();
            director.setProjection(proj);
        }
    },

    /**
     * get number of times that the grid will be reused
     * @returns {Number}
     */
    getReuseGrid: function () {
        return this._reuseGrid;
    },
    /**
     * set number of times that the grid will be reused
     * @param reuseGrid
     */
    setReuseGrid: function (reuseGrid: any) {
        this._reuseGrid = reuseGrid;
    },

    /**
     * get size of the grid
     * @returns {Size}
     */
    getGridSize: function () {
        return size(this._gridSize.width, this._gridSize.height);
    },

    /**
     * set size of the grid
     * @param gridSize - */
    setGridSize: function (gridSize: any) {
        this._gridSize.width = parseInt(gridSize.width);
        this._gridSize.height = parseInt(gridSize.height);
    },

    /**
     * set rect of the grid
     * @param rect - */
    setGridRect: function (rect: any) {
        this._gridRect = rect;
    },

    /**
     * get rect of the grid
     * @returns {Rect} rect
     */
    getGridRect: function () {
        return this._gridRect;
    },

    /**
     * get pixels between the grids
     * @returns {Point}
     */
    getStep: function () {
        return p(this._step.x, this._step.y);
    },

    /**
     * set pixels between the grids
     * @param step - */
    setStep: function (step: any) {
        this._step.x = step.x;
        this._step.y = step.y;
    },

    /**
     * get whether or not the texture is flipped
     * @returns {Boolean}
     */
    isTextureFlipped: function () {
        return this._isTextureFlipped;
    },

    /**
     * set whether or not the texture is flipped
     * @param flipped - */
    setTextureFlipped: function (flipped: any) {
        if (this._isTextureFlipped !== flipped) {
            this._isTextureFlipped = flipped;
            this.calculateVertexPoints();
        }
    },

    /**
     *
     * @param gridSize - * @param {Texture2D} [texture=]
     * @param {Boolean} [flipped=false]
     * @param {Rect} [rect=]
     * @returns {boolean}
     */
    initWithSize: function (gridSize: any, texture: any, flipped: any, rect: any) {
        if (!texture) {
var winSize = director.getWinSizeInPixels();

            var POTWide = NextPOT(winSize.width);
            var POTHigh = NextPOT(winSize.height);

            var data = new Uint8Array(POTWide * POTHigh * 4);
            if (!data) {
                log("ucoco: CCGrid: not enough memory.");
                return false;
            }

            texture = new Texture2D();
            // we only use rgba8888
            texture.initWithData(data, Texture2D.PIXEL_FORMAT_RGBA8888, POTWide, POTHigh, winSize);
            if (!texture) {
                log("ucoco: CCGrid: error creating texture");
                return false;
            }
        }

        flipped = flipped || false;

        this._active = false;
        this._reuseGrid = 0;
        this._gridSize = gridSize;
        this._texture = texture;
        this._isTextureFlipped = flipped;
        if (rect === undefined || _rectEqualToZero(rect)) {
            var size = this._texture.getContentSize();
            rect = new rect(0, 0, size.width, size.height);
        }

        this._gridRect = rect;

        this._step.x = this._gridRect.width / gridSize.width;
        this._step.y = this._gridRect.height / gridSize.height;

        this._grabber = new Grabber();
        if (!this._grabber)
            return false;
        this._grabber.grab(this._texture);
        this._glProgramState = GLProgramState.getOrCreateWithGLProgram(shaderCache.programForKey(SHADER_POSITION_TEXTURE));
        this.calculateVertexPoints();
        return true;
    },

    beforeDraw: function () {
        // save projection
        this._directorProjection = director.getProjection();

        //this.set2DProjection();    //TODO why?
        var size = director.getWinSizeInPixels();
        gl.viewport(0, 0, size.width, size.height);
        this._grabber.beforeRender(this._texture);
    },

    afterDraw: function (target: any) {
        this._grabber.afterRender(this._texture);

        // restore projection
        //director.setProjection(this._directorProjection);
        director.setViewport();

        glBindTexture2D(this._texture);
        this.beforeBlit();
        this.blit(target);
        this.afterBlit();
    },

    beforeBlit: function () {
    },

    afterBlit: function () {
    },

    blit: function () {
        log("GridBase.blit(): Shall be overridden in subclass.");
    },

    reuse: function () {
        log("GridBase.reuse(): Shall be overridden in subclass.");
    },

    calculateVertexPoints: function () {
        log("GridBase.calculateVertexPoints(): Shall be overridden in subclass.");
    },

    set2DProjection: function () {
        var winSize = director.getWinSizeInPixels();

        var gl = _renderContext;
        gl.viewport(0, 0, winSize.width, winSize.height);
        kmGLMatrixMode(KM_GL_PROJECTION);
        kmGLLoadIdentity();

        var orthoMatrix = math.Matrix4.createOrthographicProjection(0, winSize.width, 0, winSize.height, -1, 1);
        kmGLMultMatrix(orthoMatrix);

        kmGLMatrixMode(KM_GL_MODELVIEW);
        kmGLLoadIdentity();
        setProjectionMatrixDirty()
    }
});

/**
 * create one GridBase Object
 * @deprecated
 * @param gridSize - * @param {Texture2D} [texture=]
 * @param {Boolean} [flipped=]
 * @param {Rect} [rect=]
 * @returns {GridBase}
 */
GridBase.create = function (gridSize: any, texture: any, flipped: any, rect: any) {
    return new GridBase(gridSize, texture, flipped, rect);
};

/**
 * Grid3D is a 3D grid implementation. Each vertex has 3 dimensions: x,y,z
 * @class * @extends GridBase
 */
Grid3D = GridBase.extend(/** @lends Grid3D# */{
    _texCoordinates: null,
    _vertices: null,
    _originalVertices: null,
    _indices: null,

    _texCoordinateBuffer: null,
    _verticesBuffer: null,
    _indicesBuffer: null,

    _needDepthTestForBlit: false,
    _oldDepthTestValue: false,
    _oldDepthWriteValue: false,

    /**
     * create one Grid3D object
     * Constructor of Grid3D
     * @param gridSize - * @param {Texture2D} [texture=]
     * @param {Boolean} [flipped=]
     * @param {Rect} [rect=]
     */
    ctor: function (gridSize: any, texture: any, flipped: any, rect: any) {
        GridBase.prototype.ctor.call(this);
        this._texCoordinates = null;
        this._vertices = null;
        this._originalVertices = null;
        this._indices = null;

        this._texCoordinateBuffer = null;
        this._verticesBuffer = null;
        this._indicesBuffer = null;

        this._matrix = new math.Matrix4();
        this._matrix.identity();

        if (gridSize !== undefined)
            this.initWithSize(gridSize, texture, flipped, rect);
    },

    /**
     * returns the vertex at a given position      <br/>
     * It will be deprecated in future, please use getVertex instead.
     * @param pos - * @returns {Vertex3F}
     */
    vertex: function (pos: any) {
        return this.getVertex(pos);
    },

    /**
     * returns the vertex at a given position
     * @param pos - * @returns {Vertex3F}
     */
    getVertex: function (pos: any) {
        if (pos.x !== (0 | pos.x) || pos.y !== (0 | pos.y))
            log("Grid3D.vertex() : Numbers must be integers");
        var index = 0 | ((pos.x * (this._gridSize.height + 1) + pos.y) * 3);
        var locVertices = this._vertices;
        return new Vertex3F(locVertices[index], locVertices[index + 1], locVertices[index + 2]);
    },

    /**
     * returns the original (non-transformed) vertex at a given position             <br/>
     * It will be deprecated in future, please use getOriginalVertex instead.
     * @param pos - * @returns {Vertex3F}
     */
    originalVertex: function (pos: any) {
        return this.getOriginalVertex(pos);
    },

    /**
     * returns the original (non-transformed) vertex at a given position
     * @param pos - * @returns {Vertex3F}
     */
    getOriginalVertex: function (pos: any) {
        if (pos.x !== (0 | pos.x) || pos.y !== (0 | pos.y))
            log("Grid3D.originalVertex() : Numbers must be integers");
        var index = 0 | ((pos.x * (this._gridSize.height + 1) + pos.y) * 3);
        var locOriginalVertices = this._originalVertices;
        return new Vertex3F(locOriginalVertices[index], locOriginalVertices[index + 1], locOriginalVertices[index + 2]);
    },

    /**
     * sets a new vertex at a given position
     * @param pos - * @param vertex - */
    setVertex: function (pos: any, vertex: any) {
        if (pos.x !== (0 | pos.x) || pos.y !== (0 | pos.y))
            log("Grid3D.setVertex() : Numbers must be integers");
        var index = 0 | ((pos.x * (this._gridSize.height + 1) + pos.y) * 3);
        var vertArray = this._vertices;
        vertArray[index] = vertex.x;
        vertArray[index + 1] = vertex.y;
        vertArray[index + 2] = vertex.z;
        this._dirty = true;
    },

    beforeBlit: function () {
        if (this._needDepthTestForBlit) {
            var gl = _renderContext;
            this._oldDepthTestValue = gl.isEnabled(gl.DEPTH_TEST);
            this._oldDepthWriteValue = gl.getParameter(gl.DEPTH_WRITEMASK);
            //CHECK_GL_ERROR_DEBUG();
            gl.enable(gl.DEPTH_TEST);
            gl.depthMask(true);
        }
    },

    afterBlit: function () {
        if (this._needDepthTestForBlit) {
            var gl = _renderContext;
            if (this._oldDepthTestValue)
                gl.enable(gl.DEPTH_TEST);
            else
                gl.disable(gl.DEPTH_TEST);
            gl.depthMask(this._oldDepthWriteValue);
        }
    },

    blit: function (target: any) {
        var n = this._gridSize.width * this._gridSize.height;

        var wt = target._renderCmd._worldTransform;
        this._matrix.mat[0] = wt.a;
        this._matrix.mat[4] = wt.c;
        this._matrix.mat[12] = wt.tx;
        this._matrix.mat[1] = wt.b;
        this._matrix.mat[5] = wt.d;
        this._matrix.mat[13] = wt.ty;

        this._glProgramState.apply(this._matrix);

        var gl = _renderContext, locDirty = this._dirty;

        gl.enableVertexAttribArray(VERTEX_ATTRIB_POSITION);
        gl.enableVertexAttribArray(VERTEX_ATTRIB_TEX_COORDS);
        //
        // Attributes
        //
        // position
        gl.bindBuffer(gl.ARRAY_BUFFER, this._verticesBuffer);
        if (locDirty)
            gl.bufferData(gl.ARRAY_BUFFER, this._vertices, gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(VERTEX_ATTRIB_POSITION, 3, gl.FLOAT, false, 0, 0);

        // texCoords
        gl.bindBuffer(gl.ARRAY_BUFFER, this._texCoordinateBuffer);
        if (locDirty)
            gl.bufferData(gl.ARRAY_BUFFER, this._texCoordinates, gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(VERTEX_ATTRIB_TEX_COORDS, 2, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this._indicesBuffer);
        if (locDirty)
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this._indices, gl.STATIC_DRAW);
        gl.drawElements(gl.TRIANGLES, n * 6, gl.UNSIGNED_SHORT, 0);
        if (locDirty)
            this._dirty = false;
        incrementGLDraws(1);
    },

    reuse: function () {
        if (this._reuseGrid > 0) {
            var locOriginalVertices = this._originalVertices, locVertices = this._vertices;
            for (var i = 0, len = this._vertices.length; i < len; i++)
                locOriginalVertices[i] = locVertices[i];
            --this._reuseGrid;
        }
    },

    calculateVertexPoints: function () {
        var gl = _renderContext;

        var width = this._texture.pixelsWidth;
        var height = this._texture.pixelsHeight;
        var imageH = this._texture.getContentSizeInPixels().height;
        var locGridSize = this._gridSize;

        var numOfPoints = (locGridSize.width + 1) * (locGridSize.height + 1);
        this._vertices = new Float32Array(numOfPoints * 3);
        this._texCoordinates = new Float32Array(numOfPoints * 2);
        this._indices = new Uint16Array(locGridSize.width * locGridSize.height * 6);

        if (this._verticesBuffer)
            gl.deleteBuffer(this._verticesBuffer);
        this._verticesBuffer = gl.createBuffer();
        if (this._texCoordinateBuffer)
            gl.deleteBuffer(this._texCoordinateBuffer);
        this._texCoordinateBuffer = gl.createBuffer();
        if (this._indicesBuffer)
            gl.deleteBuffer(this._indicesBuffer);
        this._indicesBuffer = gl.createBuffer();

        var x: any, y: any, i: any, locIndices = this._indices, locTexCoordinates = this._texCoordinates;
        var locIsTextureFlipped = this._isTextureFlipped, locVertices = this._vertices;
        for (x = 0; x < locGridSize.width; ++x) {
            for (y = 0; y < locGridSize.height; ++y) {
                var idx = (y * locGridSize.width) + x;
                var x1 = x * this._step.x + this._gridRect.x;
                var x2 = x1 + this._step.x;
                var y1 = y * this._step.y + this._gridRect.y;
                var y2 = y1 + this._step.y;

                var a = (x * (locGridSize.height + 1) + y);
                var b = ((x + 1) * (locGridSize.height + 1) + y);
                var c = ((x + 1) * (locGridSize.height + 1) + (y + 1));
                var d = (x * (locGridSize.height + 1) + (y + 1));

                locIndices[idx * 6] = a;
                locIndices[idx * 6 + 1] = b;
                locIndices[idx * 6 + 2] = d;
                locIndices[idx * 6 + 3] = b;
                locIndices[idx * 6 + 4] = c;
                locIndices[idx * 6 + 5] = d;

                var l1 = [a * 3, b * 3, c * 3, d * 3];
                var e = {x: x1, y: y1, z: 0};   //new Vertex3F(x1, y1, 0);
                var f = {x: x2, y: y1, z: 0};   //new Vertex3F(x2, y1, 0);
                var g = {x: x2, y: y2, z: 0};   // new Vertex3F(x2, y2, 0);
                var h = {x: x1, y: y2, z: 0};   //new Vertex3F(x1, y2, 0);

                var l2 = [e, f, g, h];
                var tex1 = [a * 2, b * 2, c * 2, d * 2];
                var tex2 = [p(x1, y1), p(x2, y1), p(x2, y2), p(x1, y2)];
                for (i = 0; i < 4; ++i) {
                    locVertices[l1[i]] = l2[i].x;
                    locVertices[l1[i] + 1] = l2[i].y;
                    locVertices[l1[i] + 2] = l2[i].z;
                    locTexCoordinates[tex1[i]] = tex2[i].x / width;
                    if (locIsTextureFlipped)
                        locTexCoordinates[tex1[i] + 1] = (imageH - tex2[i].y) / height;
                    else
                        locTexCoordinates[tex1[i] + 1] = tex2[i].y / height;
                }
            }
        }
        this._originalVertices = new Float32Array(this._vertices);

        gl.bindBuffer(gl.ARRAY_BUFFER, this._verticesBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, this._vertices, gl.DYNAMIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, this._texCoordinateBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, this._texCoordinates, gl.DYNAMIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this._indicesBuffer);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this._indices, gl.STATIC_DRAW);
        this._dirty = true;
    },

    setNeedDepthTestForBlit: function (needDepthTest: any) {
        this._needDepthTestForBlit = needDepthTest;
    },

    getNeedDepthTestForBlit: function () {
        return this._needDepthTestForBlit;
    }
});

/**
 * create one Grid3D object
 * @deprecated
 * @param gridSize - * @param {Texture2D} [texture=]
 * @param {Boolean} [flipped=]
 * @returns {Grid3D}
 */
Grid3D.create = function (gridSize: any, texture: any, flipped: any) {
    return new Grid3D(gridSize, texture, flipped);
};

/**
 * TiledGrid3D is a 3D grid implementation. It differs from Grid3D in that   <br/>
 * the tiles can be separated from the grid.
 * @class * @extends GridBase
 */
TiledGrid3D = GridBase.extend(/** @lends TiledGrid3D# */{
    _texCoordinates: null,
    _vertices: null,
    _originalVertices: null,
    _indices: null,

    _texCoordinateBuffer: null,
    _verticesBuffer: null,
    _indicesBuffer: null,

    /**
     * create one TiledGrid3D object
     * Constructor of TiledGrid3D
     * @param gridSize - * @param {Texture2D} [texture=]
     * @param {Boolean} [flipped=]
     */
    ctor: function (gridSize: any, texture: any, flipped: any, rect: any) {
        GridBase.prototype.ctor.call(this);
        this._texCoordinates = null;
        this._vertices = null;
        this._originalVertices = null;
        this._indices = null;

        this._texCoordinateBuffer = null;
        this._verticesBuffer = null;
        this._indicesBuffer = null;

        this._matrix = new math.Matrix4();
        this._matrix.identity();

        if (gridSize !== undefined)
            this.initWithSize(gridSize, texture, flipped, rect);
    },

    /**
     * returns the tile at the given position    <br/>
     * It will be deprecated in future, please use getTile instead.
     * @param pos - * @returns {Quad3}
     */
    tile: function (pos: any) {
        return this.getTile(pos);
    },

    /**
     * returns the tile at the given position
     * @param pos - * @returns {Quad3}
     */
    getTile: function (pos: any) {
        if (pos.x !== (0 | pos.x) || pos.y !== (0 | pos.y))
            log("TiledGrid3D.tile() : Numbers must be integers");

        var idx = (this._gridSize.height * pos.x + pos.y) * 4 * 3;
        var locVertices = this._vertices;
        return new Quad3(new Vertex3F(locVertices[idx], locVertices[idx + 1], locVertices[idx + 2]),
            new Vertex3F(locVertices[idx + 3], locVertices[idx + 4], locVertices[idx + 5]),
            new Vertex3F(locVertices[idx + 6], locVertices[idx + 7], locVertices[idx + 8]),
            new Vertex3F(locVertices[idx + 9], locVertices[idx + 10], locVertices[idx + 11]));
    },

    /**
     * returns the original tile (untransformed) at the given position
     * @param pos - * @returns {Quad3}
     */
    getOriginalTile: function (pos: any) {
        if (pos.x !== (0 | pos.x) || pos.y !== (0 | pos.y))
            log("TiledGrid3D.originalTile() : Numbers must be integers");

        var idx = (this._gridSize.height * pos.x + pos.y) * 4 * 3;
        var locOriginalVertices = this._originalVertices;
        return new Quad3(new Vertex3F(locOriginalVertices[idx], locOriginalVertices[idx + 1], locOriginalVertices[idx + 2]),
            new Vertex3F(locOriginalVertices[idx + 3], locOriginalVertices[idx + 4], locOriginalVertices[idx + 5]),
            new Vertex3F(locOriginalVertices[idx + 6], locOriginalVertices[idx + 7], locOriginalVertices[idx + 8]),
            new Vertex3F(locOriginalVertices[idx + 9], locOriginalVertices[idx + 10], locOriginalVertices[idx + 11]));
    },

    /**
     * returns the original tile (untransformed) at the given position.      <br/>
     * It will be deprecated in future, please use getOriginalTile instead.
     * @param pos - * @returns {Quad3}
     */
    originalTile: function (pos: any) {
        return this.getOriginalTile(pos);
    },

    /**
     * sets a new tile
     * @param pos - * @param coords - */
    setTile: function (pos: any, coords: any) {
        if (pos.x !== (0 | pos.x) || pos.y !== (0 | pos.y))
            log("TiledGrid3D.setTile() : Numbers must be integers");

        var idx = (this._gridSize.height * pos.x + pos.y) * 12;
        var locVertices = this._vertices;
        locVertices[idx] = coords.bl.x;
        locVertices[idx + 1] = coords.bl.y;
        locVertices[idx + 2] = coords.bl.z;
        locVertices[idx + 3] = coords.br.x;
        locVertices[idx + 4] = coords.br.y;
        locVertices[idx + 5] = coords.br.z;
        locVertices[idx + 6] = coords.tl.x;
        locVertices[idx + 7] = coords.tl.y;
        locVertices[idx + 8] = coords.tl.z;
        locVertices[idx + 9] = coords.tr.x;
        locVertices[idx + 10] = coords.tr.y;
        locVertices[idx + 11] = coords.tr.z;
        this._dirty = true;
    },

    blit: function (target: any) {
        var n = this._gridSize.width * this._gridSize.height;

        var wt = target._renderCmd._worldTransform;
        this._matrix.mat[0] = wt.a;
        this._matrix.mat[4] = wt.c;
        this._matrix.mat[12] = wt.tx;
        this._matrix.mat[1] = wt.b;
        this._matrix.mat[5] = wt.d;
        this._matrix.mat[13] = wt.ty;

        this._glProgramState.apply(this._matrix);

        //
        // Attributes
        //
        var gl = _renderContext, locDirty = this._dirty;
        gl.enableVertexAttribArray(VERTEX_ATTRIB_POSITION);
        gl.enableVertexAttribArray(VERTEX_ATTRIB_TEX_COORDS);

        // position
        gl.bindBuffer(gl.ARRAY_BUFFER, this._verticesBuffer);
        if (locDirty)
            gl.bufferData(gl.ARRAY_BUFFER, this._vertices, gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(VERTEX_ATTRIB_POSITION, 3, gl.FLOAT, false, 0, this._vertices);

        // texCoords
        gl.bindBuffer(gl.ARRAY_BUFFER, this._texCoordinateBuffer);
        if (locDirty)
            gl.bufferData(gl.ARRAY_BUFFER, this._texCoordinates, gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(VERTEX_ATTRIB_TEX_COORDS, 2, gl.FLOAT, false, 0, this._texCoordinates);

        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this._indicesBuffer);
        if (locDirty)
            gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this._indices, gl.STATIC_DRAW);
        gl.drawElements(gl.TRIANGLES, n * 6, gl.UNSIGNED_SHORT, 0);
        if (locDirty)
            this._dirty = false;
        incrementGLDraws(1);
    },

    reuse: function () {
        if (this._reuseGrid > 0) {
            var locVertices = this._vertices, locOriginalVertices = this._originalVertices;
            for (var i = 0; i < locVertices.length; i++)
                locOriginalVertices[i] = locVertices[i];
            --this._reuseGrid;
        }
    },

    calculateVertexPoints: function () {
        var width = this._texture.pixelsWidth;
        var height = this._texture.pixelsHeight;
        var imageH = this._texture.getContentSizeInPixels().height;
        var locGridSize = this._gridSize;

        var numQuads = locGridSize.width * locGridSize.height;
        this._vertices = new Float32Array(numQuads * 12);
        this._texCoordinates = new Float32Array(numQuads * 8);
        this._indices = new Uint16Array(numQuads * 6);

        var gl = _renderContext;
        if (this._verticesBuffer)
            gl.deleteBuffer(this._verticesBuffer);
        this._verticesBuffer = gl.createBuffer();
        if (this._texCoordinateBuffer)
            gl.deleteBuffer(this._texCoordinateBuffer);
        this._texCoordinateBuffer = gl.createBuffer();
        if (this._indicesBuffer)
            gl.deleteBuffer(this._indicesBuffer);
        this._indicesBuffer = gl.createBuffer();

        var x: any, y: any, i = 0;
        var locStep = this._step, locVertices = this._vertices, locTexCoords = this._texCoordinates, locIsTextureFlipped = this._isTextureFlipped;
        for (x = 0; x < locGridSize.width; x++) {
            for (y = 0; y < locGridSize.height; y++) {
                var x1 = x * locStep.x;
                var x2 = x1 + locStep.x;
                var y1 = y * locStep.y;
                var y2 = y1 + locStep.y;

                locVertices[i * 12] = x1;
                locVertices[i * 12 + 1] = y1;
                locVertices[i * 12 + 2] = 0;
                locVertices[i * 12 + 3] = x2;
                locVertices[i * 12 + 4] = y1;
                locVertices[i * 12 + 5] = 0;
                locVertices[i * 12 + 6] = x1;
                locVertices[i * 12 + 7] = y2;
                locVertices[i * 12 + 8] = 0;
                locVertices[i * 12 + 9] = x2;
                locVertices[i * 12 + 10] = y2;
                locVertices[i * 12 + 11] = 0;

                var newY1 = y1;
                var newY2 = y2;

                if (locIsTextureFlipped) {
                    newY1 = imageH - y1;
                    newY2 = imageH - y2;
                }

                locTexCoords[i * 8] = x1 / width;
                locTexCoords[i * 8 + 1] = newY1 / height;
                locTexCoords[i * 8 + 2] = x2 / width;
                locTexCoords[i * 8 + 3] = newY1 / height;
                locTexCoords[i * 8 + 4] = x1 / width;
                locTexCoords[i * 8 + 5] = newY2 / height;
                locTexCoords[i * 8 + 6] = x2 / width;
                locTexCoords[i * 8 + 7] = newY2 / height;
                i++;
            }
        }

        var locIndices = this._indices;
        for (x = 0; x < numQuads; x++) {
            locIndices[x * 6 + 0] = (x * 4 + 0);
            locIndices[x * 6 + 1] = (x * 4 + 1);
            locIndices[x * 6 + 2] = (x * 4 + 2);

            locIndices[x * 6 + 3] = (x * 4 + 1);
            locIndices[x * 6 + 4] = (x * 4 + 2);
            locIndices[x * 6 + 5] = (x * 4 + 3);
        }
        this._originalVertices = new Float32Array(this._vertices);

        gl.bindBuffer(gl.ARRAY_BUFFER, this._verticesBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, this._vertices, gl.DYNAMIC_DRAW);
        gl.bindBuffer(gl.ARRAY_BUFFER, this._texCoordinateBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, this._texCoordinates, gl.DYNAMIC_DRAW);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this._indicesBuffer);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, this._indices, gl.DYNAMIC_DRAW);
        this._dirty = true;
    }
});

/**
 * create one TiledGrid3D object
 * @deprecated since v3.0, please use new TiledGrid3D(gridSize, texture, flipped) instead
 * @param gridSize - * @param {Texture2D} [texture=]
 * @param {Boolean} [flipped=]
 * @returns {TiledGrid3D}
 */
TiledGrid3D.create = function (gridSize: any, texture: any, flipped: any) {
    return new TiledGrid3D(gridSize, texture, flipped);
};
