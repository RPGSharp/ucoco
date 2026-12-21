import { color } from '../../../../core/platform/uTypes.js'
import { BlendFunc } from '../../../../core/platform/uTypes.js'
import { BLEND_SRC } from '../../../../core/platform/uMacro.js'
import { BLEND_DST } from '../../../../core/platform/uMacro.js'
import { uStudio } from '../../CocoStudio.js'
//BlendType
/**
 * The value of the blend type of normal
 * @constant
 * @type Number
 */
uStudio.BLEND_TYPE_NORMAL = 0;

/**
 * The value of the blend type of layer
 * @constant
 * @type Number
 */
uStudio.BLEND_TYPE_LAYER = 1;

/**
 * The value of the blend type of darken
 * @constant
 * @type Number
 */
uStudio.BLEND_TYPE_DARKEN = 2;

/**
 * The value of the blend type of multiply
 * @constant
 * @type Number
 */
uStudio.BLEND_TYPE_MULTIPLY = 3;

/**
 * The value of the blend type of lighten
 * @constant
 * @type Number
 */
uStudio.BLEND_TYPE_LIGHTEN = 4;

/**
 * The value of the blend type of screen
 * @constant
 * @type Number
 */
uStudio.BLEND_TYPE_SCREEN = 5;

/**
 * The value of the blend type of overlay
 * @constant
 * @type Number
 */
uStudio.BLEND_TYPE_OVERLAY = 6;

/**
 * The value of the blend type of highlight
 * @constant
 * @type Number
 */
uStudio.BLEND_TYPE_HIGHLIGHT = 7;

/**
 * The value of the blend type of add
 * @constant
 * @type Number
 */
uStudio.BLEND_TYPE_ADD = 8;

/**
 * The value of the blend type of subtract
 * @constant
 * @type Number
 */
uStudio.BLEND_TYPE_SUBTRACT = 9;

/**
 * The value of the blend type of difference
 * @constant
 * @type Number
 */
uStudio.BLEND_TYPE_DIFFERENCE = 10;

/**
 * The value of the blend type of invert
 * @constant
 * @type Number
 */
uStudio.BLEND_TYPE_INVERT = 11;

/**
 * The value of the blend type of alpha
 * @constant
 * @type Number
 */
uStudio.BLEND_TYPE_ALPHA = 12;

/**
 * The value of the blend type of erase
 * @constant
 * @type Number
 */
uStudio.BLEND_TYPE_ERASE = 13;

//DisplayType
/**
 * The Sprite flag of display render type.
 * @constant
 * @type Number
 */
uStudio.DISPLAY_TYPE_SPRITE = 0;
/**
 * The Armature flag of display render type.
 * @constant
 * @type Number
 */
uStudio.DISPLAY_TYPE_ARMATURE = 1;
/**
 * The Particle flag of display render type.
 * @constant
 * @type Number
 */
uStudio.DISPLAY_TYPE_PARTICLE = 2;
uStudio.DISPLAY_TYPE_MAX = 3;

/**
 * <p>
 *     The base data class for Armature. it contains position, zOrder, skew, scale, color datas.                                       <br/>
 *     x y skewX skewY scaleX scaleY used to calculate transform matrix                                                                <br/>
 *     skewX, skewY can have rotation effect                                                                                           <br/>
 *     To get more matrix information, you can have a look at this pape : http://www.senocular.com/flash/tutorials/transformmatrix/    <br/>
 * </p>
 * @class * @extends uStudio.Class
 *
 * @property x - - x
 * @property y - - y
 * @property zOrder - - zOrder
 * @property skewX - - skewX
 * @property skewY - - skewY
 * @property scaleX - - scaleX
 * @property scaleY - - scaleY
 * @property tweenRotate - - tween Rotate
 * @property isUseColorInfo - - is Use Color Info
 * @property r - - r of color
 * @property g - - g of color
 * @property b - - b of color
 * @property a - - a of color
 */
uStudio.BaseData = uStudio.Class.extend(/** @lends uStudio.BaseData# */{
    x:0,
    y:0,
    zOrder:0,
    skewX:0,
    skewY:0,
    scaleX:1,
    scaleY:1,
    tweenRotate:0,                               //! SkewX, SkewY, and TweenRotate effect the rotation
    isUseColorInfo:false,                       //! Whether or not this frame have the color changed Info
    r:255,
    g:255,
    b:255,
    a:255,

    /**
     * Construction of uStudio.BaseData
     */
    ctor:function () {
        this.x = 0;
        this.y = 0;
        this.zOrder = 0;
        this.skewX = 0;
        this.skewY = 0;
        this.scaleX = 1;
        this.scaleY = 1;
        this.tweenRotate = 0;
        this.isUseColorInfo = false;
        this.r = 255;
        this.g = 255;
        this.b = 255;
        this.a = 255;
    },

    /**
     * Copy data from node
     * @function
     * @param node - */
    copy:function (node: any) {
        this.x = node.x;
        this.y = node.y;
        this.zOrder = node.zOrder;

        this.scaleX = node.scaleX;
        this.scaleY = node.scaleY;
        this.skewX = node.skewX;
        this.skewY = node.skewY;

        this.tweenRotate = node.tweenRotate;

        this.isUseColorInfo = node.isUseColorInfo;
        this.r = node.r;
        this.g = node.g;
        this.b = node.b;
        this.a = node.a;
    },

    /**
     * Sets color to base data.
     * @function
     * @param color - */
    setColor:function(color: any){
        this.r = color.r;
        this.g = color.g;
        this.b = color.b;
        this.a = color.a;
    },

    /**
     * Returns the color of uStudio.BaseData
     * @function
     * @returns {Color}
     */
    getColor:function(){
        return color(this.r, this.g, this.b, this.a);
    },

    /**
     * Calculate two baseData's between value(to - from) and set to self
     * @function
     * @param from - * @param to - * @param limit - */
    subtract:function (from: any, to: any, limit: any) {
        this.x = to.x - from.x;
        this.y = to.y - from.y;
        this.scaleX = to.scaleX - from.scaleX;
        this.scaleY = to.scaleY - from.scaleY;
        this.skewX = to.skewX - from.skewX;
        this.skewY = to.skewY - from.skewY;

        if (this.isUseColorInfo || from.isUseColorInfo || to.isUseColorInfo) {
            this.a = to.a - from.a;
            this.r = to.r - from.r;
            this.g = to.g - from.g;
            this.b = to.b - from.b;
            this.isUseColorInfo = true;
        } else {
            this.a = this.r = this.g = this.b = 0;
            this.isUseColorInfo = false;
        }

        if (limit) {
            if (this.skewX > uStudio.M_PI)
                this.skewX -= uStudio.DOUBLE_PI;
            if (this.skewX < -uStudio.M_PI)
                this.skewX += uStudio.DOUBLE_PI;
            if (this.skewY > uStudio.M_PI)
                this.skewY -= uStudio.DOUBLE_PI;
            if (this.skewY < -uStudio.M_PI)
                this.skewY += uStudio.DOUBLE_PI;
        }

        if (to.tweenRotate) {
            this.skewX += to.tweenRotate * uStudio.PI * 2;
            this.skewY -= to.tweenRotate * uStudio.PI * 2;
        }
    }
});

/**
 * The class use for save display data.
 * @class * @extends uStudio.Class
 *
 * @property displayType - - the display type
 * @property displayName - - the display name
 */
uStudio.DisplayData = uStudio.Class.extend(/** @lends uStudio.DisplayData# */{
    displayType: uStudio.DISPLAY_TYPE_MAX,
    displayName: "",

    /**
     * Construction of uStudio.DisplayData
     */
    ctor: function () {
        this.displayType = uStudio.DISPLAY_TYPE_MAX;
    },
    /**
     * Changes display name to texture type
     * @function
     * @param displayName - * @returns {String}
     */
    changeDisplayToTexture:function (displayName: any) {
        // remove .xxx
        var textureName = displayName;
        var startPos = textureName.lastIndexOf(".");

        if (startPos !== -1)
            textureName = textureName.substring(0, startPos);
        return textureName;
    },

    /**
     * copy data
     * @function
     * @param displayData - */
    copy:function (displayData: any) {
        this.displayName = displayData.displayName;
        this.displayType = displayData.displayType;
    }
});

/**
 * The sprite display data class.
 * @class * @extends uStudio.DisplayData
 *
 * @property skinData - - the skin data
 */
uStudio.SpriteDisplayData = uStudio.DisplayData.extend(/** @lends uStudio.SpriteDisplayData# */{
    skinData:null,

    /**
     * Construction of uStudio.SpriteDisplayData
     */
    ctor:function () {
        this.skinData = new uStudio.BaseData();
        this.displayType = uStudio.DISPLAY_TYPE_SPRITE;
    },
    /**
     * copy data
     * @function
     * @param displayData - */
    copy:function (displayData: any) {
        uStudio.DisplayData.prototype.copy.call(this,displayData);
        this.skinData = displayData.skinData;
    }
});

/**
 * The armature display data class
 * @class uStudio.ArmatureDisplayData
 * @extends uStudio.DisplayData
 */
uStudio.ArmatureDisplayData = uStudio.DisplayData.extend(/** @lends uStudio.ArmatureDisplayData# */{
    /**
     * Construction of uStudio.ArmatureDisplayData
     */
    ctor:function () {
        this.displayName = "";
        this.displayType = uStudio.DISPLAY_TYPE_ARMATURE;
    }
});

/**
 * The particle display data class.
 * @class uStudio.ParticleDisplayData
 * @extends uStudio.DisplayData
 */
uStudio.ParticleDisplayData = uStudio.DisplayData.extend(/** @lends uStudio.ParticleDisplayData# */{
    /**
     * Construction of uStudio.ParticleDisplayData
     */
    ctor:function () {
        this.displayType = uStudio.DISPLAY_TYPE_PARTICLE;
    }
});

/**
 * <p>
 *      BoneData used to init a Bone.                                                               <br/>
 *      BoneData keeps a DisplayData list, a Bone can have many display to change.                  <br/>
 *      The display information saved in the DisplayData                                            <br/>
 * </p>
 * @class uStudio.BoneData
 * @extends uStudio.BaseData
 *
 * @property displayDataList - - the display data list
 * @property name - - the name of Bone
 * @property parentName - - the parent name of bone
 * @property boneDataTransform - - the bone transform data
 */
uStudio.BoneData = uStudio.BaseData.extend(/** @lends uStudio.BoneData# */{
    displayDataList: null,
    name: "",
    parentName: "",
    boneDataTransform: null,

    /**
     * Construction of uStudio.BoneData
     */
    ctor: function () {
        this.displayDataList = [];
        this.name = "";
        this.parentName = "";
        this.boneDataTransform = null;
    },

    /**
     * Initializes a uStudio.BoneData
     * @returns {boolean}
     */
    init: function () {
        this.displayDataList.length = 0;
        return true;
    },
    /**
     * Adds display data to list
     * @function
     * @param displayData - */
    addDisplayData:function (displayData: any) {
        this.displayDataList.push(displayData);
    },

    /**
     * Returns display data with index.
     * @function
     * @param index - * @returns {uStudio.DisplayData}
     */
    getDisplayData:function (index: any) {
        return this.displayDataList[index];
    }
});

/**
 * <p>
 * ArmatureData saved the Armature name and BoneData needed for the CCBones in this Armature      <br/>
 * When we create a Armature, we need to get each Bone's BoneData as it's init information.       <br/>
 * So we can get a BoneData from the Dictionary saved in the ArmatureData.                        <br/>
 * </p>
 * @class uStudio.ArmatureData
 * @extends uStudio.Class
 *
 * @property boneDataDic - - the bone data dictionary
 * @property name - - the name of armature data
 * @property dataVersion - - the data version of armature data
 */
uStudio.ArmatureData = uStudio.Class.extend(/** @lends uStudio.ArmatureData# */{
    boneDataDic:null,
    name:"",
    dataVersion:0.1,

    /**
     * Construction of uStudio.ArmatureData
     */
    ctor:function () {
        this.boneDataDic = {};
        this.name = "";
        this.dataVersion = 0.1;
    },

    /**
     * Initializes a uStudio.ArmatureData
     * @returns {boolean}
     */
    init:function () {
        return true;
    },

    /**
     * Adds bone data to dictionary
     * @param boneData - */
    addBoneData:function (boneData: any) {
        this.boneDataDic[boneData.name] = boneData;
    },

    /**
     * Gets bone data dictionary
     * @returns {Object}
     */
    getBoneDataDic:function () {
        return this.boneDataDic;
    },
    /**
     * Gets bone data by bone name
     * @function
     * @param boneName - * @returns {uStudio.BoneData}
     */
    getBoneData:function (boneName: any) {
        return this.boneDataDic[boneName];
    }
});

/**
 * FrameData saved the frame data needed for armature animation in this Armature.
 * @class uStudio.FrameData
 * @extends uStudio.BaseData
 *
 * @property duration - - the duration of frame
 * @property tweenEasing - - the easing type of frame
 * @property easingParamNumber - - the count of easing parameters.
 * @property easingParams - - the dictionary of easing parameters.
 * @property displayIndex - - the display renderer index.
 * @property movement - - the movement name.
 * @property event - - the event name
 * @property sound - - the sound path.
 * @property soundEffect - - the sound effect path.
 * @property blendFunc - - the blendFunc of frame.
 * @property frameID - - the frame ID of frame
 * @property isTween - - the flag which frame whether is tween.
 */
uStudio.FrameData = uStudio.BaseData.extend(/** @lends uStudio.FrameData# */{
        duration:0,
        tweenEasing:0,
        easingParamNumber: 0,
        easingParams: null,
        displayIndex:-1,
        movement:"",
        event:"",
        sound:"",
        soundEffect:"",
        blendFunc:null,
        frameID:0,
        isTween:true,

        /**
         * Construction of uStudio.FrameData.
         */
        ctor:function () {
            uStudio.BaseData.prototype.ctor.call(this);
            this.duration = 1;
            this.tweenEasing = uStudio.TweenType.LINEAR;
            this.easingParamNumber = 0;
            this.easingParams = [];
            this.displayIndex = 0;
            this.movement = "";
            this.event = "";
            this.sound = "";
            this.soundEffect = "";
            this.blendFunc = new BlendFunc(BLEND_SRC, BLEND_DST);
            this.frameID = 0;
            this.isTween = true;
        },

        /**
         * copy data
         * @function
         * @param frameData
         */
        copy:function (frameData: any) {
            uStudio.BaseData.prototype.copy.call(this, frameData);
            this.duration = frameData.duration;
            this.displayIndex = frameData.displayIndex;

            this.tweenEasing = frameData.tweenEasing;
            this.easingParamNumber = frameData.easingParamNumber;

//            this.movement = frameData.movement;
//            this.event = frameData.event;
//            this.sound = frameData.sound;
//            this.soundEffect = frameData.soundEffect;
//            this.easingParams.length = 0;
            if (this.easingParamNumber !== 0){
                this.easingParams.length = 0;
                for (var i = 0; i<this.easingParamNumber; i++){
                    this.easingParams[i] = frameData.easingParams[i];
                }
            }
            this.blendFunc = frameData.blendFunc;
            this.isTween = frameData.isTween;

        }
    }
);

/**
 * MovementBoneData saved the name, delay, frame list of Bone's movement.
 * @class uStudio.MovementBoneData
 * @extends uStudio.Class
 *
 * @property delay - - the delay of bone's movement.
 * @property scale - - the scale of bone's movement.
 * @property duration - - the duration of bone's movement.
 * @property frameList - - the frame list of bone's movement.
 * @property name - - the name of bone's movement.
 */
uStudio.MovementBoneData = uStudio.Class.extend(/** @lends uStudio.MovementBoneData# */{
    delay:0,
    scale:1,
    duration:0,
    frameList:null,
    name:"",

    /**
     * Construction of uStudio.MovementBoneData.
     */
    ctor:function () {
        this.delay = 0;
        this.scale = 1;
        this.duration = 0;
        this.frameList = [];
        this.name = "";
    },

    /**
     * Initializes a uStudio.MovementBoneData.
     * @returns {boolean}
     */
    init:function () {
        return true;
    },
    /**
     * Adds frame data to frame list.
     * @param frameData - */
    addFrameData:function (frameData: any) {
        this.frameList.push(frameData);
    },
    /**
     * Gets frame data by Index.
     * @function
     * @param index - * @returns {uStudio.FrameData}
     */
    getFrameData:function (index: any) {
        return this.frameList[index];
    }
});

/**
 * The movement data information of Cocos Armature.
 * @class uStudio.MovementData
 * @constructor
 */
uStudio.MovementData = function(){
    this.name = "";
    this.duration = 0;
    this.scale = 1;
    /**
     * Change to this movement will last durationTo frames. Use this effect can avoid too suddenly changing.
     *
     * Example : current movement is "stand", we want to change to "run", then we fill durationTo frames before
     * change to "run" instead of changing to "run" directly.
     */
    this.durationTo = 0;
    /**
     * This is different from duration, durationTween contain tween effect.
     * duration is the raw time that the animation will last, it's the same with the time you edit in the Action Editor.
     * durationTween is the actual time you want this animation last.
     * Example : If we edit 10 frames in the flash, then duration is 10. When we set durationTween to 50, the movement will last 50 frames, the extra 40 frames will auto filled with tween effect
     */
    this.durationTween = 0;
    this.loop = true;                            //! whether the movement was looped
    /**
     * Which tween easing effect the movement use
     * TWEEN_EASING_MAX : use the value from MovementData get from flash design panel
     */
    this.tweenEasing = uStudio.TweenType.LINEAR;
    this.movBoneDataDic = {};
};

/**
 * add a movement bone data to dictionary
 * @param movBoneData - */
uStudio.MovementData.prototype.addMovementBoneData = function(movBoneData: any){
    this.movBoneDataDic[ movBoneData.name] = movBoneData;
};

/**
 * add a movement bone data from dictionary by name
 * @param boneName
 * @returns {uStudio.MovementBoneData}
 */
uStudio.MovementData.prototype.getMovementBoneData = function(boneName: any){
    return  this.movBoneDataDic[boneName];
};

/**
 * <p>
 * The animation data information of Cocos Armature. It include all movement information for the Armature.         <br/>
 * The struct is AnimationData -> MovementData -> MovementBoneData -> FrameData                                    <br/>
 *                                              -> MovementFrameData                                               <br/>
 * </p>
 * @class uStudio.AnimationData
 * @extends uStudio.Class
 */
uStudio.AnimationData = function(){
    this.movementDataDic = {};
    this.movementNames = [];
    this.name = "";
};

/**
 * adds movement data to the movement data dictionary
 * @param moveData - */
uStudio.AnimationData.prototype.addMovement = function(moveData: any){
    this.movementDataDic[moveData.name] = moveData;
    this.movementNames.push(moveData.name);
};

/**
 * gets movement data from movement data dictionary
 * @param moveName - * @returns {uStudio.MovementData}
 */
uStudio.AnimationData.prototype.getMovement = function(moveName: any){
    return this.movementDataDic[moveName];
};

/**
 * gets the count of movement data dictionary
 * @returns {Number}
 */
uStudio.AnimationData.prototype.getMovementCount = function(){
    return Object.keys(this.movementDataDic).length;
};

/**
 * contour vertex
 * @class uStudio.ContourVertex2
 * @param x - * @param y - * @constructor
 */
uStudio.ContourVertex2 = function (x: any, y: any) {
    this.x = x || 0;
    this.y = y || 0;
};

/**
 * The Contour data information of Cocos Armature.
 * @class uStudio.ContourData
 * @constructor
 */
uStudio.ContourData = function(){
    this.vertexList = [];
};

uStudio.ContourData.prototype.init = function(){
    this.vertexList.length = 0;
    return true;
};

/**
 * add a vertex object to vertex list
 * @param p - */
uStudio.ContourData.prototype.addVertex = function(p: any){
    //var v = new uStudio.ContourVertex2(p.x, p.y);              //uStudio.ContourVertex2 is same as Point, so we needn't create a uStudio.ContourVertex2 object
    this.vertexList.push(p);
};

/**
 * The texture data information of Cocos Armature
 * @class uStudio.TextureData
 */
uStudio.TextureData = function(){
    this.height = 0;
    this.width = 0;
    this.pivotX = 0.5;
    this.pivotY = 0.5;
    this.name = "";
    this.contourDataList = [];
};

uStudio.TextureData.prototype.init = function(){
    this.contourDataList.length = 0;
};

/**
 * Adds a contourData to contourDataList
 * @param contourData - */
uStudio.TextureData.prototype.addContourData = function(contourData: any){
    this.contourDataList.push(contourData);
};

/**
 * gets a contourData from contourDataList by index
 * @param index - * @returns {uStudio.ContourData}
 */
uStudio.TextureData.prototype.getContourData = function(index: any){
    return this.contourDataList[index];
};
