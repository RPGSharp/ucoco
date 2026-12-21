export let AtlasNode: any
import { Node } from './uNode.js'
import { BLEND_SRC } from '../platform/uMacro.js'
import { BLEND_DST } from '../platform/uMacro.js'
import { _renderType } from '../../components/uBoot.js'
import { game } from '../../components/uBoot.js'
import { log } from '../../components/uDebugger.js'
import { _LogInfos } from '../../components/uDebugger.js'
import { textureCache } from '../textures/uTextureCache.js'
import { defineGetterSetter } from '../platform/uClass.js'
import { EventHelper } from '../event-manager/uEventHelper.js'
/**
 * <p>AtlasNode is a subclass of Node, it knows how to render a TextureAtlas object. </p>
 *
 * <p>If you are going to render a TextureAtlas consider subclassing AtlasNode (or a subclass of AtlasNode)</p>
 *
 * <p>All features from Node are valid</p>
 *
 * <p>You can create a AtlasNode with an Atlas file, the width, the height of each item and the quantity of items to render</p>
 *
 * @class * @extends Node
 *
 * @param tile - * @param tileWidth - * @param tileHeight - * @param itemsToRender - * @example
 * var node = new AtlasNode("pathOfTile", 16, 16, 1);
 *
 * @property texture - - Current used texture
 * @property textureAtlas - - Texture atlas for AtlasNode
 * @property quadsToDraw - - Number of quads to draw
 */
AtlasNode = Node.extend(/** @lends AtlasNode# */{
    textureAtlas: null,
    quadsToDraw: 0,

    //! chars per row
    _itemsPerRow: 0,
    //! chars per column
    _itemsPerColumn: 0,
    //! width of each char
    _itemWidth: 0,
    //! height of each char
    _itemHeight: 0,

    // protocol variables
    _opacityModifyRGB: false,
    _blendFunc: null,

    // This variable is only used for CCLabelAtlas FPS display. So plz don't modify its value.
    _ignoreContentScaleFactor: false,
    _className: "AtlasNode",

    _texture: null,
    _textureForCanvas: null,

    /**
     * <p>Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.</p>
     * @param tile - * @param tileWidth - * @param tileHeight - * @param itemsToRender - */
    ctor: function (tile: any, tileWidth: any, tileHeight: any, itemsToRender: any) {
        Node.prototype.ctor.call(this);
        this._blendFunc = {src: BLEND_SRC, dst: BLEND_DST};
        this._ignoreContentScaleFactor = false;
        itemsToRender !== undefined && this.initWithTileFile(tile, tileWidth, tileHeight, itemsToRender);
    },

    _createRenderCmd: function(){
        if(_renderType === game.RENDER_TYPE_CANVAS)
            this._renderCmd = new AtlasNode.CanvasRenderCmd(this);
        else
            this._renderCmd = new AtlasNode.WebGLRenderCmd(this);
    },

    /**
     * Updates the Atlas (indexed vertex array).
     * Empty implementation, shall be overridden in subclasses
     * @function
     */
    updateAtlasValues: function () {
        log(_LogInfos.AtlasNode_updateAtlasValues);
    },

    /**
     * Get color value of the atlas node
     * @function
     * @returns {Color}
     */
    getColor: function () {
        if (this._opacityModifyRGB)
            return this._renderCmd._colorUnmodified;
        return Node.prototype.getColor.call(this);
    },

    /**
     * Set whether color should be changed with the opacity value,
     * if true, node color will change while opacity changes.
     * @function
     * @param value - */
    setOpacityModifyRGB: function (value: any) {
        var oldColor = this.color;
        this._opacityModifyRGB = value;
        this.setColor(oldColor);
    },

    /**
     * Get whether color should be changed with the opacity value
     * @function
     * @returns {Boolean}
     */
    isOpacityModifyRGB: function () {
        return this._opacityModifyRGB;
    },

    /**
     * Get node's blend function
     * @function
     * @returns {BlendFunc}
     */
    getBlendFunc: function () {
        return this._blendFunc;
    },

    /**
     * Set node's blend function
     * This function accept either BlendFunc object or source value and destination value
     * @function
     * @param src - * @param dst - */
    setBlendFunc: function (src: any, dst: any) {
        if (dst === undefined)
            this._blendFunc = src;
        else
            this._blendFunc = {src: src, dst: dst};
    },

    /**
     * Set the atlas texture
     * @function
     * @param value - The texture
     */
    setTextureAtlas: function (value: any) {
        this.textureAtlas = value;
    },

    /**
     * Get the atlas texture
     * @function
     * @returns {TextureAtlas}
     */
    getTextureAtlas: function () {
        return this.textureAtlas;
    },

    /**
     * Get the number of quads to be rendered
     * @function
     * @returns {Number}
     */
    getQuadsToDraw: function () {
        return this.quadsToDraw;
    },

    /**
     * Set the number of quads to be rendered
     * @function
     * @param quadsToDraw - */
    setQuadsToDraw: function (quadsToDraw: any) {
        this.quadsToDraw = quadsToDraw;
    },

    /**
     * Initializes an AtlasNode object with an atlas texture file name, the width, the height of each tile and the quantity of tiles to render
     * @function
     * @param tile - The atlas texture file name
     * @param tileWidth - The width of each tile
     * @param tileHeight - The height of each tile
     * @param itemsToRender - The quantity of tiles to be rendered
     * @returns {Boolean}
     */
    initWithTileFile: function (tile: any, tileWidth: any, tileHeight: any, itemsToRender: any) {
        if (!tile)
            throw new Error("AtlasNode.initWithTileFile(): title should not be null");
        var texture = textureCache.addImage(tile);
        return this.initWithTexture(texture, tileWidth, tileHeight, itemsToRender);
    },

    /**
     * Initializes an CCAtlasNode with an atlas texture, the width, the height of each tile and the quantity of tiles to render
     * @function
     * @param texture - The atlas texture
     * @param tileWidth - The width of each tile
     * @param tileHeight - The height of each tile
     * @param itemsToRender - The quantity of tiles to be rendered
     * @returns {Boolean}
     */
    initWithTexture: function(texture: any, tileWidth: any, tileHeight: any, itemsToRender: any){
        return this._renderCmd.initWithTexture(texture, tileWidth, tileHeight, itemsToRender);
    },

    /**
     * Set node's color
     * @function
     * @param color - Color object created with color(r, g, b).
     */
    setColor: function(color: any){
        this._renderCmd.setColor(color);
    },

    /**
     * Set node's opacity
     * @function
     * @param opacity - The opacity value
     */
    setOpacity: function (opacity: any) {
        this._renderCmd.setOpacity(opacity);
    },

    /**
     * Get the current texture
     * @function
     * @returns {Texture2D}
     */
    getTexture: function(){
        return this._texture;
    },

    /**
     * Replace the current texture with a new one
     * @function
     * @param texture - The new texture
     */
    setTexture: function(texture: any){
        this._texture = texture;
    },

    _setIgnoreContentScaleFactor: function (ignoreContentScaleFactor: any) {
        this._ignoreContentScaleFactor = ignoreContentScaleFactor;
    }
});


var _p = AtlasNode.prototype;
// Override properties
defineGetterSetter(_p, "opacity", _p.getOpacity, _p.setOpacity);
defineGetterSetter(_p, "color", _p.getColor, _p.setColor);

// Extended properties
/** @expose */
_p.texture;
defineGetterSetter(_p, "texture", _p.getTexture, _p.setTexture);
/** @expose */
_p.textureAtlas;
/** @expose */
_p.quadsToDraw;

EventHelper.prototype.apply(_p);

/**
 * Creates a AtlasNode with an Atlas file the width and height of each item and the quantity of items to render
 * @deprecated since v3.0, please use new construction instead
 * @function
 * @static
 * @param tile - * @param tileWidth - * @param tileHeight - * @param itemsToRender - * @returns {AtlasNode}
 */
AtlasNode.create = function (tile: any, tileWidth: any, tileHeight: any, itemsToRender: any) {
    return new AtlasNode(tile, tileWidth, tileHeight, itemsToRender);
};