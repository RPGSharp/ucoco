export let ProgressTimer: any
import { Node } from '../core/base-nodes/uNode.js'
import { p } from '../core/cocoa/uGeometry.js'
import { _renderType } from '../components/uBoot.js'
import { game } from '../components/uBoot.js'
import { pClamp } from '../core/support/uPointExtension.js'
import { clampf } from '../core/support/uPointExtension.js'
import { defineGetterSetter } from '../core/platform/uClass.js'
/**
 * ProgressTimer is a subclass of Node.   <br/>
 * It renders the inner sprite according to the percentage.<br/>
 * The progress can be Radial, Horizontal or vertical.
 * @class * @extends Node
 *
 * @property midPoint - <p>- Midpoint is used to modify the progress start position.<br/>
 *                                          If you're using radials type then the midpoint changes the center point<br/>
 *                                          If you're using bar type the the midpoint changes the bar growth<br/>
 *                                              it expands from the center but clamps to the sprites edge so:<br/>
 *                                              you want a left to right then set the midpoint all the way to p(0,y)<br/>
 *                                              you want a right to left then set the midpoint all the way to p(1,y)<br/>
 *                                              you want a bottom to top then set the midpoint all the way to p(x,0)<br/>
 *                                              you want a top to bottom then set the midpoint all the way to p(x,1)</p>
 * @property barChangeRate - - This allows the bar type to move the component at a specific rate.
 * @property type - - Type of the progress timer: ProgressTimer.TYPE_RADIAL|ProgressTimer.TYPE_BAR.
 * @property percentage - - Percentage to change progress, from 0 to 100.
 * @property sprite - - The sprite to show the progress percentage.
 * @property reverseDir - - Indicate whether the direction is reversed.
 *
 */
ProgressTimer = Node.extend(/** @lends ProgressTimer# */{
    _type:null,
    _percentage:0.0,
    _sprite:null,

    _midPoint:null,
    _barChangeRate:null,
    _reverseDirection:false,
    _className:"ProgressTimer",

    /**
     * constructor of ProgressTimer
     * @function
     * @param sprite - */
    ctor: function(sprite: any){
        Node.prototype.ctor.call(this);

        this._type = ProgressTimer.TYPE_RADIAL;
        this._percentage = 0.0;
        this._midPoint = p(0, 0);
        this._barChangeRate = p(0, 0);
        this._reverseDirection = false;
        this._sprite = null;

        sprite && this.initWithSprite(sprite);
    },

    onEnter: function () {
        this._super();
        if (_renderType === game.RENDER_TYPE_WEBGL) {
            this._renderCmd.initCmd();
            this._renderCmd._updateProgress();
        }
    },

    cleanup: function () {
        if (_renderType === game.RENDER_TYPE_WEBGL) {
            this._renderCmd.releaseData();
        }
        this._super();
    },

    /**
     *    Midpoint is used to modify the progress start position.
     *    If you're using radials type then the midpoint changes the center point
     *    If you're using bar type the the midpoint changes the bar growth
     *        it expands from the center but clamps to the sprites edge so:
     *        you want a left to right then set the midpoint all the way to p(0,y)
     *        you want a right to left then set the midpoint all the way to p(1,y)
     *        you want a bottom to top then set the midpoint all the way to p(x,0)
     *        you want a top to bottom then set the midpoint all the way to p(x,1)
     *  @returns {Point}
     */
    getMidpoint:function () {
        return p(this._midPoint.x, this._midPoint.y);
    },

    /**
     * Midpoint setter
     * @param mpoint - */
    setMidpoint:function (mpoint: any) {
        this._midPoint = pClamp(mpoint, p(0, 0), p(1, 1));
    },

    /**
     *    This allows the bar type to move the component at a specific rate
     *    Set the component to 0 to make sure it stays at 100%.
     *    For example you want a left to right bar but not have the height stay 100%
     *    Set the rate to be p(0,1); and set the midpoint to = p(0,.5f);
     *  @returns {Point}
     */
    getBarChangeRate:function () {
        return p(this._barChangeRate.x, this._barChangeRate.y);
    },

    /**
     * @param barChangeRate - */
    setBarChangeRate:function (barChangeRate: any) {
        this._barChangeRate = pClamp(barChangeRate, p(0, 0), p(1, 1));
    },

    /**
     *  Change the percentage to change progress
     * @returns {ProgressTimer.TYPE_RADIAL|ProgressTimer.TYPE_BAR}
     */
    getType:function () {
        return this._type;
    },

    /**
     * Percentages are from 0 to 100
     * @returns {Number}
     */
    getPercentage:function () {
        return this._percentage;
    },

    /**
     * The image to show the progress percentage, retain
     * @returns {Sprite}
     */
    getSprite:function () {
        return this._sprite;
    },

    /**
     * from 0-100
     * @param percentage - */
    setPercentage:function (percentage: any) {
        if (this._percentage !== percentage) {
            this._percentage = clampf(percentage, 0, 100);
            this._renderCmd._updateProgress();
        }
    },
    /**
     * @param bValue
     */
    setOpacityModifyRGB:function (bValue: any) {
    },
    /**
     * @returns {boolean}
     */
    isOpacityModifyRGB:function () {
        return false;
    },
    /**
     * return if reverse direction
     * @returns {boolean}
     */
    isReverseDirection:function () {
        return this._reverseDirection;
    },

    /**
     * set color of sprite
     * @param color - */
    setColor:function (color: any) {
        this._sprite.color = color;
        this._renderCmd.setDirtyFlag(Node._dirtyFlags.colorDirty);
    },

    /**
     *  set opacity of sprite
     * @param opacity - */
    setOpacity:function (opacity: any) {
        this._sprite.opacity = opacity;
        //this._renderCmd._updateColor();
        this._renderCmd.setDirtyFlag(Node._dirtyFlags.opacityDirty);
    },

    /**
     * return color of sprite
     * @returns {Color}
     */
    getColor:function () {
        return this._sprite.color;
    },

    /**
     * return Opacity of sprite
     * @returns {Number}
     */
    getOpacity:function () {
        return this._sprite.opacity;
    },

    /**
     * set reverse ProgressTimer
     * @function
     * @param reverse - */
    setReverseProgress: function(reverse: any){
        if (this._reverseDirection !== reverse){
            this._reverseDirection = reverse;
            this._renderCmd.resetVertexData();
        }
    },

    /**
     * set sprite for ProgressTimer
     * @function
     * @param sprite - */
    setSprite: function(sprite: any){
        if (this._sprite !== sprite) {
            this._sprite = sprite;
            if(sprite) {
                this.setContentSize(sprite.width, sprite.height);
                sprite.ignoreAnchorPointForPosition(true);
            }
            else {
                this.setContentSize(0,0);
            }
            this._renderCmd.resetVertexData();
        }
    },

    /**
     * set Progress type of ProgressTimer
     * @function
     * @param type - */
    setType: function(type: any){
        if (type !== this._type){
            this._type = type;
            this._renderCmd.resetVertexData();
        }
    },

    /**
     * Reverse Progress setter
     * @function
     * @param reverse - */
    setReverseDirection: function(reverse: any){
        if (this._reverseDirection !== reverse){
            this._reverseDirection = reverse;
            this._renderCmd.resetVertexData();
        }
    },

    /**
     * Initializes a progress timer with the sprite as the shape the timer goes through
     * @function
     * @param sprite - * @returns {Boolean}
     */
    initWithSprite: function(sprite: any){
        this.percentage = 0;
        this.setAnchorPoint(0.5,0.5);

        this._type = ProgressTimer.TYPE_RADIAL;
        this._reverseDirection = false;
        this.midPoint = p(0.5, 0.5);
        this.barChangeRate = p(1, 1);
        this.setSprite(sprite);
        this._renderCmd.resetVertexData();
        return true;
    },

    _createRenderCmd: function(){
        if(_renderType === game.RENDER_TYPE_CANVAS)
            return new ProgressTimer.CanvasRenderCmd(this);
        else
            return new ProgressTimer.WebGLRenderCmd(this);
    }
});

// Extended properties
var _p = ProgressTimer.prototype;

/** @expose */
_p.midPoint;
defineGetterSetter(_p, "midPoint", _p.getMidpoint, _p.setMidpoint);
/** @expose */
_p.barChangeRate;
defineGetterSetter(_p, "barChangeRate", _p.getBarChangeRate, _p.setBarChangeRate);
/** @expose */
_p.type;
defineGetterSetter(_p, "type", _p.getType, _p.setType);
/** @expose */
_p.percentage;
defineGetterSetter(_p, "percentage", _p.getPercentage, _p.setPercentage);
/** @expose */
_p.sprite;
defineGetterSetter(_p, "sprite", _p.getSprite, _p.setSprite);
/** @expose */
_p.reverseDir;
defineGetterSetter(_p, "reverseDir", _p.isReverseDirection, _p.setReverseDirection);


/**
 * create a progress timer object with image file name that renders the inner sprite according to the percentage
 * @deprecated since v3.0,please use new ProgressTimer(sprite) instead.
 * @param sprite - * @returns {ProgressTimer}
 */
ProgressTimer.create = function (sprite: any) {
    return new ProgressTimer(sprite);
};

/**
 * @constant
 * @type Number
 */
ProgressTimer.TEXTURE_COORDS_COUNT = 4;

/**
 * @constant
 * @type Number
 */
ProgressTimer.TEXTURE_COORDS = 0x4b;

/**
 * Radial Counter-Clockwise
 * @type Number
 * @constant
 */
ProgressTimer.TYPE_RADIAL = 0;

/**
 * Bar
 * @type Number
 * @constant
 */
ProgressTimer.TYPE_BAR = 1;
