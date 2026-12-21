import { inflateZlib } from '../compression/ZipUtils.js'
import { onLoaderReady } from '../RuntimeState.js'
export let TMX_PROPERTY_NONE: any
export let TMX_PROPERTY_MAP: any
export let TMX_PROPERTY_LAYER: any
export let TMX_PROPERTY_OBJECTGROUP: any
export let TMX_PROPERTY_OBJECT: any
export let TMX_PROPERTY_TILE: any
export let TMX_TILE_HORIZONTAL_FLAG: any
export let TMX_TILE_VERTICAL_FLAG: any
export let TMX_TILE_DIAGONAL_FLAG: any
export let TMX_TILE_FLIPPED_ALL: any
export let TMX_TILE_FLIPPED_MASK: any
export let TMXLayerInfo: any
export let TMXTilesetInfo: any
export let TMXMapInfo: any
import { Class } from '../core/platform/uClass.js'
import { p } from '../core/cocoa/uGeometry.js'
import { size } from '../core/cocoa/uGeometry.js'
import { rect } from '../core/cocoa/uGeometry.js'
import { SAXParser } from '../core/platform/uSAXParser.js'
import { log } from '../components/uDebugger.js'
import { TMX_ORIENTATION_ORTHO } from './uTMXTiledMap.js'
import { TMX_ORIENTATION_ISO } from './uTMXTiledMap.js'
import { TMX_ORIENTATION_HEX } from './uTMXTiledMap.js'
import { path } from '../components/uBoot.js'
import { unzipBase64AsArray } from '../compression/ZipUtils.js'
import { Codec } from '../compression/ZipUtils.js'
import { uint8ArrayToUint32Array } from '../compression/Base64.js'
import { TMXObjectGroup } from './uTMXObjectGroup.js'
import { director } from '../components/uBoot.js'
import { defineGetterSetter } from '../core/platform/uClass.js'
import { _txtLoader } from '../core/platform/uLoaders.js'
import { loader } from '../components/uBoot.js'
/**
 * @constant
 * @type Number
 */
TMX_PROPERTY_NONE = 0;

/**
 * @constant
 * @type Number
 */
TMX_PROPERTY_MAP = 1;

/**
 * @constant
 * @type Number
 */
TMX_PROPERTY_LAYER = 2;

/**
 * @constant
 * @type Number
 */
TMX_PROPERTY_OBJECTGROUP = 3;

/**
 * @constant
 * @type Number
 */
TMX_PROPERTY_OBJECT = 4;

/**
 * @constant
 * @type Number
 */
TMX_PROPERTY_TILE = 5;

/**
 * @constant
 * @type Number
 */
TMX_TILE_HORIZONTAL_FLAG = 0x80000000;


/**
 * @constant
 * @type Number
 */
TMX_TILE_VERTICAL_FLAG = 0x40000000;

/**
 * @constant
 * @type Number
 */
TMX_TILE_DIAGONAL_FLAG = 0x20000000;

/**
 * @constant
 * @type Number
 */
TMX_TILE_FLIPPED_ALL = (TMX_TILE_HORIZONTAL_FLAG | TMX_TILE_VERTICAL_FLAG | TMX_TILE_DIAGONAL_FLAG) >>> 0;

/**
 * @constant
 * @type Number
 */
TMX_TILE_FLIPPED_MASK = (~(TMX_TILE_FLIPPED_ALL)) >>> 0;

// Bits on the far end of the 32-bit global tile ID (GID's) are used for tile flags

/**
 * <p>TMXLayerInfo contains the information about the layers like: <br />
 * - Layer name<br />
 * - Layer size <br />
 * - Layer opacity at creation time (it can be modified at runtime)  <br />
 * - Whether the layer is visible (if it's not visible, then the CocosNode won't be created) <br />
 *  <br />
 * This information is obtained from the TMX file.</p>
 * @class * @extends Class
 *
 * @property properties - - Properties of the layer info.
 */
TMXLayerInfo = Class.extend(/** @lends TMXLayerInfo# */{
    properties:null,

	name:"",
    _layerSize:null,
    _tiles:null,
    visible:null,
    _opacity:null,
    ownTiles:true,
    _minGID:100000,
    _maxGID:0,
    offset:null,

    ctor:function () {
        this.properties = [];
        this.name = "";
        this._layerSize = null;
        this._tiles = null;
        this.visible = true;
        this._opacity = 0;
        this.ownTiles = true;
        this._minGID = 100000;
        this._maxGID = 0;
        this.offset = p(0,0);
    },

    /**
     * Gets the Properties.
     * @returns {Array}
     */
    getProperties:function () {
        return this.properties;
    },

    /**
     * Set the Properties.
     * @param value - */
    setProperties:function (value: any) {
        this.properties = value;
    }
});

/**
 * <p>TMXTilesetInfo contains the information about the tilesets like: <br />
 * - Tileset name<br />
 * - Tileset spacing<br />
 * - Tileset margin<br />
 * - size of the tiles<br />
 * - Image used for the tiles<br />
 * - Image size<br />
 *
 * This information is obtained from the TMX file. </p>
 * @class * @extends Class
 *
 * @property name - - Tileset name
 * @property firstGid - - First grid
 * @property spacing - - Spacing
 * @property margin - - Margin
 * @property sourceImage - - Filename containing the tiles (should be sprite sheet / texture atlas)
 * @property imageSize - - Size in pixels of the image
 */
TMXTilesetInfo = Class.extend(/** @lends TMXTilesetInfo# */{

    //Tileset name
    name:"",

    //First grid
    firstGid:0,
    _tileSize:null,

    //Spacing
    spacing:0,

    //Margin
    margin:0,

    //Filename containing the tiles (should be sprite sheet / texture atlas)
    sourceImage:"",

    //Size in pixels of the image
    imageSize:null,

    ctor:function () {
        this._tileSize = size(0, 0);
        this.imageSize = size(0, 0);
    },

    /**
     * Return rect
     * @param gid - * @returns {Rect}
     */
    rectForGID:function (gid: any, result: any) {
        var locRect = result || rect(0, 0, 0, 0);
        locRect.width = this._tileSize.width;
        locRect.height = this._tileSize.height;
        gid &= TMX_TILE_FLIPPED_MASK;
        gid = gid - parseInt(this.firstGid, 10);
        var max_x = parseInt(String((this.imageSize.width - this.margin * 2 + this.spacing) / (this._tileSize.width + this.spacing)), 10);
        locRect.x = parseInt(String((gid % max_x) * (this._tileSize.width + this.spacing) + this.margin), 10);
        locRect.y = parseInt(String(parseInt(String(gid / max_x), 10) * (this._tileSize.height + this.spacing) + this.margin), 10);
        return locRect;
    }
});

/**
 * <p>TMXMapInfo contains the information about the map like: <br/>
 *- Map orientation (hexagonal, isometric or orthogonal)<br/>
 *- Tile size<br/>
 *- Map size</p>
 *
 * <p>And it also contains: <br/>
 * - Layers (an array of TMXLayerInfo objects)<br/>
 * - Tilesets (an array of TMXTilesetInfo objects) <br/>
 * - ObjectGroups (an array of TMXObjectGroupInfo objects) </p>
 *
 * <p>This information is obtained from the TMX file. </p>
 * @class * @extends saxParser
 *
 * @property properties - - Properties of the map info.
 * @property orientation - - Map orientation.
 * @property parentElement - - Parent element.
 * @property parentGID - - Parent GID.
 * @property layerAttrs - - Layer attributes.
 * @property storingCharacters - - Is reading storing characters stream.
 * @property tmxFileName - - TMX file name.
 * @property currentString - - Current string stored from characters stream.
 * @property mapWidth - - Width of the map
 * @property mapHeight - - Height of the map
 * @property tileWidth - - Width of a tile
 * @property tileHeight - - Height of a tile
 *
 * @param tmxFile - fileName or content string
 * @param resourcePath - If tmxFile is a file name ,it is not required.If tmxFile is content string ,it is must required.
 * @example
 * 1.
 * //create a TMXMapInfo with file name
 * var tmxMapInfo = new TMXMapInfo("res/orthogonal-test1.tmx");
 * 2.
 * //create a TMXMapInfo with content string and resource path
 * var resources = "res/TileMaps";
 * var filePath = "res/TileMaps/orthogonal-test1.tmx";
 * var xmlStr = loader.getRes(filePath);
 * var tmxMapInfo = new TMXMapInfo(xmlStr, resources);
 */
TMXMapInfo = SAXParser.extend(/** @lends TMXMapInfo# */{
	properties:null,
    orientation:null,
	parentElement:null,
	parentGID:null,
	layerAttrs:0,
	storingCharacters:false,
	tmxFileName:null,
	currentString:null,

	_objectGroups:null,
    _mapSize:null,
    _tileSize:null,
    _layers:null,
    _tilesets:null,
    // tile properties
    _tileProperties:null,
    _resources:"",
    _currentFirstGID:0,

    /**
     * Creates a TMX Format with a tmx file or content string                           <br/>
     * Constructor of TMXMapInfo
     * @param tmxFile - fileName or content string
     * @param resourcePath - If tmxFile is a file name ,it is not required.If tmxFile is content string ,it is must required.
     */
    ctor:function (tmxFile: any, resourcePath: any) {
        SAXParser.prototype.ctor.apply(this);
        this._mapSize = size(0, 0);
        this._tileSize = size(0, 0);
        this._layers = [];
        this._tilesets = [];
        this._objectGroups = [];
        this.properties = [];
        this._tileProperties = {};

        this._currentFirstGID = 0;

        if (resourcePath !== undefined) {
            this.initWithXML(tmxFile,resourcePath);
        } else if(tmxFile !== undefined){
            this.initWithTMXFile(tmxFile);
        }
    },
    /**
     * Gets Map orientation.
     * @returns {Number}
     */
    getOrientation:function () {
        return this.orientation;
    },

    /**
     * Set the Map orientation.
     * @param value - */
    setOrientation:function (value: any) {
        this.orientation = value;
    },

    /**
     * Map width & height
     * @returns {Size}
     */
    getMapSize:function () {
        return size(this._mapSize.width,this._mapSize.height);
    },

    /**
     * Map width & height
     * @param value - */
    setMapSize:function (value: any) {
        this._mapSize.width = value.width;
        this._mapSize.height = value.height;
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
     * Tiles width & height
     * @returns {Size}
     */
    getTileSize:function () {
        return size(this._tileSize.width, this._tileSize.height);
    },

    /**
     * Tiles width & height
     * @param value - */
    setTileSize:function (value: any) {
        this._tileSize.width = value.width;
        this._tileSize.height = value.height;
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
     * Layers
     * @returns {Array}
     */
    getLayers:function () {
        return this._layers;
    },

    /**
     * Layers
     * @param value - */
    setLayers:function (value: any) {
        this._layers.push(value);
    },

    /**
     * tilesets
     * @returns {Array}
     */
    getTilesets:function () {
        return this._tilesets;
    },

    /**
     * tilesets
     * @param value - */
    setTilesets:function (value: any) {
        this._tilesets.push(value);
    },

    /**
     * ObjectGroups
     * @returns {Array}
     */
    getObjectGroups:function () {
        return this._objectGroups;
    },

    /**
     * ObjectGroups
     * @param value - */
    setObjectGroups:function (value: any) {
        this._objectGroups.push(value);
    },

    /**
     * parent element
     * @returns {Object}
     */
    getParentElement:function () {
        return this.parentElement;
    },

    /**
     * parent element
     * @param value - */
    setParentElement:function (value: any) {
        this.parentElement = value;
    },

    /**
     * parent GID
     * @returns {Number}
     */
    getParentGID:function () {
        return this.parentGID;
    },

    /**
     * parent GID
     * @param value - */
    setParentGID:function (value: any) {
        this.parentGID = value;
    },

    /**
     * Layer attribute
     * @returns {Object}
     */
    getLayerAttribs:function () {
        return this.layerAttrs;
    },

    /**
     * Layer attribute
     * @param value - */
    setLayerAttribs:function (value: any) {
        this.layerAttrs = value;
    },

    /**
     * Is reading storing characters stream
     * @returns {Boolean}
     */
    getStoringCharacters:function () {
        return this.storingCharacters;
    },

    /**
     * Is reading storing characters stream
     * @param value - */
    setStoringCharacters:function (value: any) {
        this.storingCharacters = value;
    },

    /**
     * Properties
     * @returns {Array}
     */
    getProperties:function () {
        return this.properties;
    },

    /**
     * Properties
     * @param value - */
    setProperties:function (value: any) {
        this.properties = value;
    },

    /**
     * Initializes a TMX format with a  tmx file
     * @param tmxFile - * @returns {Element}
     */
    initWithTMXFile:function (tmxFile: any) {
        this._internalInit(tmxFile, null);
        return this.parseXMLFile(tmxFile);
    },

    /**
     * initializes a TMX format with an XML string and a TMX resource path
     * @param tmxString - * @param resourcePath - * @returns {Boolean}
     */
    initWithXML:function (tmxString: any, resourcePath: any) {
        this._internalInit(null, resourcePath);
        return this.parseXMLString(tmxString);
    },

    /** Initalises parsing of an XML file, either a tmx (Map) file or tsx (Tileset) file
     * @param tmxFile - * @param {boolean} [isXmlString=false]
     * @returns {Element}
     */
    parseXMLFile:function (tmxFile: any, isXmlString: any) {
        isXmlString = isXmlString || false;
	    var xmlStr = isXmlString ? tmxFile : loader.getRes(tmxFile);
        if(!xmlStr) throw new Error("Please load the resource first : " + tmxFile);

        var mapXML = this._parseXML(xmlStr);
        var i: any, j: any;

        // PARSE <map>
        var map = mapXML.documentElement;

        var version = map.getAttribute('version');
        var orientationStr = map.getAttribute('orientation');

        if (map.nodeName === "map") {
            if (version !== "1.0" && version !== null)
                log("ucoco: TMXFormat: Unsupported TMX version:" + version);

            if (orientationStr === "orthogonal")
                this.orientation = TMX_ORIENTATION_ORTHO;
            else if (orientationStr === "isometric")
                this.orientation = TMX_ORIENTATION_ISO;
            else if (orientationStr === "hexagonal")
                this.orientation = TMX_ORIENTATION_HEX;
            else if (orientationStr !== null)
                log("ucoco: TMXFomat: Unsupported orientation:" + orientationStr);

            var mapSize = size(0, 0);
            mapSize.width = parseFloat(map.getAttribute('width'));
            mapSize.height = parseFloat(map.getAttribute('height'));
            this.setMapSize(mapSize);

            mapSize = size(0, 0);
            mapSize.width = parseFloat(map.getAttribute('tilewidth'));
            mapSize.height = parseFloat(map.getAttribute('tileheight'));
            this.setTileSize(mapSize);

            // The parent element is the map
            var propertyArr = map.querySelectorAll("map > properties >  property");
            if (propertyArr) {
                var aPropertyDict: any = {};
                for (i = 0; i < propertyArr.length; i++) {
                    aPropertyDict[propertyArr[i].getAttribute('name')] = propertyArr[i].getAttribute('value');
                }
                this.properties = aPropertyDict;
            }
        }

        // PARSE <tileset>
        var tilesets = map.getElementsByTagName('tileset');
        if (map.nodeName !== "map") {
            tilesets = [];
            tilesets.push(map);
        }

        for (i = 0; i < tilesets.length; i++) {
            var selTileset = tilesets[i];
            // If this is an external tileset then start parsing that
            var tsxName = selTileset.getAttribute('source');
            if (tsxName) {
                //this._currentFirstGID = parseInt(selTileset.getAttribute('firstgid'));
                var tsxPath = isXmlString ? path.join(this._resources, tsxName) : path.changeBasename(tmxFile, tsxName);
                this.parseXMLFile(tsxPath);
            } else {
                var tileset = new TMXTilesetInfo();
                tileset.name = selTileset.getAttribute('name') || "";
                //TODO need fix
                //if(this._currentFirstGID === 0){
                tileset.firstGid = parseInt(selTileset.getAttribute('firstgid')) || 0;
                //}else{
                //    tileset.firstGid = this._currentFirstGID;
                //    this._currentFirstGID = 0;
                //}

                tileset.spacing = parseInt(selTileset.getAttribute('spacing')) || 0;
                tileset.margin = parseInt(selTileset.getAttribute('margin')) || 0;

                var tilesetSize = size(0, 0);
                tilesetSize.width = parseFloat(selTileset.getAttribute('tilewidth'));
                tilesetSize.height = parseFloat(selTileset.getAttribute('tileheight'));
                tileset._tileSize = tilesetSize;

                var image = selTileset.getElementsByTagName('image')[0];
                var imagename = image.getAttribute('source');
                var num = -1;
                if(this.tmxFileName)
                    num  = this.tmxFileName.lastIndexOf("/");
                if (num !== -1) {
                    var dir = this.tmxFileName.substr(0, num + 1);
                    tileset.sourceImage = dir + imagename;
                } else {
                    tileset.sourceImage = this._resources + (this._resources ? "/" : "") + imagename;
                }
                this.setTilesets(tileset);

                // PARSE  <tile>
                var tiles = selTileset.getElementsByTagName('tile');
                if (tiles) {
                    for (var tIdx = 0; tIdx < tiles.length; tIdx++) {
                        var t = tiles[tIdx];
                        this.parentGID = parseInt(tileset.firstGid) + parseInt(t.getAttribute('id') || 0);
                        var tp = t.querySelectorAll("properties > property");
                        if (tp) {
                            var dict: any = {};
                            for (j = 0; j < tp.length; j++) {
                                var name = tp[j].getAttribute('name');
                                dict[name] = tp[j].getAttribute('value');
                            }
                            this._tileProperties[this.parentGID] = dict;
                        }
                    }
                }
            }
        }

        // PARSE  <layer>
        var layers = map.getElementsByTagName('layer');
        if (layers) {
            for (i = 0; i < layers.length; i++) {
                var selLayer = layers[i];
                var data = selLayer.getElementsByTagName('data')[0];

                var layer = new TMXLayerInfo();
                layer.name = selLayer.getAttribute('name');

                var layerSize = size(0, 0);
                layerSize.width = parseFloat(selLayer.getAttribute('width'));
                layerSize.height = parseFloat(selLayer.getAttribute('height'));
                layer._layerSize = layerSize;

                var visible = selLayer.getAttribute('visible');
                layer.visible = !(visible == "0");

                var opacity = selLayer.getAttribute('opacity') || 1;

                if (opacity)
                    layer._opacity = parseInt(String(255 * parseFloat(opacity)));
                else
                    layer._opacity = 255;
                layer.offset = p(parseFloat(selLayer.getAttribute('x')) || 0, parseFloat(selLayer.getAttribute('y')) || 0);

                var nodeValue = '';
                for (j = 0; j < data.childNodes.length; j++) {
                    nodeValue += data.childNodes[j].nodeValue
                }
                nodeValue = nodeValue.trim();

                // Unpack the tilemap data
                var compression = data.getAttribute('compression');
                var encoding = data.getAttribute('encoding');
                if(compression && compression !== "gzip" && compression !== "zlib"){
                    log("TMXMapInfo.parseXMLFile(): unsupported compression method");
                    return null;
                }
                var tiles: any;
                switch (compression) {
                    case 'gzip':
                        tiles = unzipBase64AsArray(nodeValue, 4);
                        break;
                    case 'zlib':
                        tiles = uint8ArrayToUint32Array(inflateZlib(Codec.Base64.decodeAsArray(nodeValue, 1)));
                        break;
                    case null:
                    case '':
                        // Uncompressed
                        if (encoding === "base64")
                            tiles = Codec.Base64.decodeAsArray(nodeValue, 4);
                        else if (encoding === "csv") {
                            tiles = [];
                            var csvTiles = nodeValue.split(',');
                            for (var csvIdx = 0; csvIdx < csvTiles.length; csvIdx++)
                                tiles.push(parseInt(csvTiles[csvIdx]));
                        } else {
                            //XML format
                            var selDataTiles = data.getElementsByTagName("tile");
                            tiles = [];
                            for (var xmlIdx = 0; xmlIdx < selDataTiles.length; xmlIdx++)
                                tiles.push(parseInt(selDataTiles[xmlIdx].getAttribute("gid")));
                        }
                        break;
                    default:
                        if(this.layerAttrs === TMXLayerInfo.ATTRIB_NONE)
                            log("TMXMapInfo.parseXMLFile(): Only base64 and/or gzip/zlib maps are supported");
                        break;
                }
                if (tiles) {
                    layer._tiles = new Uint32Array(tiles);
                }

                // The parent element is the last layer
                var layerProps = selLayer.querySelectorAll("properties > property");
                if (layerProps) {
                    var layerProp: any = {};
                    for (j = 0; j < layerProps.length; j++) {
                        layerProp[layerProps[j].getAttribute('name')] = layerProps[j].getAttribute('value');
                    }
                    layer.properties = layerProp;
                }
                this.setLayers(layer);
            }
        }

        // PARSE <objectgroup>
        var objectGroups = map.getElementsByTagName('objectgroup');
        if (objectGroups) {
            for (i = 0; i < objectGroups.length; i++) {
                var selGroup = objectGroups[i];
                var objectGroup = new TMXObjectGroup();
                objectGroup.groupName = selGroup.getAttribute('name');
                objectGroup.setPositionOffset(p(parseFloat(selGroup.getAttribute('x')) * this.getTileSize().width || 0,
                    parseFloat(selGroup.getAttribute('y')) * this.getTileSize().height || 0));

                var groupProps = selGroup.querySelectorAll("objectgroup > properties > property");
                if (groupProps) {
                    for (j = 0; j < groupProps.length; j++) {
                        var groupProp: any = {};
                        groupProp[groupProps[j].getAttribute('name')] = groupProps[j].getAttribute('value');
                        // Add the property to the layer
                        objectGroup.properties = groupProp;
                    }
                }

                var objects = selGroup.querySelectorAll('object');
                var getContentScaleFactor = director.getContentScaleFactor();
                if (objects) {
                    for (j = 0; j < objects.length; j++) {
                        var selObj = objects[j];
                        // The value for "type" was blank or not a valid class name
                        // Create an instance of TMXObjectInfo to store the object and its properties
                        var objectProp: any = {};

                        // Set the name of the object to the value for "name"
                        objectProp["name"] = selObj.getAttribute('name') || "";

                        // Assign all the attributes as key/name pairs in the properties dictionary
                        objectProp["type"] = selObj.getAttribute('type') || "";

                        objectProp["width"] = parseInt(selObj.getAttribute('width')) || 0;
                        objectProp["height"] = parseInt(selObj.getAttribute('height')) || 0;

                        objectProp["x"] = (((selObj.getAttribute('x') || 0) | 0) + objectGroup.getPositionOffset().x) / getContentScaleFactor;
                        var y = ((selObj.getAttribute('y') || 0) | 0) + objectGroup.getPositionOffset().y / getContentScaleFactor;
                        // Correct y position. (Tiled uses Flipped, cocos2d uses Standard)
                        objectProp["y"] = (parseInt(String(this.getMapSize().height * this.getTileSize().height)) - y - objectProp["height"]) / director.getContentScaleFactor();

                        objectProp["rotation"] = parseInt(selObj.getAttribute('rotation')) || 0;

                        var docObjProps = selObj.querySelectorAll("properties > property");
                        if (docObjProps) {
                            for (var k = 0; k < docObjProps.length; k++)
                                objectProp[docObjProps[k].getAttribute('name')] = docObjProps[k].getAttribute('value');
                        }

                        //polygon
                        var polygonProps = selObj.querySelectorAll("polygon");
                        if(polygonProps && polygonProps.length > 0) {
                            var selPgPointStr = polygonProps[0].getAttribute('points');
                            if(selPgPointStr)
                                objectProp["points"] = this._parsePointsString(selPgPointStr);
                        }

                        //polyline
                        var polylineProps = selObj.querySelectorAll("polyline");
                        if(polylineProps && polylineProps.length > 0) {
                            var selPlPointStr = polylineProps[0].getAttribute('points');
                            if(selPlPointStr)
                                objectProp["polylinePoints"] = this._parsePointsString(selPlPointStr);
                        }

                        // Add the object to the objectGroup
                        objectGroup.setObjects(objectProp);
                    }
                }

                this.setObjectGroups(objectGroup);
            }
        }
        return map;
    },

    _parsePointsString:function(pointsString: any){
         if(!pointsString)
            return null;

        var points: any = [];
        var pointsStr = pointsString.split(' ');
        for(var i = 0; i < pointsStr.length; i++){
            var selPointStr = pointsStr[i].split(',');
            points.push({'x':selPointStr[0], 'y':selPointStr[1]});
        }
        return points;
    },

    /**
     * initializes parsing of an XML string, either a tmx (Map) string or tsx (Tileset) string
     * @param xmlString - * @returns {Boolean}
     */
    parseXMLString:function (xmlString: any) {
        return this.parseXMLFile(xmlString, true);
    },

    /**
     * Gets the tile properties.
     * @returns {object}
     */
    getTileProperties:function () {
        return this._tileProperties;
    },

    /**
     * Set the tile properties.
     * @param tileProperties - */
    setTileProperties:function (tileProperties: any) {
        this._tileProperties.push(tileProperties);
    },

    /**
     * Gets the currentString
     * @returns {String}
     */
    getCurrentString:function () {
        return this.currentString;
    },

    /**
     * Set the currentString
     * @param currentString - */
    setCurrentString:function (currentString: any) {
        this.currentString = currentString;
    },

    /**
     * Gets the tmxFileName
     * @returns {String}
     */
    getTMXFileName:function () {
        return this.tmxFileName;
    },

    /**
     * Set the tmxFileName
     * @param fileName - */
    setTMXFileName:function (fileName: any) {
        this.tmxFileName = fileName;
    },

    _internalInit:function (tmxFileName: any, resourcePath: any) {
        this._tilesets.length = 0;
        this._layers.length = 0;

        this.tmxFileName = tmxFileName;
        if (resourcePath)
            this._resources = resourcePath;

        this._objectGroups.length = 0;
        this.properties.length = 0;
        this._tileProperties.length = 0;

        // tmp vars
        this.currentString = "";
        this.storingCharacters = false;
        this.layerAttrs = TMXLayerInfo.ATTRIB_NONE;
        this.parentElement = TMX_PROPERTY_NONE;
        this._currentFirstGID = 0;
    }
});

var _p = TMXMapInfo.prototype;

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
 * Creates a TMX Format with a tmx file or content string
 * @deprecated since v3.0 please use new TMXMapInfo(tmxFile, resourcePath) instead.
 * @param tmxFile - fileName or content string
 * @param resourcePath - If tmxFile is a file name ,it is not required.If tmxFile is content string ,it is must required.
 * @returns {TMXMapInfo}
 */
TMXMapInfo.create = function (tmxFile: any, resourcePath: any) {
    return new TMXMapInfo(tmxFile, resourcePath);
};


onLoaderReady(function (loader: any) {
loader.register(["tmx", "tsx"], _txtLoader);
})


/**
 * @constant
 * @type Number
 */
TMXLayerInfo.ATTRIB_NONE = 1 << 0;
/**
 * @constant
 * @type Number
 */
TMXLayerInfo.ATTRIB_BASE64 = 1 << 1;
/**
 * @constant
 * @type Number
 */
TMXLayerInfo.ATTRIB_GZIP = 1 << 2;
/**
 * @constant
 * @type Number
 */
TMXLayerInfo.ATTRIB_ZLIB = 1 << 3;
