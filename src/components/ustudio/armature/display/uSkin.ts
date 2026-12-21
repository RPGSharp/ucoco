import { Sprite } from '../../../../core/sprites/uSprite.js'
import { affineTransformIdentity } from '../../../../core/cocoa/uAffineTransform.js'
import { spriteFrameCache } from '../../../../core/sprites/uSpriteFrameCache.js'
import { log } from '../../../uDebugger.js'
import { radiansToDegrees } from '../../../../core/platform/uMacro.js'
import { _renderType } from '../../../uBoot.js'
import { game } from '../../../uBoot.js'
import { defineGetterSetter } from '../../../../core/platform/uClass.js'
import { uStudio } from '../../CocoStudio.js'
/**
 * uStudio.Bone uses uStudio.Skin to displays on screen.
 * @class * @extends uStudio.Sprite
 *
 * @param {String} [fileName]
 * @param {Rect} [rect]
 *
 * @property skinData - - The data of the skin
 * @property bone - - The bone of the skin
 * @property displayName - - <@readonly> The displayed name of skin
 *
 */
uStudio.Skin = uStudio.Sprite.extend(/** @lends uStudio.Skin# */{
    _skinData: null,
    bone: null,
    _skinTransform: null,
    _displayName: "",
    _armature: null,
    _className: "Skin",

    ctor: function (fileName: any, rect: any) {
        Sprite.prototype.ctor.call(this);
        this._skinData = null;
        this.bone = null;
        this._displayName = "";
        this._skinTransform = affineTransformIdentity();
        this._armature = null;

        if (fileName == null || fileName === "") {
            uStudio.Skin.prototype.init.call(this);
        } else {
            if(fileName[0] === "#"){
                uStudio.Skin.prototype.initWithSpriteFrameName.call(this, fileName.substr(1));
            } else {
                uStudio.Skin.prototype.initWithFile.call(this, fileName, rect);
            }
        }
    },

    /**
     * Initializes with sprite frame name
     * @param spriteFrameName - * @returns {Boolean}
     */
    initWithSpriteFrameName: function (spriteFrameName: any) {
        if(spriteFrameName === "")
            return false;
        var pFrame = spriteFrameCache.getSpriteFrame(spriteFrameName);
        var ret = true;
        if(pFrame)
            this.initWithSpriteFrame(pFrame);
        else{
            log("Can't find CCSpriteFrame with %s. Please check your .plist file", spriteFrameName);
            ret = false;
        }
        this._displayName = spriteFrameName;
        return ret;
    },

    /**
     * Initializes with texture file name.
     * @param fileName - * @param rect - * @returns {Boolean}
     */
    initWithFile: function (fileName: any, rect: any) {
        var ret = rect ? Sprite.prototype.initWithFile.call(this, fileName, rect)
                       : Sprite.prototype.initWithFile.call(this, fileName);
        this._displayName = fileName;
        return ret;
    },

    /**
     * Sets skin data to uStudio.Skin.
     * @param skinData - */
    setSkinData: function (skinData: any) {
        this._skinData = skinData;
        this.setScaleX(skinData.scaleX);
        this.setScaleY(skinData.scaleY);
        this.setRotationX(radiansToDegrees(skinData.skewX));
        this.setRotationY(radiansToDegrees(-skinData.skewY));
        this.setPosition(skinData.x, skinData.y);

        this._renderCmd.transform();
    },

    /**
     * Returns skin date of uStudio.Skin.
     * @returns {uStudio.BaseData}
     */
    getSkinData: function () {
        return this._skinData;
    },

    /**
     * Updates armature skin's transform with skin transform and bone's transform.
     */
    updateArmatureTransform: function () {
        this._renderCmd.transform();
    },

    /**
     * Returns skin's world transform.
     * @returns {AffineTransform}
     */
    getNodeToWorldTransform: function(){
        return this._renderCmd.getNodeToWorldTransform();
    },

    getNodeToWorldTransformAR: function(){
        return this._renderCmd.getNodeToWorldTransformAR();
    },

    /**
     * Sets the bone reference to uStudio.Skin.
     * @param bone
     */
    setBone: function (bone: any) {
        this.bone = bone;
        var armature = this.bone.getArmature();
        if(armature)
            this._armature = armature;
    },

    /**
     * Returns the bone reference of uStudio.Skin.
     * @returns {null}
     */
    getBone: function () {
        return this.bone;
    },

    /**
     * display name getter
     * @returns {String}
     */
    getDisplayName: function () {
        return this._displayName;
    },

    _createRenderCmd: function(){
        if(_renderType === game.RENDER_TYPE_CANVAS)
            return new uStudio.Skin.CanvasRenderCmd(this);
        else
            return new uStudio.Skin.WebGLRenderCmd(this);
    }
});

var _p = uStudio.Skin.prototype;

// Extended properties
/** @expose */
_p.skinData;
defineGetterSetter(_p, "skinData", _p.getSkinData, _p.setSkinData);
/** @expose */
_p.displayName;
defineGetterSetter(_p, "displayName", _p.getDisplayName);

_p = null;

/**
 * allocates and initializes a skin.
 * @param {String} [fileName] fileName or sprite frame name
 * @param {Rect} [rect]
 * @returns {uStudio.Skin}
 * @deprecated since v3.1, please use new construction instead
 */
uStudio.Skin.create = function (fileName: any, rect: any) {
    return new uStudio.Skin(fileName, rect);
};

/**
 * allocates and initializes a skin.
 * @param spriteFrameName - * @returns {uStudio.Skin}
 * @deprecated since v3.1, please use new construction instead
 */
uStudio.Skin.createWithSpriteFrameName = function (spriteFrameName: any) {
    return new uStudio.Skin("#" + spriteFrameName);
};
