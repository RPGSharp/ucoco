export let TMXLayer: any
import { SpriteBatchNode } from '../core/sprites/uSpriteBatchNode.js'
import { _renderType } from '../components/uBoot.js'
import { game } from '../components/uBoot.js'
import { textureCache } from '../core/textures/uTextureCache.js'
import { pointPixelsToPoints } from '../core/platform/uMacro.js'
import { sizePixelsToPoints } from '../core/platform/uMacro.js'
import { log } from '../components/uDebugger.js'
import { rectPixelsToPoints } from '../core/platform/uMacro.js'
import { Sprite } from '../core/sprites/uSprite.js'
import { TMX_TILE_FLIPPED_MASK } from './uTMXXMLParser.js'
import { p } from '../core/cocoa/uGeometry.js'
import { Node } from '../core/base-nodes/uNode.js'
import { renderer } from '../components/uBoot.js'
import { TMX_TILE_FLIPPED_ALL } from './uTMXXMLParser.js'
import { TMX_ORIENTATION_ORTHO } from './uTMXTiledMap.js'
import { TMX_ORIENTATION_ISO } from './uTMXTiledMap.js'
import { TMX_ORIENTATION_HEX } from './uTMXTiledMap.js'
import { shaderCache } from '../shaders/uShaderCache.js'
import { SHADER_SPRITE_POSITION_TEXTURECOLORALPHATEST } from '../core/platform/uMacro.js'
import { UNIFORM_ALPHA_TEST_VALUE_S } from '../core/platform/uMacro.js'
import { TMX_TILE_DIAGONAL_FLAG } from './uTMXXMLParser.js'
import { TMX_TILE_HORIZONTAL_FLAG } from './uTMXXMLParser.js'
import { TMX_TILE_VERTICAL_FLAG } from './uTMXXMLParser.js'
import { defineGetterSetter } from '../core/platform/uClass.js'
import { size } from '../core/cocoa/uGeometry.js'
/**
 * <p>TMXLayer represents the TMX layer. </p>
 *
 * <p>It is a subclass of SpriteBatchNode. By default the tiles are rendered using a TextureAtlas. <br />
 * If you modify a tile on runtime, then, that tile will become a Sprite, otherwise no Sprite objects are created. <br />
 * The benefits of using Sprite objects as tiles are: <br />
 * - tiles (Sprite) can be rotated/scaled/moved with a nice API </p>
 *
 * <p>If the layer contains a property named "cc.vertexz" with an integer (in can be positive or negative), <br />
 * then all the tiles belonging to the layer will use that value as their OpenGL vertex Z for depth. </p>
 *
 * <p>On the other hand, if the "cc.vertexz" property has the "automatic" value, then the tiles will use an automatic vertex Z value. <br />
 * Also before drawing the tiles, GL_ALPHA_TEST will be enabled, and disabled after drawing them. The used alpha func will be:  </p>
 *
 * glAlphaFunc( GL_GREATER, value ) <br />
 *
 * <p>"value" by default is 0, but you can change it from Tiled by adding the "cc_alpha_func" property to the layer. <br />
 * The value 0 should work for most cases, but if you have tiles that are semi-transparent, then you might want to use a different value, like 0.5.</p>
 * @class * @extends SpriteBatchNode
 *
 * @property tiles - - Tiles for layer
 * @property tileset - - Tileset for layer
 * @property layerOrientation - - Layer orientation
 * @property properties - - Properties from the layer. They can be added using tilemap editors
 * @property layerName - - Name of the layer
 * @property layerWidth - - Width of the layer
 * @property layerHeight - - Height of the layer
 * @property tileWidth - - Width of a tile
 * @property tileHeight - - Height of a tile
 */
TMXLayer = SpriteBatchNode.extend(/** @lends TMXLayer# */{
    tiles: null,
    tileset: null,
    layerOrientation: null,
    properties: null,
    layerName: "",

    _textures: null,
    _texGrids: null,
    _spriteTiles: null,

    //size of the layer in tiles
    _layerSize: null,
    _mapTileSize: null,
    //TMX Layer supports opacity
    _opacity: 255,
    _minGID: null,
    _maxGID: null,
    //Only used when vertexZ is used
    _vertexZvalue: null,
    _useAutomaticVertexZ: null,
    //used for optimization
    _reusedTile: null,
    _atlasIndexArray: null,
    //used for retina display
    _contentScaleFactor: null,

    _className:"TMXLayer",

    /**
     * Creates a TMXLayer with an tile set info, a layer info and a map info   <br/>
     * Constructor of TMXLayer
     * @param tilesetInfo - * @param layerInfo - * @param mapInfo - */
    ctor:function (tilesetInfo: any, layerInfo: any, mapInfo: any) {
        SpriteBatchNode.prototype.ctor.call(this);
        this._descendants = [];

        this._layerSize = size(0, 0);
        this._mapTileSize = size(0, 0);
        this._spriteTiles = {};

        if(mapInfo !== undefined)
            this.initWithTilesetInfo(tilesetInfo, layerInfo, mapInfo);
    },

    _createRenderCmd: function(){
        if(_renderType === game.RENDER_TYPE_CANVAS)
            return new TMXLayer.CanvasRenderCmd(this);
        else
            return new TMXLayer.WebGLRenderCmd(this);
    },

    _fillTextureGrids: function (this: any, tileset: any, texId: any) {
        var tex = this._textures[texId];
        if (!tex.isLoaded()) {
            tex.addEventListener("load", function (this: any, ) {
                this._fillTextureGrids(tileset, texId);
            }, this);
            return;
        }
        if (!tileset.imageSize.width || !tileset.imageSize.height) {
            tileset.imageSize.width = tex.width;
            tileset.imageSize.height = tex.height;
        }
        var tw = tileset._tileSize.width,
            th = tileset._tileSize.height,
            imageW = tex._contentSize.width,
            imageH = tex._contentSize.height,
            spacing = tileset.spacing,
            margin = tileset.margin,

            cols = Math.floor((imageW - margin*2 + spacing) / (tw + spacing)),
            rows = Math.floor((imageH - margin*2 + spacing) / (th + spacing)),
            count = rows * cols,

            gid = tileset.firstGid,
            maxGid = tileset.firstGid + count,
            grids = this._texGrids,
            grid: any = null,
            override = grids[gid] ? true : false,

            t: any, l: any, r: any, b: any;

        for (; gid < maxGid; ++gid) {
            // Avoid overlapping
            if (override && !grids[gid]) {
                override = false;
            }
            if (!override && grids[gid]) {
                break;
            }

            grid = {
                texId: texId,
                x: 0, y: 0, width: tw, height: th,
                t: 0, l: 0, r: 0, b: 0
            };
            tileset.rectForGID(gid, grid);
            grid.t = grid.y / imageH;
            grid.l = grid.x / imageW;
            grid.r = (grid.x + grid.width) / imageW;
            grid.b = (grid.y + grid.height) / imageH;
            grids[gid] = grid;
        }
    },

    /**
     * Initializes a TMXLayer with a tileset info, a layer info and a map info
     * @param tilesetInfo - * @param layerInfo - * @param mapInfo - * @returns {Boolean}
     */
    initWithTilesetInfo:function (tilesetInfo: any, layerInfo: any, mapInfo: any) {
        var size = layerInfo._layerSize;
        var totalNumberOfTiles = parseInt(String(size.width * size.height));

        // layerInfo
        this.layerName = layerInfo.name;
        this.tiles = layerInfo._tiles;
        this.properties = layerInfo.properties;
        this._layerSize = size;
        this._minGID = layerInfo._minGID;
        this._maxGID = layerInfo._maxGID;
        this._opacity = layerInfo._opacity;

        // tilesetInfo
        this.tileset = tilesetInfo;

        // mapInfo
        this.layerOrientation = mapInfo.orientation;
        this._mapTileSize = mapInfo.getTileSize();

        var tilesets = mapInfo._tilesets;
        if (tilesets) {
            this._textures = [];
            this._texGrids = [];
            var i: any, len = tilesets.length, tileset: any, tex: any;
            for (i = 0; i < len; ++i) {
                tileset = tilesets[i];
                tex = textureCache.addImage(tileset.sourceImage);
                this._textures.push(tex);
                this._fillTextureGrids(tileset, i);
                if (tileset === tilesetInfo) {
                    this._texture = tex;
                }
            }
        }

        // offset (after layer orientation is set);
        var offset = this._calculateLayerOffset(layerInfo.offset);
        this.setPosition(pointPixelsToPoints(offset));

        // Parse cocos2d properties
        this._parseInternalProperties();

        this.setContentSize(sizePixelsToPoints(size(this._layerSize.width * this._mapTileSize.width,
            this._layerSize.height * this._mapTileSize.height)));
        this._useAutomaticVertexZ = false;
        this._vertexZvalue = 0;
        return true;
    },

    /**
     * Gets layer size.
     * @returns {Size}
     */
    getLayerSize:function () {
        return size(this._layerSize.width, this._layerSize.height);
    },

    /**
     * Set layer size
     * @param Var - */
    setLayerSize:function (Var: any) {
        this._layerSize.width = Var.width;
        this._layerSize.height = Var.height;
    },

    _getLayerWidth: function () {
        return this._layerSize.width;
    },
    _setLayerWidth: function (width: any) {
        this._layerSize.width = width;
    },
    _getLayerHeight: function () {
        return this._layerSize.height;
    },
    _setLayerHeight: function (height: any) {
        this._layerSize.height = height;
    },

    /**
     * Size of the map's tile (could be different from the tile's size)
     * @returns {Size}
     */
    getMapTileSize:function () {
        return size(this._mapTileSize.width,this._mapTileSize.height);
    },

    /**
     * Set the map tile size.
     * @param Var - */
    setMapTileSize:function (Var: any) {
        this._mapTileSize.width = Var.width;
        this._mapTileSize.height = Var.height;
    },

    _getTileWidth: function () {
        return this._mapTileSize.width;
    },
    _setTileWidth: function (width: any) {
        this._mapTileSize.width = width;
    },
    _getTileHeight: function () {
        return this._mapTileSize.height;
    },
    _setTileHeight: function (height: any) {
        this._mapTileSize.height = height;
    },

    /**
     * Pointer to the map of tiles
     * @returns {Array}
     */
    getTiles:function () {
        return this.tiles;
    },

    /**
     * Pointer to the map of tiles
     * @param Var - */
    setTiles:function (Var: any) {
        this.tiles = Var;
    },

    /**
     * Tile set information for the layer
     * @returns {TMXTilesetInfo}
     */
    getTileset:function () {
        return this.tileset;
    },

    /**
     * Tile set information for the layer
     * @param Var - */
    setTileset:function (Var: any) {
        this.tileset = Var;
    },

    /**
     * Layer orientation, which is the same as the map orientation
     * @returns {Number}
     */
    getLayerOrientation:function () {
        return this.layerOrientation;
    },

    /**
     * Layer orientation, which is the same as the map orientation
     * @param Var - */
    setLayerOrientation:function (Var: any) {
        this.layerOrientation = Var;
    },

    /**
     * properties from the layer. They can be added using Tiled
     * @returns {Array}
     */
    getProperties:function () {
        return this.properties;
    },

    /**
     * properties from the layer. They can be added using Tiled
     * @param Var - */
    setProperties:function (Var: any) {
        this.properties = Var;
    },

    /**
     * Return the value for the specific property name
     * @param propertyName - * @returns {*}
     */
    getProperty:function (propertyName: any) {
        return this.properties[propertyName];
    },

    /**
     * Gets the layer name
     * @returns {String}
     */
    getLayerName:function () {
        return this.layerName;
    },

    /**
     * Set the layer name
     * @param layerName - */
    setLayerName:function (layerName: any) {
        this.layerName = layerName;
    },

    /**
     * <p>Dealloc the map that contains the tile position from memory. <br />
     * Unless you want to know at runtime the tiles positions, you can safely call this method. <br />
     * If you are going to call layer.getTileGIDAt() then, don't release the map</p>
     */
    releaseMap:function () {
        this._spriteTiles = {};
    },

    /**
     * <p>Returns the tile (Sprite) at a given a tile coordinate. <br/>
     * The returned Sprite will be already added to the TMXLayer. Don't add it again.<br/>
     * The Sprite can be treated like any other Sprite: rotated, scaled, translated, opacity, color, etc. <br/>
     * You can remove either by calling: <br/>
     * - layer.removeChild(sprite, cleanup); <br/>
     * - or layer.removeTileAt(ccp(x,y)); </p>
     * @param pos - or x
     * @param {Number} [y]
     * @returns {Sprite}
     */
    getTileAt: function (pos: any, y: any) {
        if (pos === undefined) {
            throw new Error("TMXLayer.getTileAt(): pos should be non-null");
        }
        var x = pos;
        if (y === undefined) {
            x = pos.x;
            y = pos.y;
        }
        if (x >= this._layerSize.width || y >= this._layerSize.height || x < 0 || y < 0) {
            throw new Error("TMXLayer.getTileAt(): invalid position");
        }
        if (!this.tiles) {
            log("TMXLayer.getTileAt(): TMXLayer: the tiles map has been released");
            return null;
        }

        var tile: any = null, gid = this.getTileGIDAt(x, y);

        // if GID == 0, then no tile is present
        if (gid === 0) {
            return tile;
        }

        var z = 0 | (x + y * this._layerSize.width);
        tile = this._spriteTiles[z];
        // tile not created yet. create it
        if (!tile) {
            var rect = this._texGrids[gid];
            var tex = this._textures[rect.texId];
            rect = rectPixelsToPoints(rect);

            tile = new Sprite(tex, rect);
            tile.setPosition(this.getPositionAt(x, y));
            var vertexZ = this._vertexZForPos(x, y);
            tile.setVertexZ(vertexZ);
            tile.setAnchorPoint(0, 0);
            tile.setOpacity(this._opacity);

            this.addChild(tile, vertexZ, z);
        }
        return tile;
    },

    /**
     * Returns the tile gid at a given tile coordinate. <br />
     * if it returns 0, it means that the tile is empty. <br />
     * This method requires the the tile map has not been previously released (eg. don't call layer.releaseMap())<br />
     * @param pos - or x
     * @param {Number} [y]
     * @returns {Number}
     */
    getTileGIDAt:function (pos: any, y: any) {
        if (pos === undefined) {
            throw new Error("TMXLayer.getTileGIDAt(): pos should be non-null");
        }
        var x = pos;
        if (y === undefined) {
            x = pos.x;
            y = pos.y;
        }
        if (x >= this._layerSize.width || y >= this._layerSize.height || x < 0 || y < 0) {
            throw new Error("TMXLayer.getTileGIDAt(): invalid position");
        }
        if (!this.tiles) {
            log("TMXLayer.getTileGIDAt(): TMXLayer: the tiles map has been released");
            return null;
        }

        var idx = 0 | (x + y * this._layerSize.width);
        // Bits on the far end of the 32-bit global tile ID are used for tile flags
        var tile = this.tiles[idx];

        return (tile & TMX_TILE_FLIPPED_MASK) >>> 0;
    },
    // XXX: deprecated
    // tileGIDAt:getTileGIDAt,

    /**
     * <p>Sets the tile gid (gid = tile global id) at a given tile coordinate.<br />
     * The Tile GID can be obtained by using the method "tileGIDAt" or by using the TMX editor . Tileset Mgr +1.<br />
     * If a tile is already placed at that position, then it will be removed.</p>
     * @param gid - * @param posOrX - position or x
     * @param flagsOrY - flags or y
     * @param {Number} [flags]
     */
    setTileGID: function(gid: any, posOrX: any, flagsOrY: any, flags: any) {
        if (posOrX === undefined) {
            throw new Error("TMXLayer.setTileGID(): pos should be non-null");
        }
        var pos: any;
        if (flags !== undefined) {
            pos = p(posOrX, flagsOrY);
        } else {
            pos = posOrX;
            flags = flagsOrY;
        }
        if (pos.x >= this._layerSize.width || pos.y >= this._layerSize.height || pos.x < 0 || pos.y < 0) {
            throw new Error("TMXLayer.setTileGID(): invalid position");
        }
        if (!this.tiles) {
            log("TMXLayer.setTileGID(): TMXLayer: the tiles map has been released");
            return;
        }
        if (gid !== 0 && gid < this.tileset.firstGid) {
            log( "TMXLayer.setTileGID(): invalid gid:" + gid);
            return;
        }

        flags = flags || 0;
        var currentFlags = this.getTileFlagsAt(pos);
        var currentGID = this.getTileGIDAt(pos);

        if (currentGID !== gid || currentFlags !== flags) {
            var gidAndFlags = (gid | flags) >>> 0;
            // setting gid=0 is equal to remove the tile
            if (gid === 0)
                this.removeTileAt(pos);
            else if (currentGID === 0)            // empty tile. create a new one
                this._updateTileForGID(gidAndFlags, pos);
            else {                // modifying an existing tile with a non-empty tile
                var z = pos.x + pos.y * this._layerSize.width;
                var sprite = this.getChildByTag(z);
                if (sprite) {
                    var rect = this._texGrids[gid];
                    var tex = this._textures[rect.texId];
                    rect = rectPixelsToPoints(rect);
                    sprite.setTexture(tex);
                    sprite.setTextureRect(rect, false);
                    if (flags != null)
                        this._setupTileSprite(sprite, pos, gidAndFlags);

                    this.tiles[z] = gidAndFlags;
                } else {
                    this._updateTileForGID(gidAndFlags, pos);
                }
            }
        }
    },

    addChild: function (child: any, localZOrder: any, tag: any) {
        Node.prototype.addChild.call(this, child, localZOrder, tag);
        if (tag !== undefined) {
            this._spriteTiles[tag] = child;
            child._vertexZ = this._vertexZ + renderer.assignedZStep * tag / this.tiles.length;
            // child._renderCmd._needDraw = false;
        }
    },

    removeChild: function (child: any, cleanup: any) {
        if (this._spriteTiles[child.tag]) {
            this._spriteTiles[child.tag] = null;
            // child._renderCmd._needDraw = true;
        }
        Node.prototype.removeChild.call(this, child, cleanup);
    },

    /**
     *  lipped tiles can be changed dynamically
     * @param pos - or x
     * @param {Number} [y]
     * @returns {Number}
     */
    getTileFlagsAt:function (pos: any, y: any) {
        if(!pos)
            throw new Error("TMXLayer.getTileFlagsAt(): pos should be non-null");
        if(y !== undefined)
            pos = p(pos, y);
        if(pos.x >= this._layerSize.width || pos.y >= this._layerSize.height || pos.x < 0 || pos.y < 0)
            throw new Error("TMXLayer.getTileFlagsAt(): invalid position");
        if(!this.tiles){
            log("TMXLayer.getTileFlagsAt(): TMXLayer: the tiles map has been released");
            return null;
        }

        var idx = 0 | (pos.x + pos.y * this._layerSize.width);
        // Bits on the far end of the 32-bit global tile ID are used for tile flags
        var tile = this.tiles[idx];

        return (tile & TMX_TILE_FLIPPED_ALL) >>> 0;
    },
    // XXX: deprecated
    // tileFlagAt:getTileFlagsAt,

    /**
     * Removes a tile at given tile coordinate
     * @param pos - position or x
     * @param {Number} [y]
     */
    removeTileAt:function (pos: any, y: any) {
        if (!pos) {
            throw new Error("TMXLayer.removeTileAt(): pos should be non-null");
        }
        if (y !== undefined) {
            pos = p(pos, y);
        }
        if (pos.x >= this._layerSize.width || pos.y >= this._layerSize.height || pos.x < 0 || pos.y < 0) {
            throw new Error("TMXLayer.removeTileAt(): invalid position");
        }
        if (!this.tiles) {
            log("TMXLayer.removeTileAt(): TMXLayer: the tiles map has been released");
            return;
        }

        var gid = this.getTileGIDAt(pos);
        if (gid !== 0) {
            var z = 0 | (pos.x + pos.y * this._layerSize.width);
            // remove tile from GID map
            this.tiles[z] = 0;

            // remove it from sprites and/or texture atlas
            var sprite = this._spriteTiles[z];
            if (sprite) {
                this.removeChild(sprite, true);
            }
        }
    },

    /**
     * Returns the position in pixels of a given tile coordinate
     * @param pos - position or x
     * @param {Number} [y]
     * @returns {Point}
     */
    getPositionAt:function (pos: any, y: any) {
        if (y !== undefined)
            pos = p(pos, y);
        var ret = p(0,0);
        switch (this.layerOrientation) {
            case TMX_ORIENTATION_ORTHO:
                ret = this._positionForOrthoAt(pos);
                break;
            case TMX_ORIENTATION_ISO:
                ret = this._positionForIsoAt(pos);
                break;
            case TMX_ORIENTATION_HEX:
                ret = this._positionForHexAt(pos);
                break;
        }
        return pointPixelsToPoints(ret);
    },
    // XXX: Deprecated. For backward compatibility only
    // positionAt:getPositionAt,

    _positionForIsoAt:function (pos: any) {
        return p(this._mapTileSize.width / 2 * ( this._layerSize.width + pos.x - pos.y - 1),
            this._mapTileSize.height / 2 * (( this._layerSize.height * 2 - pos.x - pos.y) - 2));
    },

    _positionForOrthoAt:function (pos: any) {
        return p(pos.x * this._mapTileSize.width,
            (this._layerSize.height - pos.y - 1) * this._mapTileSize.height);
    },

    _positionForHexAt:function (pos: any) {
        var diffY = (pos.x % 2 === 1) ? (-this._mapTileSize.height / 2) : 0;
        return p(pos.x * this._mapTileSize.width * 3 / 4,
            (this._layerSize.height - pos.y - 1) * this._mapTileSize.height + diffY);
    },

    _calculateLayerOffset:function (pos: any) {
        var ret = p(0,0);
        switch (this.layerOrientation) {
            case TMX_ORIENTATION_ORTHO:
                ret = p(pos.x * this._mapTileSize.width, -pos.y * this._mapTileSize.height);
                break;
            case TMX_ORIENTATION_ISO:
                ret = p((this._mapTileSize.width / 2) * (pos.x - pos.y),
                    (this._mapTileSize.height / 2 ) * (-pos.x - pos.y));
                break;
            case TMX_ORIENTATION_HEX:
                if(pos.x !== 0 || pos.y !== 0)
                    log("offset for hexagonal map not implemented yet");
                break;
        }
        return ret;
    },

    _updateTileForGID:function (gid: any, pos: any) {
        if (!this._texGrids[gid]) {
            return;
        }

        var idx = 0 | (pos.x + pos.y * this._layerSize.width);
        if (idx < this.tiles.length) {
            this.tiles[idx] = gid;
        }
    },

    //The layer recognizes some special properties, like cc_vertez
    _parseInternalProperties:function () {
        // if cc_vertex=automatic, then tiles will be rendered using vertexz
        var vertexz = this.getProperty("cc_vertexz");
        if (vertexz) {
            if (vertexz === "automatic") {
                this._useAutomaticVertexZ = true;
                var alphaFuncVal = this.getProperty("cc_alpha_func");
                var alphaFuncValue = 0;
                if (alphaFuncVal)
                    alphaFuncValue = parseFloat(alphaFuncVal);

                if (_renderType === game.RENDER_TYPE_WEBGL) {        //todo: need move to WebGL render cmd
                    this.shaderProgram = shaderCache.programForKey(SHADER_SPRITE_POSITION_TEXTURECOLORALPHATEST);
                    // NOTE: alpha test shader is hard-coded to use the equivalent of a glAlphaFunc(GL_GREATER) comparison
                    this.shaderProgram.use();
                    this.shaderProgram.setUniformLocationWith1f(UNIFORM_ALPHA_TEST_VALUE_S, alphaFuncValue);
                }
            } else
                this._vertexZvalue = parseInt(vertexz, 10);
        }
    },

    _setupTileSprite:function (sprite: any, pos: any, gid: any) {
        var z = pos.x + pos.y * this._layerSize.width;
        var posInPixel = this.getPositionAt(pos);
        sprite.setPosition(posInPixel);
        sprite.setVertexZ(this._vertexZForPos(pos));
        sprite.setAnchorPoint(0, 0);
        sprite.setOpacity(this._opacity);
        sprite.setFlippedX(false);
        sprite.setFlippedY(false);
        sprite.setRotation(0.0);

        // Rotation in tiled is achieved using 3 flipped states, flipping across the horizontal, vertical, and diagonal axes of the tiles.
        if ((gid & TMX_TILE_DIAGONAL_FLAG) >>> 0) {
            // put the anchor in the middle for ease of rotation.
            sprite.setAnchorPoint(0.5, 0.5);
            sprite.setPosition(posInPixel.x + sprite.width/2, posInPixel.y + sprite.height/2);

            var flag = (gid & (TMX_TILE_HORIZONTAL_FLAG | TMX_TILE_VERTICAL_FLAG) >>> 0) >>> 0;
            // handle the 4 diagonally flipped states.
            if (flag === TMX_TILE_HORIZONTAL_FLAG)
                sprite.setRotation(90);
            else if (flag === TMX_TILE_VERTICAL_FLAG)
                sprite.setRotation(270);
            else if (flag === (TMX_TILE_VERTICAL_FLAG | TMX_TILE_HORIZONTAL_FLAG) >>> 0) {
                sprite.setRotation(90);
                sprite.setFlippedX(true);
            } else {
                sprite.setRotation(270);
                sprite.setFlippedX(true);
            }
        } else {
            if ((gid & TMX_TILE_HORIZONTAL_FLAG) >>> 0) {
                sprite.setFlippedX(true);
            }
            if ((gid & TMX_TILE_VERTICAL_FLAG) >>> 0) {
                sprite.setFlippedY(true);
            }
        }
    },

    _vertexZForPos:function (x: any, y: any) {
        if (y === undefined) {
            y = x.y;
            x = x.x;
        }
        var ret = 0;
        var maxVal = 0;
        if (this._useAutomaticVertexZ) {
            switch (this.layerOrientation) {
                case TMX_ORIENTATION_ISO:
                    maxVal = this._layerSize.width + this._layerSize.height;
                    ret = -(maxVal - (x + y));
                    break;
                case TMX_ORIENTATION_ORTHO:
                    ret = -(this._layerSize.height - y);
                    break;
                case TMX_ORIENTATION_HEX:
                    log("TMX Hexa zOrder not supported");
                    break;
                default:
                    log("TMX invalid value");
                    break;
            }
        } else {
            ret = this._vertexZvalue;
        }
        return ret;
    }
});

var _p = TMXLayer.prototype;

// Extended properties
/** @expose */
_p.layerWidth;
defineGetterSetter(_p, "layerWidth", _p._getLayerWidth, _p._setLayerWidth);
/** @expose */
_p.layerHeight;
defineGetterSetter(_p, "layerHeight", _p._getLayerHeight, _p._setLayerHeight);
/** @expose */
_p.tileWidth;
defineGetterSetter(_p, "tileWidth", _p._getTileWidth, _p._setTileWidth);
/** @expose */
_p.tileHeight;
defineGetterSetter(_p, "tileHeight", _p._getTileHeight, _p._setTileHeight);


/**
 * Creates a TMXLayer with an tile set info, a layer info and a map info
 * @deprecated since v3.0 please use new TMXLayer(tilesetInfo, layerInfo, mapInfo) instead.
 * @param tilesetInfo - * @param layerInfo - * @param mapInfo - * @returns {TMXLayer|Null}
 */
TMXLayer.create = function (tilesetInfo: any, layerInfo: any, mapInfo: any) {
    return new TMXLayer(tilesetInfo, layerInfo, mapInfo);
};
