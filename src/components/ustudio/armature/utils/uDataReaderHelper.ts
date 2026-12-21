import { director } from '../../../uBoot.js'
import { arrayRemoveObject } from '../../../../core/platform/uMacro.js'
import { log } from '../../../uDebugger.js'
import { degreesToRadians } from '../../../../core/platform/uMacro.js'
import { BLEND_SRC } from '../../../../core/platform/uMacro.js'
import { BLEND_DST } from '../../../../core/platform/uMacro.js'
import { SRC_ALPHA } from '../../../../core/platform/uMacro.js'
import { ONE } from '../../../../core/platform/uMacro.js'
import { DST_COLOR } from '../../../../core/platform/uMacro.js'
import { ONE_MINUS_SRC_ALPHA } from '../../../../core/platform/uMacro.js'
import { ONE_MINUS_DST_COLOR } from '../../../../core/platform/uMacro.js'
import { p } from '../../../../core/cocoa/uGeometry.js'
import { isFunction } from '../../../../RuntimeState.js'
import { loader } from '../../../uBoot.js'
import { saxParser } from '../../../../core/platform/uSAXParser.js'
import { uStudio } from '../../CocoStudio.js'
import { path } from '../../../uBoot.js'
/**
 * @ignore
 */
uStudio.CONST_VERSION = "version";
uStudio.CONST_VERSION_2_0 = 2.0;
uStudio.CONST_VERSION_COMBINED = 0.3;

uStudio.CONST_ARMATURES = "armatures";
uStudio.CONST_ARMATURE = "armature";
uStudio.CONST_BONE = "b";
uStudio.CONST_DISPLAY = "d";

uStudio.CONST_ANIMATIONS = "animations";
uStudio.CONST_ANIMATION = "animation";
uStudio.CONST_MOVEMENT = "mov";
uStudio.CONST_FRAME = "f";

uStudio.CONST_TEXTURE_ATLAS = "TextureAtlas";
uStudio.CONST_SUB_TEXTURE = "SubTexture";

uStudio.CONST_SKELETON = "skeleton";

uStudio.CONST_A_NAME = "name";
uStudio.CONST_A_DURATION = "dr";
uStudio.CONST_A_FRAME_INDEX = "fi";
uStudio.CONST_A_DURATION_TO = "to";
uStudio.CONST_A_DURATION_TWEEN = "drTW";
uStudio.CONST_A_LOOP = "lp";
uStudio.CONST_A_MOVEMENT_SCALE = "sc";
uStudio.CONST_A_MOVEMENT_DELAY = "dl";
uStudio.CONST_A_DISPLAY_INDEX = "dI";

uStudio.CONST_A_PLIST = "plist";

uStudio.CONST_A_PARENT = "parent";
uStudio.CONST_A_SKEW_X = "kX";
uStudio.CONST_A_SKEW_Y = "kY";
uStudio.CONST_A_SCALE_X = "cX";
uStudio.CONST_A_SCALE_Y = "cY";
uStudio.CONST_A_Z = "z";
uStudio.CONST_A_EVENT = "evt";
uStudio.CONST_A_SOUND = "sd";
uStudio.CONST_A_SOUND_EFFECT = "sdE";
uStudio.CONST_A_TWEEN_EASING = "twE";
uStudio.CONST_A_EASING_PARAM = "twEP";
uStudio.CONST_A_TWEEN_ROTATE = "twR";
uStudio.CONST_A_IS_ARMATURE = "isArmature";
uStudio.CONST_A_DISPLAY_TYPE = "displayType";
uStudio.CONST_A_MOVEMENT = "mov";

uStudio.CONST_A_X = "x";
uStudio.CONST_A_Y = "y";

uStudio.CONST_A_COCOS2DX_X = "cocos2d_x";
uStudio.CONST_A_COCOS2DX_Y = "cocos2d_y";

uStudio.CONST_A_WIDTH = "width";
uStudio.CONST_A_HEIGHT = "height";
uStudio.CONST_A_PIVOT_X = "pX";
uStudio.CONST_A_PIVOT_Y = "pY";

uStudio.CONST_A_COCOS2D_PIVOT_X = "cocos2d_pX";
uStudio.CONST_A_COCOS2D_PIVOT_Y = "cocos2d_pY";

uStudio.CONST_A_BLEND_TYPE = "bd";
uStudio.CONST_A_BLEND_SRC = "bd_src";
uStudio.CONST_A_BLEND_DST = "bd_dst";

uStudio.CONST_A_ALPHA = "a";
uStudio.CONST_A_RED = "r";
uStudio.CONST_A_GREEN = "g";
uStudio.CONST_A_BLUE = "b";
uStudio.CONST_A_ALPHA_OFFSET = "aM";
uStudio.CONST_A_RED_OFFSET = "rM";
uStudio.CONST_A_GREEN_OFFSET = "gM";
uStudio.CONST_A_BLUE_OFFSET = "bM";
uStudio.CONST_A_COLOR_TRANSFORM = "colorTransform";
uStudio.CONST_A_TWEEN_FRAME = "tweenFrame";

uStudio.CONST_CONTOUR = "con";
uStudio.CONST_CONTOUR_VERTEX = "con_vt";

uStudio.CONST_FL_NAN = "NaN";

uStudio.CONST_FRAME_DATA = "frame_data";
uStudio.CONST_MOVEMENT_BONE_DATA = "mov_bone_data";
uStudio.CONST_MOVEMENT_DATA = "mov_data";
uStudio.CONST_ANIMATION_DATA = "animation_data";
uStudio.CONST_DISPLAY_DATA = "display_data";
uStudio.CONST_SKIN_DATA = "skin_data";
uStudio.CONST_BONE_DATA = "bone_data";
uStudio.CONST_ARMATURE_DATA = "armature_data";
uStudio.CONST_CONTOUR_DATA = "contour_data";
uStudio.CONST_TEXTURE_DATA = "texture_data";
uStudio.CONST_VERTEX_POINT = "vertex";
uStudio.CONST_COLOR_INFO = "color";

uStudio.CONST_CONFIG_FILE_PATH = "config_file_path";
uStudio.CONST_CONTENT_SCALE = "content_scale";

/**
 * @ignore
 * @constructor
 */
uStudio.DataInfo = function () {
    this.asyncStruct = null;
    this.configFileQueue = [];
    this.contentScale = 1;
    this.filename = "";
    this.baseFilePath = "";
    this.flashToolVersion = 0;
    this.cocoStudioVersion = 0
};

/**
 * uStudio.dataReaderHelper is a singleton object for reading CocoStudio data
 * @class * @name uStudio.dataReaderHelper
 */
uStudio.dataReaderHelper = /** @lends uStudio.dataReaderHelper# */{
    ConfigType: {
        DragonBone_XML: 0,
        CocoStudio_JSON: 1,
        CocoStudio_Binary: 2
    },

    _configFileList: [],
    _flashToolVersion: uStudio.CONST_VERSION_2_0,
//    _cocoStudioVersion: uStudio.CONST_VERSION_COMBINED,
    _positionReadScale: 1,
    _asyncRefCount: 0,
    _asyncRefTotalCount: 0,

    _dataQueue: null,

    //LoadData don't need

    setPositionReadScale: function (scale: any) {
        this._positionReadScale = scale;
    },

    getPositionReadScale: function () {
        return this._positionReadScale;
    },

    /**
     * Add armature data from file.
     * @param filePath - */
    addDataFromFile: function (filePath: any) {
        /*
         * Check if file is already added to ArmatureDataManager, if then return.
         */
        if (this._configFileList.indexOf(filePath) !== -1)
            return;
        this._configFileList.push(filePath);

        //! find the base file path
        var basefilePath = this._initBaseFilePath(filePath);

        // Read content from file
        // Here the reader into the next process

        var str = path.extname(filePath).toLowerCase();

        var dataInfo = new uStudio.DataInfo();
        dataInfo.filename = filePath;
        dataInfo.basefilePath = basefilePath;
        if (str === ".xml")
            uStudio.dataReaderHelper.addDataFromXML(filePath, dataInfo);
        else if (str === ".json" || str === ".exportjson")
            uStudio.dataReaderHelper.addDataFromJson(filePath, dataInfo);
        else if(str === ".csb")
            uStudio.dataReaderHelper.addDataFromBinaryCache(filePath, dataInfo);
    },

    /**
     * Adds data from file with Async.
     * @param imagePath - * @param plistPath - * @param filePath - * @param selector - * @param {Object} [target]
     */
    addDataFromFileAsync: function (imagePath: any, plistPath: any, filePath: any, selector: any, target: any) {
        /*
         * Check if file is already added to ArmatureDataManager, if then return.
         */
        if (this._configFileList.indexOf(filePath) !== -1) {
            if (target && selector) {
                if (this._asyncRefTotalCount === 0 && this._asyncRefCount === 0)
                    this._asyncCallBack(selector,target, 1);
                else
                    this._asyncCallBack(selector, target, (this._asyncRefTotalCount - this._asyncRefCount) / this._asyncRefTotalCount);
            }
            return;
        }
//        this._configFileList.push(filePath);

        //! find the base file path
//        var basefilePath = this._initBaseFilePath(filePath);

        this._asyncRefTotalCount++;
        this._asyncRefCount++;
        var self = this;
        var fun = function () {
            self.addDataFromFile(filePath);
            self._asyncRefCount--;
            self._asyncCallBack(selector,target, (self._asyncRefTotalCount - self._asyncRefCount) / self._asyncRefTotalCount);
        };
        director.getScheduler().schedule(fun, this, 0.1, false, 0, false, "armatrueDataHelper");
    },

    /**
     * Removes config file from config file list.
     * @param configFile - */
    removeConfigFile: function (configFile: any) {
//        arrayRemoveObject(this._configFileList, configFile);
        var locFileList = this._configFileList;
        var len = locFileList.length;
        var it = locFileList[len];
        for (var i = 0;i<len; i++){
            if (locFileList[i] === configFile)
                it = i;
        }

        if (it !== locFileList[len])
            arrayRemoveObject(locFileList, configFile);
    },

    /**
     * Translate XML export from Dragon Bone flash tool to data, and save them. When you add a new xml, the data already saved will be keeped.
     * @param skeleton - * @param dataInfo - */
    addDataFromCache: function (skeleton: any, dataInfo: any) {
        if (!skeleton) {
            log("XML error  or  XML is empty.");
            return;
        }
        dataInfo.flashToolVersion = parseFloat(skeleton.getAttribute(uStudio.CONST_VERSION));

        /*
         * Begin decode armature data from xml
         */
        var armaturesXML = skeleton.querySelectorAll(uStudio.CONST_SKELETON + " > " + uStudio.CONST_ARMATURES + " >  " + uStudio.CONST_ARMATURE + "");
        var armatureDataManager = uStudio.armatureDataManager, i: any;
        for (i = 0; i < armaturesXML.length; i++) {
            var armatureData = this.decodeArmature(armaturesXML[i], dataInfo);
            armatureDataManager.addArmatureData(armatureData.name, armatureData, dataInfo.filename);
        }

        /*
         * Begin decode animation data from xml
         */
        var animationsXML = skeleton.querySelectorAll(uStudio.CONST_SKELETON + " > " + uStudio.CONST_ANIMATIONS + " >  " + uStudio.CONST_ANIMATION + "");
        for (i = 0; i < animationsXML.length; i++) {
            var animationData = this.decodeAnimation(animationsXML[i], dataInfo);
            armatureDataManager.addAnimationData(animationData.name, animationData, dataInfo.filename);
        }

        var texturesXML = skeleton.querySelectorAll(uStudio.CONST_SKELETON + " > " + uStudio.CONST_TEXTURE_ATLAS + " >  " + uStudio.CONST_SUB_TEXTURE + "");
        for (i = 0; i < texturesXML.length; i++) {
            var textureData = this.decodeTexture(texturesXML[i], dataInfo);
            armatureDataManager.addTextureData(textureData.name, textureData, dataInfo.filename);
        }
    },

    /**
     * decode xml armature data.
     * @param armatureXML - * @param dataInfo - * @returns {uStudio.ArmatureData}
     */
    decodeArmature: function (armatureXML: any, dataInfo: any) {
        var armatureData = new uStudio.ArmatureData();
        armatureData.init();
        armatureData.name = armatureXML.getAttribute(uStudio.CONST_A_NAME);

        var bonesXML = armatureXML.querySelectorAll(uStudio.CONST_ARMATURE + " > " + uStudio.CONST_BONE);

        for (var i = 0; i < bonesXML.length; i++) {
            /*
             *  If this bone have parent, then get the parent bone xml
             */
            var boneXML = bonesXML[i];
            var parentName = boneXML.getAttribute(uStudio.CONST_A_PARENT);
            var parentXML = null;
            if (parentName) {
                //parentXML = armatureXML.querySelectorAll(uStudio.CONST_ARMATURE+" > "+uStudio.CONST_BONE);
                for (var j = 0; j < bonesXML.length; j++) {
                    parentXML = bonesXML[j];
                    if (parentName == bonesXML[j].getAttribute(uStudio.CONST_A_NAME)) {
                        //todo
                        break;
                    }
                }
            }
            var boneData = this.decodeBone(boneXML, parentXML, dataInfo);
            armatureData.addBoneData(boneData);
        }
        return armatureData;
    },

    /**
     * decode json armature data.
     * @param json - * @param dataInfo - * @returns {uStudio.ArmatureData}
     */
    decodeArmatureFromJSON: function (json: any, dataInfo: any) {
        var armatureData = new uStudio.ArmatureData();
        armatureData.init();

        var name = json[uStudio.CONST_A_NAME];
        if (name) {
            armatureData.name = name;
        }

        dataInfo.cocoStudioVersion = armatureData.dataVersion = json[uStudio.CONST_VERSION] || 0.1;

        var boneDataList = json[uStudio.CONST_BONE_DATA];
        for (var i = 0; i < boneDataList.length; i++) {
            var boneData = this.decodeBoneFromJson(boneDataList[i], dataInfo);
            armatureData.addBoneData(boneData);
        }
        return armatureData;
    },

    /**
     * decode xml bone data.
     * @param boneXML - * @param parentXML - * @param dataInfo - * @returns {uStudio.BoneData}
     */
    decodeBone: function (boneXML: any, parentXML: any, dataInfo: any) {
        var boneData = new uStudio.BoneData();
        boneData.init();

        boneData.name = boneXML.getAttribute(uStudio.CONST_A_NAME);
        boneData.parentName = boneXML.getAttribute(uStudio.CONST_A_PARENT) || "";

        boneData.zOrder = parseInt(boneXML.getAttribute(uStudio.CONST_A_Z)) || 0;

        var displaysXML = boneXML.querySelectorAll(uStudio.CONST_BONE + " > " + uStudio.CONST_DISPLAY);
        for (var i = 0; i < displaysXML.length; i++) {
            var displayXML = displaysXML[i];
            var displayData = this.decodeBoneDisplay(displayXML, dataInfo);
            boneData.addDisplayData(displayData);
        }
        return boneData;
    },

    /**
     * decode json bone data.
     * @param json - json bone data.
     * @param dataInfo - * @returns {uStudio.BoneData}
     */
    decodeBoneFromJson: function (json: any, dataInfo: any) {
        var boneData = new uStudio.BoneData();
        boneData.init();

        this.decodeNodeFromJson(boneData, json, dataInfo);

        boneData.name = json[uStudio.CONST_A_NAME] || "";

        boneData.parentName = json[uStudio.CONST_A_PARENT] || "";
        var displayDataList = json[uStudio.CONST_DISPLAY_DATA] || [];
        for (var i = 0; i < displayDataList.length; i++) {
            var locDisplayData = this.decodeBoneDisplayFromJson(displayDataList[i], dataInfo);
            boneData.addDisplayData(locDisplayData);
        }
        return boneData;
    },

    /**
     * decode xml display data of bone
     * @param displayXML - * @param dataInfo - * @returns {uStudio.DisplayData}
     */
    decodeBoneDisplay: function (displayXML: any, dataInfo: any) {
        var isArmature = parseFloat(displayXML.getAttribute(uStudio.CONST_A_IS_ARMATURE)) || 0;
        var displayData = null;

        if (isArmature === 1) {
            displayData = new uStudio.ArmatureDisplayData();
            displayData.displayType = uStudio.DISPLAY_TYPE_ARMATURE;
        } else {
            displayData = new uStudio.SpriteDisplayData();
            displayData.displayType = uStudio.DISPLAY_TYPE_SPRITE;
        }

        var displayName = displayXML.getAttribute(uStudio.CONST_A_NAME) || "";
        if (displayName) {
            displayData.displayName = displayName;
        }
        return displayData;
    },

    /**
     * Decodes json display data of bone.
     * @param json - * @param dataInfo - * @returns {uStudio.DisplayData}
     */
    decodeBoneDisplayFromJson: function (json: any, dataInfo: any) {
        var displayType = json[uStudio.CONST_A_DISPLAY_TYPE] || uStudio.DISPLAY_TYPE_SPRITE;
        var displayData = null;

        switch (displayType) {
            case uStudio.DISPLAY_TYPE_SPRITE:
                displayData = new uStudio.SpriteDisplayData();

                var name = json[uStudio.CONST_A_NAME];
                if(name != null){
                    displayData.displayName =  name;
                }

                var dicArray = json[uStudio.CONST_SKIN_DATA] || [];
                var dic = dicArray[0];
                if (dic) {
                    var skinData = displayData.skinData;
                    skinData.x = dic[uStudio.CONST_A_X] * this._positionReadScale;
                    skinData.y = dic[uStudio.CONST_A_Y] * this._positionReadScale;
                    skinData.scaleX = dic[uStudio.CONST_A_SCALE_X] == null ? 1 : dic[uStudio.CONST_A_SCALE_X];
                    skinData.scaleY = dic[uStudio.CONST_A_SCALE_Y] == null ? 1 : dic[uStudio.CONST_A_SCALE_Y];
                    skinData.skewX = dic[uStudio.CONST_A_SKEW_X] == null ? 1 : dic[uStudio.CONST_A_SKEW_X];
                    skinData.skewY = dic[uStudio.CONST_A_SKEW_Y] == null ? 1 : dic[uStudio.CONST_A_SKEW_Y];

                    skinData.x *= dataInfo.contentScale;
                    skinData.y *= dataInfo.contentScale;
                }
                break;
            case uStudio.DISPLAY_TYPE_ARMATURE:
                displayData = new uStudio.ArmatureDisplayData();
                var name = json[uStudio.CONST_A_NAME];
                if(name != null){
                    displayData.displayName = json[uStudio.CONST_A_NAME];
                }
                break;
            case uStudio.DISPLAY_TYPE_PARTICLE:
                displayData = new uStudio.ParticleDisplayData();
                var plist = json[uStudio.CONST_A_PLIST];
                if(plist != null){
                    if(dataInfo.asyncStruct){
                        displayData.displayName = dataInfo.asyncStruct.basefilePath + plist;
                    }else{
                        displayData.displayName = dataInfo.basefilePath + plist;
                    }
                }
                break;
            default:
                displayData = new uStudio.SpriteDisplayData();
                break;
        }
        displayData.displayType = displayType;
        return displayData;
    },

    /**
     * Decodes xml animation data.
     * @param animationXML - * @param dataInfo - * @returns {uStudio.AnimationData}
     */
    decodeAnimation: function (animationXML: any, dataInfo: any) {
        var aniData = new uStudio.AnimationData();
        var name = animationXML.getAttribute(uStudio.CONST_A_NAME);
        var armatureData = uStudio.armatureDataManager.getArmatureData(name);
        aniData.name = name;

        var movementsXML = animationXML.querySelectorAll(uStudio.CONST_ANIMATION + " > " + uStudio.CONST_MOVEMENT);
        var movementXML = null;

        for (var i = 0; i < movementsXML.length; i++) {
            movementXML = movementsXML[i];
            var movementData = this.decodeMovement(movementXML, armatureData, dataInfo);
            aniData.addMovement(movementData);
        }
        return aniData;
    },

    /**
     * Decodes animation json data.
     * @param json - * @param dataInfo - * @returns {uStudio.AnimationData}
     */
    decodeAnimationFromJson: function (json: any, dataInfo: any) {
        var aniData = new uStudio.AnimationData();
        var name = json[uStudio.CONST_A_NAME];
        if(name){
            aniData.name = json[uStudio.CONST_A_NAME];
        }

        var movementDataList = json[uStudio.CONST_MOVEMENT_DATA] || [];
        for (var i = 0; i < movementDataList.length; i++) {
            var locMovementData = this.decodeMovementFromJson(movementDataList[i], dataInfo);
            aniData.addMovement(locMovementData);
        }
        return aniData;
    },

    /**
     * Decodes xml movement data.
     * @param movementXML - * @param armatureData - * @param dataInfo - * @returns {uStudio.MovementData}
     */
    decodeMovement: function (movementXML: any, armatureData: any, dataInfo: any) {
        var movementData = new uStudio.MovementData();
        movementData.name = movementXML.getAttribute(uStudio.CONST_A_NAME);

        var duration: any, durationTo: any, durationTween: any, loop: any, tweenEasing = 0;

        duration = movementXML.getAttribute(uStudio.CONST_A_DURATION);
        movementData.duration = duration == null ? 0 : parseFloat(duration);

        durationTo = movementXML.getAttribute(uStudio.CONST_A_DURATION_TO);
        movementData.durationTo = durationTo == null ? 0 : parseFloat(durationTo);

        durationTween = movementXML.getAttribute(uStudio.CONST_A_DURATION_TWEEN);
        movementData.durationTween = durationTween == null ? 0 : parseFloat(durationTween);

        loop = movementXML.getAttribute(uStudio.CONST_A_LOOP);
        movementData.loop = loop ? Boolean(parseFloat(loop)) : true;

        var easing = movementXML.getAttribute(uStudio.CONST_A_TWEEN_EASING);
        if (easing) {
            if (easing != uStudio.CONST_FL_NAN) {
                tweenEasing = easing == null ? 0 : parseFloat(easing);
                movementData.tweenEasing = tweenEasing === 2 ? uStudio.TweenType.SINE_EASEINOUT : tweenEasing;
            } else
                movementData.tweenEasing = uStudio.TweenType.LINEAR;
        }

        var movBonesXml = movementXML.querySelectorAll(uStudio.CONST_MOVEMENT + " > " + uStudio.CONST_BONE);
        var movBoneXml = null;
        for (var i = 0; i < movBonesXml.length; i++) {
            movBoneXml = movBonesXml[i];
            var boneName = movBoneXml.getAttribute(uStudio.CONST_A_NAME);

            if (movementData.getMovementBoneData(boneName))
                continue;

            var boneData = armatureData.getBoneData(boneName);
            var parentName = boneData.parentName;

            var parentXML = null;
            if (parentName !== "") {
                for (var j = 0; j < movBonesXml.length; j++) {
                    parentXML = movBonesXml[j];
                    if (parentName === parentXML.getAttribute(uStudio.CONST_A_NAME))
                        break;
                }
            }
            var moveBoneData = this.decodeMovementBone(movBoneXml, parentXML, boneData, dataInfo);
            movementData.addMovementBoneData(moveBoneData);
        }
        return movementData;
    },

    /**
     * Decodes json movement data.
     * @param json - * @param dataInfo - * @returns {uStudio.MovementData}
     */
    decodeMovementFromJson: function (json: any, dataInfo: any) {
        var movementData = new uStudio.MovementData();

        movementData.loop = json[uStudio.CONST_A_LOOP] == null ? false : json[uStudio.CONST_A_LOOP];
        movementData.durationTween = json[uStudio.CONST_A_DURATION_TWEEN] || 0;
        movementData.durationTo = json[uStudio.CONST_A_DURATION_TO] || 0;
        movementData.duration = json[uStudio.CONST_A_DURATION] || 0;

        if(json[uStudio.CONST_A_DURATION] == null){
            movementData.scale = 1;
        }else{
            movementData.scale = json[uStudio.CONST_A_MOVEMENT_SCALE] == null ? 1 : json[uStudio.CONST_A_MOVEMENT_SCALE];
        }

        movementData.tweenEasing = json[uStudio.CONST_A_TWEEN_EASING] == null ? uStudio.TweenType.LINEAR : json[uStudio.CONST_A_TWEEN_EASING];
        var name = json[uStudio.CONST_A_NAME];
        if(name)
            movementData.name = name;

        var movementBoneList = json[uStudio.CONST_MOVEMENT_BONE_DATA] || [];
        for (var i = 0; i < movementBoneList.length; i++) {
            var locMovementBoneData = this.decodeMovementBoneFromJson(movementBoneList[i], dataInfo);
            movementData.addMovementBoneData(locMovementBoneData);
        }
        return movementData;
    },

    /**
     * Decodes xml data of bone's movement.
     * @param movBoneXml - * @param parentXml - * @param boneData - * @param dataInfo - * @returns {uStudio.MovementBoneData}
     */
    decodeMovementBone: function (movBoneXml: any, parentXml: any, boneData: any, dataInfo: any) {
        var movBoneData = new uStudio.MovementBoneData();
        movBoneData.init();

        var scale: any, delay: any;
        if (movBoneXml) {
            scale = parseFloat(movBoneXml.getAttribute(uStudio.CONST_A_MOVEMENT_SCALE)) || 0;
            movBoneData.scale = scale;

            delay = parseFloat(movBoneXml.getAttribute(uStudio.CONST_A_MOVEMENT_DELAY)) || 0;
            if (delay > 0)
                delay -= 1;
            movBoneData.delay = delay;
        }

        var length = 0, parentTotalDuration = 0,currentDuration = 0;
        var parentFrameXML = null,parentXMLList = [];

        /*
         *  get the parent frame xml list, we need get the origin data
         */
        if (parentXml != null) {
            var parentFramesXML = parentXml.querySelectorAll(uStudio.CONST_BONE + " > " + uStudio.CONST_FRAME);
            for (var i = 0; i < parentFramesXML.length; i++)
                parentXMLList.push(parentFramesXML[i]);
            length = parentXMLList.length;
        }

        movBoneData.name = movBoneXml.getAttribute(uStudio.CONST_A_NAME);

        var framesXML = movBoneXml.querySelectorAll(uStudio.CONST_BONE + " > " + uStudio.CONST_FRAME);

        var j = 0, totalDuration = 0;
        for (var ii = 0; ii < framesXML.length; ii++) {
            var frameXML = framesXML[ii];
            if (parentXml) {
                /*
                 *  in this loop we get the corresponding parent frame xml
                 */
                while (j < length && (parentFrameXML ? (totalDuration < parentTotalDuration || totalDuration >= parentTotalDuration + currentDuration) : true)) {
                    parentFrameXML = parentXMLList[j];
                    parentTotalDuration += currentDuration;
                    currentDuration = parseFloat(parentFrameXML.getAttribute(uStudio.CONST_A_DURATION));
                    j++;
                }
            }
            var boneFrameData = this.decodeFrame(frameXML, parentFrameXML, boneData, dataInfo);
            movBoneData.addFrameData(boneFrameData);
            boneFrameData.frameID = totalDuration;
            totalDuration += boneFrameData.duration;
            movBoneData.duration = totalDuration;
        }

        //Change rotation range from (-180 -- 180) to (-infinity -- infinity)
        var frames = movBoneData.frameList, pi = Math.PI;
        for (var i = frames.length - 1; i >= 0; i--) {
            if (i > 0) {
                var difSkewX = frames[i].skewX - frames[i - 1].skewX;
                var difSkewY = frames[i].skewY - frames[i - 1].skewY;

                if (difSkewX < -pi || difSkewX > pi) {
                    frames[i - 1].skewX = difSkewX < 0 ? frames[i - 1].skewX - 2 * pi : frames[i - 1].skewX + 2 * pi;
                }

                if (difSkewY < -pi || difSkewY > pi) {
                    frames[i - 1].skewY = difSkewY < 0 ? frames[i - 1].skewY - 2 * pi : frames[i - 1].skewY + 2 * pi;
                }
            }
        }

        var frameData = new uStudio.FrameData();
        frameData.copy(movBoneData.frameList[movBoneData.frameList.length - 1]);
        frameData.frameID = movBoneData.duration;
        movBoneData.addFrameData(frameData);
        return movBoneData;
    },

    /**
     * Decodes json data of bone's movement.
     * @param json - * @param dataInfo - * @returns {uStudio.MovementBoneData}
     */
    decodeMovementBoneFromJson: function (json: any, dataInfo: any) {
        var movementBoneData = new uStudio.MovementBoneData();
        movementBoneData.init();
        movementBoneData.delay = json[uStudio.CONST_A_MOVEMENT_DELAY] || 0;

        var name = json[uStudio.CONST_A_NAME];
        if(name)
            movementBoneData.name = name;

        var framesData = json[uStudio.CONST_FRAME_DATA] || [];
        var length = framesData.length;
        for (var i = 0; i < length; i++) {
            var dic = json[uStudio.CONST_FRAME_DATA][i];
            var frameData = this.decodeFrameFromJson(dic, dataInfo);
            movementBoneData.addFrameData(frameData);

            if (dataInfo.cocoStudioVersion < uStudio.CONST_VERSION_COMBINED){
                frameData.frameID = movementBoneData.duration;
                movementBoneData.duration += frameData.duration;
            }
        }

        if (dataInfo.cocoStudioVersion < uStudio.VERSION_CHANGE_ROTATION_RANGE) {
            //! Change rotation range from (-180 -- 180) to (-infinity -- infinity)
            var frames = movementBoneData.frameList;
            var pi = Math.PI;
            for (var i = frames.length - 1; i >= 0; i--) {
                if (i > 0) {
                    var difSkewX = frames[i].skewX - frames[i - 1].skewX;
                    var difSkewY = frames[i].skewY - frames[i - 1].skewY;

                    if (difSkewX < -pi || difSkewX > pi) {
                        frames[i - 1].skewX = difSkewX < 0 ? frames[i - 1].skewX - 2 * pi : frames[i - 1].skewX + 2 * pi;
                    }

                    if (difSkewY < -pi || difSkewY > pi) {
                        frames[i - 1].skewY = difSkewY < 0 ? frames[i - 1].skewY - 2 * pi : frames[i - 1].skewY + 2 * pi;
                    }
                }
            }
        }

        if (dataInfo.cocoStudioVersion < uStudio.CONST_VERSION_COMBINED) {
            if (movementBoneData.frameList.length > 0) {
                var frameData = new uStudio.FrameData();
                frameData.copy(movementBoneData.frameList[movementBoneData.frameList.length - 1]);
                movementBoneData.addFrameData(frameData);
                frameData.frameID = movementBoneData.duration;
            }
        }
        return movementBoneData;
    },

    /**
     * Decodes xml data of frame.
     * @param frameXML - * @param parentFrameXml - * @param boneData - * @param dataInfo - * @returns {uStudio.FrameData}
     */
    decodeFrame: function (frameXML: any, parentFrameXml: any, boneData: any, dataInfo: any) {
        var x = 0, y = 0, scale_x = 0, scale_y = 0, skew_x = 0, skew_y = 0, tweenRotate = 0;
        var duration = 0, displayIndex = 0, zOrder = 0, tweenEasing = 0, blendType = 0;

        var frameData = new uStudio.FrameData();
        frameData.strMovement = frameXML.getAttribute(uStudio.CONST_A_MOVEMENT) || "";
        frameData.movement = frameData.strMovement;
        frameData.strEvent = frameXML.getAttribute(uStudio.CONST_A_EVENT) || "";
        frameData.event = frameData.strEvent;
        frameData.strSound = frameXML.getAttribute(uStudio.CONST_A_SOUND) || "";
        frameData.sound = frameData.strSound;
        frameData.strSoundEffect = frameXML.getAttribute(uStudio.CONST_A_SOUND_EFFECT) || "";
        frameData.soundEffect = frameData.strSoundEffect;

        var isTween = frameXML.getAttribute(uStudio.CONST_A_TWEEN_FRAME);
        frameData.isTween = !(isTween !== undefined && (isTween === "false" || isTween === "0"));

        if (dataInfo.flashToolVersion >= uStudio.CONST_VERSION_2_0) {
            x = frameXML.getAttribute(uStudio.CONST_A_COCOS2DX_X);
            if(x){
                frameData.x = parseFloat(x as any);
                frameData.x *= this._positionReadScale;
            }
            y = frameXML.getAttribute(uStudio.CONST_A_COCOS2DX_Y);
            if(y){
                frameData.y = -parseFloat(y as any);
                frameData.y *= this._positionReadScale;
            }
        } else {
            x = frameXML.getAttribute(uStudio.CONST_A_X);
            if(x) {
                frameData.x = parseFloat(x as any);
                frameData.x *= this._positionReadScale;
            }
            y = frameXML.getAttribute(uStudio.CONST_A_Y);
            if(y) {
                frameData.y = -parseFloat(y as any);
                frameData.y *= this._positionReadScale;
            }
        }

        scale_x = frameXML.getAttribute(uStudio.CONST_A_SCALE_X);
        if( scale_x != null )
            frameData.scaleX = parseFloat(scale_x as any);
        scale_y = frameXML.getAttribute(uStudio.CONST_A_SCALE_Y);
        if( scale_y != null )
            frameData.scaleY = parseFloat(scale_y as any);
        skew_x = frameXML.getAttribute(uStudio.CONST_A_SKEW_X);
        if( skew_x != null )
            frameData.skewX = degreesToRadians(parseFloat(skew_x as any));
        skew_y = frameXML.getAttribute(uStudio.CONST_A_SKEW_Y);
        if( skew_y != null )
            frameData.skewY = degreesToRadians(-parseFloat(skew_y as any));

        duration = frameXML.getAttribute(uStudio.CONST_A_DURATION);
        if( duration != null )
            frameData.duration = parseFloat(duration as any);
        displayIndex = frameXML.getAttribute(uStudio.CONST_A_DISPLAY_INDEX);
        if( displayIndex != null )
            frameData.displayIndex = parseFloat(displayIndex as any);
        zOrder = frameXML.getAttribute(uStudio.CONST_A_Z);
        if( zOrder != null )
            frameData.zOrder = parseInt(zOrder as any);
        tweenRotate = frameXML.getAttribute(uStudio.CONST_A_TWEEN_ROTATE);
        if( tweenRotate != null )
            frameData.tweenRotate = parseFloat(tweenRotate as any);

        blendType = frameXML.getAttribute(uStudio.CONST_A_BLEND_TYPE);
        if ( blendType != null ) {
            var blendFunc = frameData.blendFunc;
            switch (blendType) {
                case uStudio.BLEND_TYPE_NORMAL:
                    blendFunc.src = BLEND_SRC;
                    blendFunc.dst = BLEND_DST;
                    break;
                case uStudio.BLEND_TYPE_ADD:
                    blendFunc.src = SRC_ALPHA;
                    blendFunc.dst = ONE;
                    break;
                case uStudio.BLEND_TYPE_MULTIPLY:
                    blendFunc.src = DST_COLOR;
                    blendFunc.dst = ONE_MINUS_SRC_ALPHA;
                    break;
                case uStudio.BLEND_TYPE_SCREEN:
                    blendFunc.src = ONE;
                    blendFunc.dst = ONE_MINUS_DST_COLOR;
                    break;
                default:
                    frameData.blendFunc.src = BLEND_SRC;
                    frameData.blendFunc.dst = BLEND_DST;
                    break;
            }
        }

        var colorTransformXML = frameXML.querySelectorAll(uStudio.CONST_FRAME + " > " + uStudio.CONST_A_COLOR_TRANSFORM);
        if (colorTransformXML && colorTransformXML.length > 0) {
            colorTransformXML = colorTransformXML[0];
            var alpha: any, red: any, green: any, blue: any;
            var alphaOffset: any, redOffset: any, greenOffset: any, blueOffset: any;

            alpha = parseFloat(colorTransformXML.getAttribute(uStudio.CONST_A_ALPHA)) || 0;
            red = parseFloat(colorTransformXML.getAttribute(uStudio.CONST_A_RED)) || 0;
            green = parseFloat(colorTransformXML.getAttribute(uStudio.CONST_A_GREEN)) || 0;
            blue = parseFloat(colorTransformXML.getAttribute(uStudio.CONST_A_BLUE)) || 0;

            alphaOffset = parseFloat(colorTransformXML.getAttribute(uStudio.CONST_A_ALPHA_OFFSET)) || 0;
            redOffset = parseFloat(colorTransformXML.getAttribute(uStudio.CONST_A_RED_OFFSET)) || 0;
            greenOffset = parseFloat(colorTransformXML.getAttribute(uStudio.CONST_A_GREEN_OFFSET)) || 0;
            blueOffset = parseFloat(colorTransformXML.getAttribute(uStudio.CONST_A_BLUE_OFFSET)) || 0;

            frameData.a = 2.55 * alphaOffset + alpha;
            frameData.r = 2.55 * redOffset + red;
            frameData.g = 2.55 * greenOffset + green;
            frameData.b = 2.55 * blueOffset + blue;

            frameData.isUseColorInfo = true;
        }

        var _easing = frameXML.getAttribute(uStudio.CONST_A_TWEEN_EASING);
        if(_easing != null) {
            if(_easing != uStudio.CONST_FL_NAN){
                tweenEasing = frameXML.getAttribute(uStudio.CONST_A_TWEEN_EASING);
                if( tweenEasing )
                    frameData.tweenEasing = (tweenEasing === 2) ? uStudio.TweenType.SINE_EASEINOUT : tweenEasing;
            } else
                frameData.tweenEasing = uStudio.TweenType.LINEAR;
        }

        if (parentFrameXml) {
            //*  recalculate frame data from parent frame data, use for translate matrix
            var helpNode = new uStudio.BaseData();
            if (dataInfo.flashToolVersion >= uStudio.CONST_VERSION_2_0) {
                helpNode.x = parseFloat(parentFrameXml.getAttribute(uStudio.CONST_A_COCOS2DX_X));
                helpNode.y = parseFloat(parentFrameXml.getAttribute(uStudio.CONST_A_COCOS2DX_Y));
            } else {
                helpNode.x = parseFloat(parentFrameXml.getAttribute(uStudio.CONST_A_X));
                helpNode.y = parseFloat(parentFrameXml.getAttribute(uStudio.CONST_A_Y));
            }
            helpNode.skewX = parseFloat(parentFrameXml.getAttribute(uStudio.CONST_A_SKEW_X));
            helpNode.skewY = parseFloat(parentFrameXml.getAttribute(uStudio.CONST_A_SKEW_Y));

            helpNode.y = -helpNode.y;
            helpNode.skewX = degreesToRadians(helpNode.skewX);
            helpNode.skewY = degreesToRadians(-helpNode.skewY);
            uStudio.TransformHelp.transformFromParent(frameData, helpNode);
        }
        return frameData;
    },

    /**
     * Decodes json data of frame.
     * @param json - * @param dataInfo - * @returns {uStudio.FrameData}
     */
    decodeFrameFromJson: function (json: any, dataInfo: any) {
        var frameData = new uStudio.FrameData();

        this.decodeNodeFromJson(frameData, json, dataInfo);

        frameData.tweenEasing = json[uStudio.CONST_A_TWEEN_EASING] || uStudio.TweenType.LINEAR;
        frameData.displayIndex = json[uStudio.CONST_A_DISPLAY_INDEX];
        var bd_src = json[uStudio.CONST_A_BLEND_SRC] == null ? BLEND_SRC : json[uStudio.CONST_A_BLEND_SRC];
        var bd_dst = json[uStudio.CONST_A_BLEND_DST] == null ? BLEND_DST : json[uStudio.CONST_A_BLEND_DST];
        frameData.blendFunc.src = bd_src;
        frameData.blendFunc.dst = bd_dst;
        frameData.isTween = json[uStudio.CONST_A_TWEEN_FRAME] == null ? true : json[uStudio.CONST_A_TWEEN_FRAME];

        var event = json[uStudio.CONST_A_EVENT];
        if(event != null){
            frameData.strEvent = event;
            frameData.event = event;
        }

        if (dataInfo.cocoStudioVersion < uStudio.CONST_VERSION_COMBINED)
            frameData.duration = json[uStudio.CONST_A_DURATION] == null ? 1 : json[uStudio.CONST_A_DURATION];
        else
            frameData.frameID = json[uStudio.CONST_A_FRAME_INDEX];

        var twEPs = json[uStudio.CONST_A_EASING_PARAM] || [];
        for (var i = 0; i < twEPs.length; i++) {
            frameData.easingParams[i] = twEPs[i];
        }

        return frameData;
    },

    /**
     * Decodes xml data of texture
     * @param textureXML - * @param dataInfo - * @returns {uStudio.TextureData}
     */
    decodeTexture: function (textureXML: any, dataInfo: any) {
        var textureData = new uStudio.TextureData();
        textureData.init();

        if (textureXML.getAttribute(uStudio.CONST_A_NAME)) {
            textureData.name = textureXML.getAttribute(uStudio.CONST_A_NAME);
        }

        var px: any, py: any;

        if (dataInfo.flashToolVersion >= uStudio.CONST_VERSION_2_0) {
            px = parseFloat(textureXML.getAttribute(uStudio.CONST_A_COCOS2D_PIVOT_X)) || 0;
            py = parseFloat(textureXML.getAttribute(uStudio.CONST_A_COCOS2D_PIVOT_Y)) || 0;
        } else {
            px = parseFloat(textureXML.getAttribute(uStudio.CONST_A_PIVOT_X)) || 0;
            py = parseFloat(textureXML.getAttribute(uStudio.CONST_A_PIVOT_Y)) || 0;
        }

        var width = parseFloat(textureXML.getAttribute(uStudio.CONST_A_WIDTH)) || 0;
        var height = parseFloat(textureXML.getAttribute(uStudio.CONST_A_HEIGHT)) || 0;

        var anchorPointX = px / width;
        var anchorPointY = (height - py) / height;

        textureData.pivotX = anchorPointX;
        textureData.pivotY = anchorPointY;

        var contoursXML = textureXML.querySelectorAll(uStudio.CONST_SUB_TEXTURE + " > " + uStudio.CONST_CONTOUR);
        for (var i = 0; i < contoursXML.length; i++) {
            textureData.addContourData(this.decodeContour(contoursXML[i], dataInfo));
        }
        return textureData;
    },

    /**
     * Decodes json data of Texture.
     * @param json
     * @returns {uStudio.TextureData}
     */
    decodeTextureFromJson: function (json: any) {
        var textureData = new uStudio.TextureData();
        textureData.init();

        var name = json[uStudio.CONST_A_NAME];
        if(name != null)
            textureData.name = name;

        textureData.width = json[uStudio.CONST_A_WIDTH] || 0;
        textureData.height = json[uStudio.CONST_A_HEIGHT] || 0;
        textureData.pivotX = json[uStudio.CONST_A_PIVOT_X] || 0;
        textureData.pivotY = json[uStudio.CONST_A_PIVOT_Y] || 0;

        var contourDataList = json[uStudio.CONST_CONTOUR_DATA] || [];
        for (var i = 0; i < contourDataList.length; i++) {
            textureData.contourDataList.push(this.decodeContourFromJson(contourDataList[i]));
        }
        return textureData;
    },

    /**
     * Decodes xml data of contour.
     * @param contourXML - * @param dataInfo - * @returns {uStudio.ContourData}
     */
    decodeContour: function (contourXML: any, dataInfo: any) {
        var contourData = new uStudio.ContourData();
        contourData.init();

        var vertexDatasXML = contourXML.querySelectorAll(uStudio.CONST_CONTOUR + " > " + uStudio.CONST_CONTOUR_VERTEX);
        var vertexDataXML: any;
        for (var i = 0; i < vertexDatasXML.length; i++) {
            vertexDataXML = vertexDatasXML[i];
            var vertex = p(0, 0);
            vertex.x = parseFloat(vertexDataXML.getAttribute(uStudio.CONST_A_X)) || 0;
            vertex.y = parseFloat(vertexDataXML.getAttribute(uStudio.CONST_A_Y)) || 0;

            vertex.y = - vertex.y;
            contourData.vertexList.push(vertex);
        }
        return contourData;
    },

    /**
     * Decodes json data of contour.
     * @param json - * @returns {uStudio.ContourData}
     */
    decodeContourFromJson: function (json: any) {
        var contourData = new uStudio.ContourData();
        contourData.init();

        var vertexPointList = json[uStudio.CONST_VERTEX_POINT] || [];
        var len = vertexPointList.length;
        for (var i = 0; i < len; i++) {
            var dic = vertexPointList[i];
            var vertex = p(0, 0);
            vertex.x = dic[uStudio.CONST_A_X] || 0;
            vertex.y = dic[uStudio.CONST_A_Y] || 0;
            contourData.vertexList.push(vertex);
        }
        return contourData;
    },

    /**
     * Adds json armature data to armature data manager.
     * @param dic - json armature data
     * @param dataInfo - */
    addDataFromJsonCache: function (dic: any, dataInfo: any) {
        dataInfo.contentScale = dic[uStudio.CONST_CONTENT_SCALE] == null ? 1 : dic[uStudio.CONST_CONTENT_SCALE];

        // Decode armatures
        var armatureDataArr = dic[uStudio.CONST_ARMATURE_DATA] || [], i: any;
        var armatureData: any;
        for (i = 0; i < armatureDataArr.length; i++) {
            armatureData = this.decodeArmatureFromJSON(armatureDataArr[i], dataInfo);
            uStudio.armatureDataManager.addArmatureData(armatureData.name, armatureData, dataInfo.filename);
        }

        // Decode animations
        var animationDataArr = dic[uStudio.CONST_ANIMATION_DATA] || [];
        var animationData: any;
        for (i = 0; i < animationDataArr.length; i++) {
            animationData = this.decodeAnimationFromJson(animationDataArr[i], dataInfo);
            uStudio.armatureDataManager.addAnimationData(animationData.name, animationData, dataInfo.filename);
        }

        // Decode textures
        var textureDataArr = dic[uStudio.CONST_TEXTURE_DATA] || [];
        var textureData: any;
        for (i = 0; i < textureDataArr.length; i++) {
            textureData = this.decodeTextureFromJson(textureDataArr[i], dataInfo);
            uStudio.armatureDataManager.addTextureData(textureData.name, textureData, dataInfo.filename);
        }

        // Auto load sprite file
        var autoLoad = dataInfo.asyncStruct == null ? uStudio.armatureDataManager.isAutoLoadSpriteFile() : dataInfo.asyncStruct.autoLoadSpriteFile;
//        if (isLoadSpriteFrame) {
        if (autoLoad) {
            var configFiles = dic[uStudio.CONST_CONFIG_FILE_PATH] || [];
            var locFilePath: any, locPos: any, locPlistPath: any, locImagePath: any;
            for (i = 0; i < configFiles.length; i++) {
                locFilePath = configFiles[i];
                locPos = locFilePath.lastIndexOf(".");
                locFilePath = locFilePath.substring(0, locPos);
                locPlistPath = dataInfo.basefilePath + locFilePath + ".plist";
                locImagePath = dataInfo.basefilePath + locFilePath + ".png";
                uStudio.armatureDataManager.addSpriteFrameFromFile(locPlistPath, locImagePath, dataInfo.filename);
            }
        }

        armatureData = null;
        animationData = null;
    },

    /**
     * Decodes json data of node.
     * @param node
     * @param json
     * @param dataInfo
     */
    decodeNodeFromJson: function (node: any, json: any, dataInfo: any) {
        node.x = json[uStudio.CONST_A_X] * this._positionReadScale;
        node.y = json[uStudio.CONST_A_Y] * this._positionReadScale;

        node.x *= dataInfo.contentScale;
        node.y *= dataInfo.contentScale;

        node.zOrder = json[uStudio.CONST_A_Z];

        node.skewX = json[uStudio.CONST_A_SKEW_X] || 0;
        node.skewY = json[uStudio.CONST_A_SKEW_Y] || 0;
        node.scaleX = json[uStudio.CONST_A_SCALE_X] == null ? 1 : json[uStudio.CONST_A_SCALE_X];
        node.scaleY = json[uStudio.CONST_A_SCALE_Y] == null ? 1 : json[uStudio.CONST_A_SCALE_Y];

        var colorDic: any;
        if (dataInfo.cocoStudioVersion < uStudio.VERSION_COLOR_READING) {
            colorDic = json[0];
            if (colorDic){
                node.a = colorDic[uStudio.CONST_A_ALPHA] == null ? 255 : colorDic[uStudio.CONST_A_ALPHA];
                node.r = colorDic[uStudio.CONST_A_RED] == null ? 255 : colorDic[uStudio.CONST_A_RED];
                node.g = colorDic[uStudio.CONST_A_GREEN] == null ? 255 : colorDic[uStudio.CONST_A_GREEN];
                node.b = colorDic[uStudio.CONST_A_BLUE] == null ? 255 : colorDic[uStudio.CONST_A_BLUE];
                node.isUseColorInfo = true;
            }
        } else {
            colorDic = json[uStudio.CONST_COLOR_INFO] || null;
            if (colorDic){
                node.a = colorDic[uStudio.CONST_A_ALPHA] == null ? 255 : colorDic[uStudio.CONST_A_ALPHA];
                node.r = colorDic[uStudio.CONST_A_RED] == null ? 255 : colorDic[uStudio.CONST_A_RED];
                node.g = colorDic[uStudio.CONST_A_GREEN] == null ? 255 : colorDic[uStudio.CONST_A_GREEN];
                node.b = colorDic[uStudio.CONST_A_BLUE] == null ? 255 : colorDic[uStudio.CONST_A_BLUE];
                node.isUseColorInfo = true;
            }
        }
    },

    clear: function () {
        this._configFileList = [];
        this._asyncRefCount = 0;
        this._asyncRefTotalCount = 0;
    },

    _asyncCallBack: function (selector: any, target: any, percent: any) {
        if(selector && isFunction(selector))
            (selector as any).call(target, percent);
        if(target && selector && typeof selector === 'string')
            target[selector](percent);
    },
    /**
     * find the base file path
     * @param filePath
     * @returns {String}
     * @private
     */
    _initBaseFilePath: function (filePath: any) {
        var path = filePath;
        var pos = path.lastIndexOf("/");
        if (pos > -1)
            path = path.substr(0, pos + 1);
        else
            path = "";
        return path;
    },

    /**
     * Adds xml armature data to armature data manager.
     * @param xml - * @param dataInfo - */
    addDataFromXML: function (xml: any, dataInfo: any) {
        /*
         *  Need to get the full path of the xml file, or the Tiny XML can't find the xml at IOS
         */
        var xmlStr = loader.getRes(xml);
        if (!xmlStr) throw new Error("Please load the resource first : " + xml);
        var skeletonXML = saxParser.parse(xmlStr);
        var skeleton = skeletonXML.documentElement;
        if (skeleton)
            this.addDataFromCache(skeleton, dataInfo);
    },

    /**
     * Adds json armature data to armature data manager.
     * @param filePath - * @param dataInfo - */
    addDataFromJson: function (filePath: any, dataInfo: any) {
        var fileContent = loader.getRes(filePath);
        this.addDataFromJsonCache(fileContent, dataInfo);
    }
};