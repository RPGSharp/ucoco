import { spriteFrameCache } from '../../../../core/sprites/uSpriteFrameCache.js'
import { uStudio } from '../../CocoStudio.js'
/**
 * RelativeData uses to save plist files, armature files, animations and textures for armature data manager.
 * @constructor
 */
uStudio.RelativeData = function () {
    this.plistFiles = [];
    this.armatures = [];
    this.animations = [];
    this.textures = [];
};

/**
 * uStudio.armatureDataManager is a singleton object which format and manage armature configuration and armature animation
 * @class * @name uStudio.armatureDataManager
 */
uStudio.armatureDataManager = /** @lends uStudio.armatureDataManager# */ {
    _animationDatas: {},
    _armatureDatas: {},
    _textureDatas: {},
    _autoLoadSpriteFile: false,
    _relativeDatas: {},

    s_sharedArmatureDataManager: null,

    /**
     * Removes armature cache data by configFilePath
     * @param configFilePath - */
    removeArmatureFileInfo: function (configFilePath: any) {
        var data = this.getRelativeData(configFilePath);
        if (data) {
            var i: any, obj: any;
            for (i = 0; i < data.armatures.length; i++) {
                obj = data.armatures[i];
                this.removeArmatureData(obj);
            }
            for (i = 0; i < data.animations.length; i++) {
                obj = data.animations[i];
                this.removeAnimationData(obj);
            }
            for (i = 0; i < data.textures.length; i++) {
                obj = data.textures[i];
                this.removeTextureData(obj);
            }
            for (i = 0; i < data.plistFiles.length; i++) {
                obj = data.plistFiles[i];
                spriteFrameCache.removeSpriteFramesFromFile(obj);
            }
            delete this._relativeDatas[configFilePath];
            uStudio.dataReaderHelper.removeConfigFile(configFilePath);
        }
    },

    /**
     * Adds armature data
     * @param id - The id of the armature data
     * @param armatureData - */
    addArmatureData: function (id: any, armatureData: any, configFilePath: any) {
        var data = this.getRelativeData(configFilePath);
        if (data) {
            data.armatures.push(id);
        }
        this._armatureDatas[id] = armatureData;
    },

    /**
     * Gets armatureData by id
     * @param id - * @returns {uStudio.ArmatureData}
     */
    getArmatureData: function (id: any) {
        var armatureData = null;
        if (this._armatureDatas) {
            armatureData = this._armatureDatas[id];
        }
        return armatureData;
    },

    /**
     * Removes armature data from armature data manager.
     * @param id - */
    removeArmatureData: function (id: any) {
        if (this._armatureDatas[id])
            delete this._armatureDatas[id];
    },

    /**
     * Adds animation data to armature data manager.
     * @param id - * @param animationData - */
    addAnimationData: function (id: any, animationData: any, configFilePath: any) {
        var data = this.getRelativeData(configFilePath);
        if (data)
            data.animations.push(id);
        this._animationDatas[id] = animationData;
    },

    /**
     * Gets animationData by id
     * @param id - * @returns {uStudio.AnimationData}
     */
    getAnimationData: function (id: any) {
        var animationData = null;
        if (this._animationDatas[id]) {
            animationData = this._animationDatas[id];
        }
        return animationData;
    },

    /**
     * Removes animation data
     * @param id - */
    removeAnimationData: function (id: any) {
        if (this._animationDatas[id])
            delete this._animationDatas[id];
    },

    /**
     * Adds texture data to Armature data manager.
     * @param id - * @param textureData - */
    addTextureData: function (id: any, textureData: any, configFilePath: any) {
        var data = this.getRelativeData(configFilePath);
        if (data) {
            data.textures.push(id);
        }
        this._textureDatas[id] = textureData;
    },

    /**
     * Gets textureData by id
     * @param id - * @returns {uStudio.TextureData}
     */
    getTextureData: function (id: any) {
        var textureData = null;
        if (this._textureDatas) {
            textureData = this._textureDatas[id];
        }
        return textureData;
    },

    /**
     * Removes texture data by id
     * @param id - */
    removeTextureData: function (id: any) {
        if (this._textureDatas[id])
            delete this._textureDatas[id];
    },

    /**
     * Adds ArmatureFileInfo, it is managed by CCArmatureDataManager.
     * @param imagePath - * @param plistPath - * @param configFilePath - * @example
     * //example1
     * uStudio.armatureDataManager.addArmatureFileInfo("res/test.json");
     * //example2
     * uStudio.armatureDataManager.addArmatureFileInfo("res/test.png","res/test.plist","res/test.json");
     */
    addArmatureFileInfo: function ( /*imagePath, plistPath, configFilePath*/ ) {
        var imagePath: any, plistPath: any, configFilePath: any;
        switch (arguments.length) {
            case 1:
                configFilePath = arguments[0];

                this.addRelativeData(configFilePath);

                this._autoLoadSpriteFile = true;
                uStudio.dataReaderHelper.addDataFromFile(configFilePath);
                break;
            case 3:
                imagePath = arguments[0];
                plistPath = arguments[1];
                configFilePath = arguments[2];

                this.addRelativeData(configFilePath);

                this._autoLoadSpriteFile = false;
                uStudio.dataReaderHelper.addDataFromFile(configFilePath);
                this.addSpriteFrameFromFile(plistPath, imagePath);
        }
    },

    /**
     * Adds ArmatureFileInfo, it is managed by CCArmatureDataManager.
     * @param imagePath - * @param plistPath - * @param configFilePath - * @param selector - * @param target - */
    addArmatureFileInfoAsync: function ( /*imagePath, plistPath, configFilePath, selector, target*/ ) {
        var imagePath: any, plistPath: any, configFilePath: any, target: any, selector: any;
        switch (arguments.length) {
            case 3:
                configFilePath = arguments[0];
                target = arguments[2];
                selector = arguments[1];
                this.addRelativeData(configFilePath);
                this._autoLoadSpriteFile = true;
                uStudio.dataReaderHelper.addDataFromFileAsync("", "", configFilePath, selector, target);
                break;
            case 5:
                imagePath = arguments[0];
                plistPath = arguments[1];
                configFilePath = arguments[2];
                target = arguments[4];
                selector = arguments[3];
                this.addRelativeData(configFilePath);

                this._autoLoadSpriteFile = false;
                uStudio.dataReaderHelper.addDataFromFileAsync(imagePath, plistPath, configFilePath, selector, target);
                this.addSpriteFrameFromFile(plistPath, imagePath);
        }
    },

    /**
     * Add sprite frame to CCSpriteFrameCache, it will save display name and it's relative image name
     * @param plistPath - * @param imagePath - * @param configFilePath - */
    addSpriteFrameFromFile: function (plistPath: any, imagePath: any, configFilePath: any) {
        var data = this.getRelativeData(configFilePath);
        if (data)
            data.plistFiles.push(plistPath);
        uStudio.spriteFrameCacheHelper.addSpriteFrameFromFile(plistPath, imagePath);
    },

    /**
     * Returns whether or not need auto load sprite file
     * @returns {boolean}
     */
    isAutoLoadSpriteFile: function () {
        return this._autoLoadSpriteFile;
    },

    /**
     * Returns armature Data of Armature data manager.
     * @returns {Object}
     */
    getArmatureDatas: function () {
        return this._armatureDatas;
    },

    /**
     * Returns animation data of Armature data manager.
     * @returns {Object}
     */
    getAnimationDatas: function () {
        return this._animationDatas;
    },

    /**
     * Returns texture data of Armature data manager.
     * @returns {Object}
     */
    getTextureDatas: function () {
        return this._textureDatas;
    },

    /**
     * Adds RelativeData of Armature data manager.
     * @param configFilePath - */
    addRelativeData: function (configFilePath: any) {
        if (!this._relativeDatas[configFilePath])
            this._relativeDatas[configFilePath] = new uStudio.RelativeData();
    },

    /**
     * Gets RelativeData of Armature data manager.
     * @param configFilePath - * @returns {uStudio.RelativeData}
     */
    getRelativeData: function (configFilePath: any) {
        return this._relativeDatas[configFilePath];
    },

    /**
     * Clear data
     */
    clear: function () {
        for (var key in this._relativeDatas) {
            this.removeArmatureFileInfo(key);
        }
        this._animationDatas = {};
        this._armatureDatas = {};
        this._textureDatas = {};
        this._relativeDatas = {};
        uStudio.spriteFrameCacheHelper.clear();
        uStudio.dataReaderHelper.clear();
    }
};
