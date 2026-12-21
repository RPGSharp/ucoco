export let TMX_ORIENTATION_ORTHO: any
export let TMX_ORIENTATION_HEX: any
export let TMX_ORIENTATION_ISO: any
export let TMXTiledMap: any
import { Node } from '../core/base-nodes/uNode.js'
import { TMXMapInfo } from './uTMXXMLParser.js'
import { log } from '../components/uDebugger.js'
import { TMXLayer } from './uTMXLayer.js'
import { TMX_TILE_FLIPPED_MASK } from './uTMXXMLParser.js'
import { defineGetterSetter } from '../core/platform/uClass.js'
import { size } from '../core/cocoa/uGeometry.js'
/**
 Orthogonal orientation
 * @constant
 * @type Number
 */
TMX_ORIENTATION_ORTHO = 0;

/**
 * Hexagonal orientation
 * @constant
 * @type Number
 */

TMX_ORIENTATION_HEX = 1;

/**
 * Isometric orientation
 * @constant
 * @type Number
 */
TMX_ORIENTATION_ISO = 2;

/**
 * <p>TMXTiledMap knows how to parse and render a TMX map.</p>
 *
 * <p>It adds support for the TMX tiled map format used by http://www.mapeditor.org <br />
 * It supports isometric, hexagonal and orthogonal tiles.<br />
 * It also supports object groups, objects, and properties.</p>
 *
 * <p>Features: <br />
 * - Each tile will be treated as an Sprite<br />
 * - The sprites are created on demand. They will be created only when you call "layer.getTileAt(position)" <br />
 * - Each tile can be rotated / moved / scaled / tinted / "opacitied", since each tile is a Sprite<br />
 * - Tiles can be added/removed in runtime<br />
 * - The z-order of the tiles can be modified in runtime<br />
 * - Each tile has an anchorPoint of (0,0) <br />
 * - The anchorPoint of the TMXTileMap is (0,0) <br />
 * - The TMX layers will be added as a child <br />
 * - The TMX layers will be aliased by default <br />
 * - The tileset image will be loaded using the TextureCache <br />
 * - Each tile will have a unique tag<br />
 * - Each tile will have a unique z value. top-left: z=1, bottom-right: z=max z<br />
 * - Each object group will be treated as an MutableArray <br />
 * - Object class which will contain all the properties in a dictionary<br />
 * - Properties can be assigned to the Map, Layer, Object Group, and Object</p>
 *
 * <p>Limitations: <br />
 * - It only supports one tileset per layer. <br />
 * - Embedded images are not supported <br />
 * - It only supports the XML format (the JSON format is not supported)</p>
 *
 * <p>Technical description: <br />
 * Each layer is created using an TMXLayer (subclass of SpriteBatchNode). If you have 5 layers, then 5 TMXLayer will be created, <br />
 * unless the layer visibility is off. In that case, the layer won't be created at all. <br />
 * You can obtain the layers (TMXLayer objects) at runtime by: <br />
 * - map.getChildByTag(tag_number);  // 0=1st layer, 1=2nd layer, 2=3rd layer, etc...<br />
 * - map.getLayer(name_of_the_layer); </p>
 *
 * <p>Each object group is created using a TMXObjectGroup which is a subclass of MutableArray.<br />
 * You can obtain the object groups at runtime by: <br />
 * - map.getObjectGroup(name_of_the_object_group); </p>
 *
 * <p>Each object is a TMXObject.</p>
 *
 * <p>Each property is stored as a key-value pair in an MutableDictionary.<br />
 * You can obtain the properties at runtime by: </p>
 *
 * <p>map.getProperty(name_of_the_property); <br />
 * layer.getProperty(name_of_the_property); <br />
 * objectGroup.getProperty(name_of_the_property); <br />
 * object.getProperty(name_of_the_property);</p>
 * @class * @extends Node
 * @param tmxFile - tmxFile fileName or content string
 * @param resourcePath - If tmxFile is a file name ,it is not required.If tmxFile is content string ,it is must required.

 *
 * @property properties - - Properties from the map. They can be added using tilemap editors
 * @property mapOrientation - - Map orientation
 * @property objectGroups - - Object groups of the map
 * @property mapWidth - - Width of the map
 * @property mapHeight - - Height of the map
 * @property tileWidth - - Width of a tile
 * @property tileHeight - - Height of a tile
 *
 * @example
 * //example
 * 1.
 * //create a TMXTiledMap with file name
 * var tmxTiledMap = new TMXTiledMap("res/orthogonal-test1.tmx");
 * 2.
 * //create a TMXTiledMap with content string and resource path
 * var resources = "res/TileMaps";
 * var filePath = "res/TileMaps/orthogonal-test1.tmx";
 * var xmlStr = loader.getRes(filePath);
 * var tmxTiledMap = new TMXTiledMap(xmlStr, resources);
 */
TMXTiledMap = Node.extend(/** @lends TMXTiledMap# */{
	properties: null,
	mapOrientation: null,
	objectGroups: null,

    //the map's size property measured in tiles
    _mapSize: null,
    _tileSize: null,
    //tile properties
    _tileProperties: null,
    _className: "TMXTiledMap",

    /**
     * Creates a TMX Tiled Map with a TMX file  or content string. <br/>
     * Constructor of TMXTiledMap
     * @param tmxFile - tmxFile fileName or content string
     * @param resourcePath - If tmxFile is a file name ,it is not required.If tmxFile is content string ,it is must required.
     */
    ctor:function(tmxFile: any,resourcePath: any){
        Node.prototype.ctor.call(this);
        this._mapSize = size(0, 0);
        this._tileSize = size(0, 0);

        if(resourcePath !== undefined){
            this.initWithXML(tmxFile,resourcePath);
        }else if(tmxFile !== undefined){
            this.initWithTMXFile(tmxFile);
        }
    },

    /**
     * Gets the map size.
     * @returns {Size}
     */
    getMapSize:function () {
        return size(this._mapSize.width, this._mapSize.height);
    },

    /**
     * Set the map size.
     * @param Var - */
    setMapSize:function (Var: any) {
        this._mapSize.width = Var.width;
        this._mapSize.height = Var.height;
    },

	_getMapWidth: function () {
		return this._mapSize.width;
	},
	_setMapWidth: function (width: any) {
		this._mapSize.width = width;
	},
	_getMapHeight: function () {
		return this._mapSize.height;
	},
	_setMapHeight: function (height: any) {
		this._mapSize.height = height;
	},

    /**
     * Gets the tile size.
     * @returns {Size}
     */
    getTileSize:function () {
        return size(this._tileSize.width, this._tileSize.height);
    },

    /**
     * Set the tile size
     * @param Var - */
    setTileSize:function (Var: any) {
        this._tileSize.width = Var.width;
        this._tileSize.height = Var.height;
    },

	_getTileWidth: function () {
		return this._tileSize.width;
	},
	_setTileWidth: function (width: any) {
		this._tileSize.width = width;
	},
	_getTileHeight: function () {
		return this._tileSize.height;
	},
	_setTileHeight: function (height: any) {
		this._tileSize.height = height;
	},

    /**
     * map orientation
     * @returns {Number}
     */
    getMapOrientation:function () {
        return this.mapOrientation;
    },

    /**
     * map orientation
     * @param Var - */
    setMapOrientation:function (Var: any) {
        this.mapOrientation = Var;
    },

    /**
     * object groups
     * @returns {Array}
     */
    getObjectGroups:function () {
        return this.objectGroups;
    },

    /**
     * object groups
     * @param Var - */
    setObjectGroups:function (Var: any) {
        this.objectGroups = Var;
    },

    /**
     * Gets the properties
     * @returns {object}
     */
    getProperties:function () {
        return this.properties;
    },

    /**
     * Set the properties
     * @param Var - */
    setProperties:function (Var: any) {
        this.properties = Var;
    },

    /**
     * Initializes the instance of TMXTiledMap with tmxFile
     * @param tmxFile - * @returns {Boolean} Whether the initialization was successful.
     * @example
     * //example
     * var map = new TMXTiledMap()
     * map.initWithTMXFile("hello.tmx");
     */
    initWithTMXFile:function (tmxFile: any) {
        if(!tmxFile || tmxFile.length === 0)
            throw new Error("TMXTiledMap.initWithTMXFile(): tmxFile should be non-null or non-empty string.");
	    this.width = 0;
	    this.height = 0;
        var mapInfo = new TMXMapInfo(tmxFile);
        if (!mapInfo)
            return false;

        var locTilesets = mapInfo.getTilesets();
        if(!locTilesets || locTilesets.length === 0)
            log("TMXTiledMap.initWithTMXFile(): Map not found. Please check the filename.");
        this._buildWithMapInfo(mapInfo);
        return true;
    },

    /**
     * Initializes the instance of TMXTiledMap with tmxString
     * @param tmxString - * @param resourcePath - * @returns {Boolean} Whether the initialization was successful.
     */
    initWithXML:function(tmxString: any, resourcePath: any){
        this.width = 0;
	    this.height = 0;

        var mapInfo = new TMXMapInfo(tmxString, resourcePath);
        var locTilesets = mapInfo.getTilesets();
        if(!locTilesets || locTilesets.length === 0)
            log("TMXTiledMap.initWithXML(): Map not found. Please check the filename.");
        this._buildWithMapInfo(mapInfo);
        return true;
    },

    _buildWithMapInfo:function (mapInfo: any) {
        this._mapSize = mapInfo.getMapSize();
        this._tileSize = mapInfo.getTileSize();
        this.mapOrientation = mapInfo.orientation;
        this.objectGroups = mapInfo.getObjectGroups();
        this.properties = mapInfo.properties;
        this._tileProperties = mapInfo.getTileProperties();

        var idx = 0;
        var layers = mapInfo.getLayers();
        if (layers) {
            var layerInfo: any = null;
            for (var i = 0, len = layers.length; i < len; i++) {
                layerInfo = layers[i];
                if (layerInfo && layerInfo.visible) {
                    var child = this._parseLayer(layerInfo, mapInfo);
                    this.addChild(child, idx, idx);
                    // update content size with the max size
	                this.width = Math.max(this.width, child.width);
	                this.height = Math.max(this.height, child.height);
                    idx++;
                }
            }
        }
    },

    /**
     * Return All layers array.
     * @returns {Array}
     */
    allLayers: function () {
        var retArr: any = [], locChildren = this._children;
        for(var i = 0, len = locChildren.length;i< len;i++){
            var layer = locChildren[i];
            if(layer && layer instanceof TMXLayer)
                retArr.push(layer);
        }
        return retArr;
    },

    /**
     * return the TMXLayer for the specific layer
     * @param layerName - * @returns {TMXLayer}
     */
    getLayer:function (layerName: any) {
        if(!layerName || layerName.length === 0)
            throw new Error("TMXTiledMap.getLayer(): layerName should be non-null or non-empty string.");
        var locChildren = this._children;
        for (var i = 0; i < locChildren.length; i++) {
            var layer = locChildren[i];
            if (layer && layer.layerName === layerName)
                return layer;
        }
        // layer not found
        return null;
    },

    /**
     * Return the TMXObjectGroup for the specific group
     * @param groupName - * @returns {TMXObjectGroup}
     */
    getObjectGroup:function (groupName: any) {
        if(!groupName || groupName.length === 0)
            throw new Error("TMXTiledMap.getObjectGroup(): groupName should be non-null or non-empty string.");
        if (this.objectGroups) {
            for (var i = 0; i < this.objectGroups.length; i++) {
                var objectGroup = this.objectGroups[i];
                if (objectGroup && objectGroup.groupName === groupName) {
                    return objectGroup;
                }
            }
        }
        // objectGroup not found
        return null;
    },

    /**
     * Return the value for the specific property name
     * @param propertyName - * @returns {String}
     */
    getProperty:function (propertyName: any) {
        return this.properties[propertyName.toString()];
    },

    /**
     * Return properties dictionary for tile GID
     * @param GID - * @returns {object}
     * @deprecated
     */
    propertiesForGID:function (GID: any) {
        log("propertiesForGID is deprecated. Please use getPropertiesForGID instead.");
        return this.getPropertiesForGID[GID];
    },

    /**
     * Return properties dictionary for tile GID
     * @param GID - * @returns {object}
     */
    getPropertiesForGID: function(GID: any) {
        return this._tileProperties[GID];
    },

    _parseLayer:function (layerInfo: any, mapInfo: any) {
        var tileset = this._tilesetForLayer(layerInfo, mapInfo);
        var layer = new TMXLayer(tileset, layerInfo, mapInfo);
        // tell the layerinfo to release the ownership of the tiles map.
        layerInfo.ownTiles = false;
        return layer;
    },

    _tilesetForLayer:function (layerInfo: any, mapInfo: any) {
        var size = layerInfo._layerSize;
        var tilesets = mapInfo.getTilesets();
        if (tilesets) {
            for (var i = tilesets.length - 1; i >= 0; i--) {
                var tileset = tilesets[i];
                if (tileset) {
                    for (var y = 0; y < size.height; y++) {
                        for (var x = 0; x < size.width; x++) {
                            var pos = x + size.width * y;
                            var gid = layerInfo._tiles[pos];
                            if (gid !== 0) {
                                // Optimization: quick return
                                // if the layer is invalid (more than 1 tileset per layer) an assert will be thrown later
                                if (((gid & TMX_TILE_FLIPPED_MASK)>>>0) >= tileset.firstGid) {
                                    return tileset;
                                }
                            }

                        }
                    }
                }
            }
        }

        // If all the tiles are 0, return empty tileset
        log("ucoco: Warning: TMX Layer " + layerInfo.name + " has no tiles");
        return null;
    }
});

var _p = TMXTiledMap.prototype;

// Extended properties
/** @expose */
_p.mapWidth;
defineGetterSetter(_p, "mapWidth", _p._getMapWidth, _p._setMapWidth);
/** @expose */
_p.mapHeight;
defineGetterSetter(_p, "mapHeight", _p._getMapHeight, _p._setMapHeight);
/** @expose */
_p.tileWidth;
defineGetterSetter(_p, "tileWidth", _p._getTileWidth, _p._setTileWidth);
/** @expose */
_p.tileHeight;
defineGetterSetter(_p, "tileHeight", _p._getTileHeight, _p._setTileHeight);


/**
 * Creates a TMX Tiled Map with a TMX file  or content string.
 * Implementation TMXTiledMap
 * @deprecated since v3.0 please use new TMXTiledMap(tmxFile,resourcePath) instead.
 * @param tmxFile - tmxFile fileName or content string
 * @param resourcePath - If tmxFile is a file name ,it is not required.If tmxFile is content string ,it is must required.
 * @returns {TMXTiledMap|undefined}
 */
TMXTiledMap.create = function (tmxFile: any,resourcePath: any) {
    return new TMXTiledMap(tmxFile,resourcePath);
};
