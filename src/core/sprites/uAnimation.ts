import { rect as _uRect } from '../cocoa/uGeometry.js'
export let AnimationFrame: any
export let Animation: any
import { Class } from '../platform/uClass.js'
import { clone } from '../platform/uClass.js'
import { SpriteFrame } from './uSpriteFrame.js'
import { textureCache } from '../textures/uTextureCache.js'
import { arrayVerifyType } from '../platform/uMacro.js'
/**
 * <p>
 *    AnimationFrame
 *    A frame of the animation. It contains information like:
 *       - sprite frame name
 *       - # of delay units.
 *       - offset
 * </p>
 * @class * @extends Class
 * @param spriteFrame
 * @param delayUnits
 * @param userInfo
 * @returns {AnimationFrame}
 */
AnimationFrame = Class.extend(/** @lends AnimationFrame# */{
    _spriteFrame:null,
    _delayPerUnit:0,
    _userInfo:null,

    ctor:function (spriteFrame: any, delayUnits: any, userInfo: any) {
        this._spriteFrame = spriteFrame || null;
        this._delayPerUnit = delayUnits || 0;
        this._userInfo = userInfo || null;
    },

    /**
     * Create a new animation frame and copy all contents into it
     * @returns {AnimationFrame}
     */
    clone: function(){
        var frame = new AnimationFrame();
        frame.initWithSpriteFrame(this._spriteFrame.clone(), this._delayPerUnit, this._userInfo);
        return frame;
    },

    /**
     * Create a new animation frame and copy all contents into it
     * @returns {AnimationFrame}
     */
    copyWithZone:function (pZone: any) {
        return clone(this);
    },

    /**
     * Create a new animation frame and copy all contents into it
     * @returns {AnimationFrame}
     */
    copy:function (pZone: any) {
        var newFrame = new AnimationFrame();
        newFrame.initWithSpriteFrame(this._spriteFrame.clone(), this._delayPerUnit, this._userInfo);
        return newFrame;
    },

    /**
     * initializes the animation frame with a spriteframe, number of delay units and a notification user info
     * @param spriteFrame - * @param delayUnits - * @param userInfo - */
    initWithSpriteFrame:function (spriteFrame: any, delayUnits: any, userInfo: any) {
        this._spriteFrame = spriteFrame;
        this._delayPerUnit = delayUnits;
        this._userInfo = userInfo;

        return true;
    },

    /**
     * Returns sprite frame to be used
     * @returns {SpriteFrame}
     */
    getSpriteFrame:function () {
        return this._spriteFrame;
    },

    /**
     * Sets sprite frame to be used
     * @param spriteFrame - */
    setSpriteFrame:function (spriteFrame: any) {
        this._spriteFrame = spriteFrame;
    },

    /**
     * Returns how many units of time the frame takes getter
     * @returns {Number}
     */
    getDelayUnits:function () {
        return this._delayPerUnit;
    },

    /**
     * Sets how many units of time the frame takes setter
     * @param delayUnits
     */
    setDelayUnits:function (delayUnits: any) {
        this._delayPerUnit = delayUnits;
    },

    /**
     * Returns the user custom information
     * @returns {object}
     */
    getUserInfo:function () {
        return this._userInfo;
    },

    /**
     * Sets the user custom information
     * @param userInfo - */
    setUserInfo:function (userInfo: any) {
        this._userInfo = userInfo;
    }
});

/**
 * Creates an animation frame.
 * @deprecated since v3.0, please use the new construction instead
 * @param spriteFrame - * @param delayUnits - * @param userInfo - * @see AnimationFrame
 */
AnimationFrame.create = function(spriteFrame: any,delayUnits: any,userInfo: any){
    return new AnimationFrame(spriteFrame,delayUnits,userInfo);
};

/**
 * <p>
 *     A Animation object is used to perform animations on the Sprite objects.<br/>
 *     <br/>
 *      The Animation object contains SpriteFrame objects, and a possible delay between the frames. <br/>
 *      You can animate a Animation object by using the Animate action.
 * </p>
 * @class * @extends Class
 * @param frames - * @param delay - * @param {Number} [loops=1]
 *
 * @example
 * // 1. Creates an empty animation
 * var animation1 = new Animation();
 *
 * // 2. Create an animation with sprite frames, delay and loops.
 * var spriteFrames = [];
 * var frame = spriteFrameCache.getSpriteFrame("grossini_dance_01.png");
 * spriteFrames.push(frame);
 * var animation1 = new Animation(spriteFrames);
 * var animation2 = new Animation(spriteFrames, 0.2);
 * var animation2 = new Animation(spriteFrames, 0.2, 2);
 *
 * // 3. Create an animation with animation frames, delay and loops.
 * var animationFrames = [];
 * var frame =  new AnimationFrame();
 * animationFrames.push(frame);
 * var animation1 = new Animation(animationFrames);
 * var animation2 = new Animation(animationFrames, 0.2);
 * var animation3 = new Animation(animationFrames, 0.2, 2);
 *
 * //create an animate with this animation
 * var action = animate(animation1);
 *
 * //run animate
 * sprite.runAction(action);
 */
Animation = Class.extend(/** @lends Animation# */{
    _frames:null,
    _loops:0,
    _restoreOriginalFrame:false,
    _duration:0,
    _delayPerUnit:0,
    _totalDelayUnits:0,

    ctor:function (frames: any, delay: any, loops: any) {
        this._frames = [];

		if (frames === undefined) {
			this.initWithSpriteFrames(null, 0);
		} else {
			var frame0 = frames[0];
			if(frame0){
				if (frame0 instanceof SpriteFrame) {
					//init with sprite frames , delay and loops.
					this.initWithSpriteFrames(frames, delay, loops);
				}else if(frame0 instanceof AnimationFrame) {
					//init with sprite frames , delay and loops.
					this.initWithAnimationFrames(frames, delay, loops);
				}
			}
		}
    },

    // attributes

    /**
     * Returns the array of animation frames
     * @returns {Array}
     */
    getFrames:function () {
        return this._frames;
    },

    /**
     * Sets array of animation frames
     * @param frames - */
    setFrames:function (frames: any) {
        this._frames = frames;
    },

    /**
     * Adds a frame to a Animation, the frame will be added with one "delay unit".
     * @param frame - */
    addSpriteFrame:function (frame: any) {
        var animFrame = new AnimationFrame();

        animFrame.initWithSpriteFrame(frame, 1, null);
        this._frames.push(animFrame);
        // update duration
        this._totalDelayUnits++;
    },

    /**
     * Adds a frame with an image filename. Internally it will create a SpriteFrame and it will add it. The frame will be added with one "delay unit".
     * @param fileName - */
    addSpriteFrameWithFile:function (fileName: any) {
        var texture = textureCache.addImage(fileName);
        var rect = _uRect(0, 0, 0, 0);
        rect.width = texture.width;
        rect.height = texture.height;
        var frame = new SpriteFrame(texture, rect);
        this.addSpriteFrame(frame);
    },

    /**
     * Adds a frame with a texture and a rect. Internally it will create a SpriteFrame and it will add it. The frame will be added with one "delay unit".
     * @param texture - * @param rect - */
    addSpriteFrameWithTexture:function (texture: any, rect: any) {
        var pFrame = new SpriteFrame(texture, rect);
        this.addSpriteFrame(pFrame);
    },

    /**
     * Initializes a Animation with AnimationFrame, do not call this method yourself, please pass parameters to constructor to initialize.
     * @param arrayOfAnimationFrames - * @param delayPerUnit - * @param {Number} [loops=1]
     */
    initWithAnimationFrames:function (arrayOfAnimationFrames: any, delayPerUnit: any, loops: any) {
        arrayVerifyType(arrayOfAnimationFrames, AnimationFrame);

        this._delayPerUnit = delayPerUnit;
        this._loops = loops === undefined ? 1 : loops;
        this._totalDelayUnits = 0;

        var locFrames = this._frames;
        locFrames.length = 0;
        for (var i = 0; i < arrayOfAnimationFrames.length; i++) {
            var animFrame = arrayOfAnimationFrames[i];
            locFrames.push(animFrame);
            this._totalDelayUnits += animFrame.getDelayUnits();
        }

        return true;
    },

    /**
     * Clone the current animation
     * @returns {Animation}
     */
    clone: function(){
        var animation = new Animation();
        animation.initWithAnimationFrames(this._copyFrames(), this._delayPerUnit, this._loops);
        animation.setRestoreOriginalFrame(this._restoreOriginalFrame);
        return animation;
    },

    /**
     * Clone the current animation
     * @returns {Animation}
     */
    copyWithZone:function (pZone: any) {
        var pCopy = new Animation();
        pCopy.initWithAnimationFrames(this._copyFrames(), this._delayPerUnit, this._loops);
        pCopy.setRestoreOriginalFrame(this._restoreOriginalFrame);
        return pCopy;
    },

    _copyFrames:function(){
       var copyFrames: any = [];
        for(var i = 0; i< this._frames.length;i++)
            copyFrames.push(this._frames[i].clone());
        return copyFrames;
    },

    /**
     * Clone the current animation
     * @param pZone
     * @returns {Animation}
     */
    copy:function (pZone: any) {
        return this.copyWithZone(null);
    },

    /**
     * Returns how many times the animation is going to loop. 0 means animation is not animated. 1, animation is executed one time, ...
     * @returns {Number}
     */
    getLoops:function () {
        return this._loops;
    },

    /**
     * Sets how many times the animation is going to loop. 0 means animation is not animated. 1, animation is executed one time, ...
     * @param value - */
    setLoops:function (value: any) {
        this._loops = value;
    },

    /**
     * Sets whether or not it shall restore the original frame when the animation finishes
     * @param restOrigFrame - */
    setRestoreOriginalFrame:function (restOrigFrame: any) {
        this._restoreOriginalFrame = restOrigFrame;
    },

    /**
     * Returns whether or not it shall restore the original frame when the animation finishes
     * @returns {Boolean}
     */
    getRestoreOriginalFrame:function () {
        return this._restoreOriginalFrame;
    },

    /**
     * Returns duration in seconds of the whole animation. It is the result of totalDelayUnits * delayPerUnit
     * @returns {Number}
     */
    getDuration:function () {
        return this._totalDelayUnits * this._delayPerUnit;
    },

    /**
     * Returns delay in seconds of the "delay unit"
     * @returns {Number}
     */
    getDelayPerUnit:function () {
        return this._delayPerUnit;
    },

    /**
     * Sets delay in seconds of the "delay unit"
     * @param delayPerUnit - */
    setDelayPerUnit:function (delayPerUnit: any) {
        this._delayPerUnit = delayPerUnit;
    },

    /**
     * Returns total delay units of the Animation.
     * @returns {Number}
     */
    getTotalDelayUnits:function () {
        return this._totalDelayUnits;
    },

    /**
     * Initializes a Animation with frames and a delay between frames, do not call this method yourself, please pass parameters to constructor to initialize.
     * @param frames - * @param delay - * @param {Number} [loops=1]
     */
    initWithSpriteFrames:function (frames: any, delay: any, loops: any) {
        arrayVerifyType(frames, SpriteFrame);
        this._loops = loops === undefined ? 1 : loops;
        this._delayPerUnit = delay || 0;
        this._totalDelayUnits = 0;

        var locFrames = this._frames;
        locFrames.length = 0;
        if (frames) {
            for (var i = 0; i < frames.length; i++) {
                var frame = frames[i];
                var animFrame = new AnimationFrame();
                animFrame.initWithSpriteFrame(frame, 1, null);
                locFrames.push(animFrame);
            }
            this._totalDelayUnits += frames.length;
        }
        return true;
    },
    /**
     * <p>Currently JavaScript Bindings (JSB), in some cases, needs to use retain and release. This is a bug in JSB,
     * and the ugly workaround is to use retain/release. So, these 2 methods were added to be compatible with JSB.
     * This is a hack, and should be removed once JSB fixes the retain/release bug<br/>
     * You will need to retain an object if you created an engine object and haven't added it into the scene graph during the same frame.<br/>
     * when you want to use it later, a "Invalid Native Object" error will be raised.<br/>
     * The retain function can increase a reference count for the native object to avoid it being released,<br/>
     * you need to manually invoke release function when you think this object is no longer needed, otherwise, there will be memory learks.<br/>
     * retain and release function call should be paired in developer's game code.</p>
     * @function
     * @see Animation#release
     */
    retain:function () {
    },
    /**
     * <p>Currently JavaScript Bindings (JSB), in some cases, needs to use retain and release. This is a bug in JSB,
     * and the ugly workaround is to use retain/release. So, these 2 methods were added to be compatible with JSB.
     * This is a hack, and should be removed once JSB fixes the retain/release bug<br/>
     * You will need to retain an object if you created an engine object and haven't added it into the scene graph during the same frame.<br/>
     * when you want to use it later, a "Invalid Native Object" error will be raised.<br/>
     * The retain function can increase a reference count for the native object to avoid it being released,<br/>
     * you need to manually invoke release function when you think this object is no longer needed, otherwise, there will be memory learks.<br/>
     * retain and release function call should be paired in developer's game code.</p>
     * @function
     * @see Animation#retain
     */
    release:function () {
    }
});

/**
 * Creates an animation.
 * @deprecated since v3.0, please use new construction instead
 * @see Animation
 * @param frames - * @param delay - * @param {Number} [loops=1]
 * @returns {Animation}
 */
Animation.create = function (frames: any, delay: any, loops: any) {
    return new Animation(frames, delay, loops);
};

/**
 * @deprecated since v3.0, please use new construction instead
 * @see Animation
 * @type {Function}
 */
Animation.createWithAnimationFrames = Animation.create;