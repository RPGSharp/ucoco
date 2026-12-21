// Legacy globals kept for type checking only; runtime behavior is unchanged.
declare const ActionRotationFrame: any
import { log } from '../../uDebugger.js'
import { easeSineIn } from '../../../actions/uActionEase.js'
import { easeSineOut } from '../../../actions/uActionEase.js'
import { easeSineInOut } from '../../../actions/uActionEase.js'
import { easeQuadraticActionIn } from '../../../actions/uActionEase.js'
import { easeQuadraticActionOut } from '../../../actions/uActionEase.js'
import { easeQuadraticActionInOut } from '../../../actions/uActionEase.js'
import { easeCubicActionIn } from '../../../actions/uActionEase.js'
import { easeCubicActionOut } from '../../../actions/uActionEase.js'
import { easeCubicActionInOut } from '../../../actions/uActionEase.js'
import { easeQuarticActionIn } from '../../../actions/uActionEase.js'
import { easeQuarticActionOut } from '../../../actions/uActionEase.js'
import { easeQuarticActionInOut } from '../../../actions/uActionEase.js'
import { easeQuinticActionIn } from '../../../actions/uActionEase.js'
import { easeQuinticActionOut } from '../../../actions/uActionEase.js'
import { easeQuinticActionInOut } from '../../../actions/uActionEase.js'
import { easeExponentialIn } from '../../../actions/uActionEase.js'
import { easeExponentialOut } from '../../../actions/uActionEase.js'
import { easeExponentialInOut } from '../../../actions/uActionEase.js'
import { easeCircleActionIn } from '../../../actions/uActionEase.js'
import { easeCircleActionOut } from '../../../actions/uActionEase.js'
import { easeCircleActionInOut } from '../../../actions/uActionEase.js'
import { easeElasticIn } from '../../../actions/uActionEase.js'
import { easeElasticOut } from '../../../actions/uActionEase.js'
import { easeElasticInOut } from '../../../actions/uActionEase.js'
import { easeBackIn } from '../../../actions/uActionEase.js'
import { easeBackOut } from '../../../actions/uActionEase.js'
import { easeBackInOut } from '../../../actions/uActionEase.js'
import { easeBounceIn } from '../../../actions/uActionEase.js'
import { easeBounceOut } from '../../../actions/uActionEase.js'
import { easeBounceInOut } from '../../../actions/uActionEase.js'
import { p } from '../../../core/cocoa/uGeometry.js'
import { moveTo } from '../../../actions/uActionInterval.js'
import { scaleTo } from '../../../actions/uActionInterval.js'
import { rotateTo } from '../../../actions/uActionInterval.js'
import { rotateBy } from '../../../actions/uActionInterval.js'
import { fadeTo } from '../../../actions/uActionInterval.js'
import { color } from '../../../core/platform/uTypes.js'
import { tintTo } from '../../../actions/uActionInterval.js'
import { uStudio } from '../CocoStudio.js'
//Action frame type
/**
 * The flag move action type of Cocostudio frame.
 * @constant
 * @type {number}
 */
uStudio.FRAME_TYPE_MOVE = 0;
/**
 * The flag scale action type of Cocostudio frame.
 * @constant
 * @type {number}
 */
uStudio.FRAME_TYPE_SCALE = 1;
/**
 * The flag rotate action type of Cocostudio frame.
 * @constant
 * @type {number}
 */
uStudio.FRAME_TYPE_ROTATE = 2;
/**
 * The flag tint action type of Cocostudio frame.
 * @constant
 * @type {number}
 */
uStudio.FRAME_TYPE_TINT = 3;
/**
 * The flag fade action type of Cocostudio frame.
 * @constant
 * @type {number}
 */
uStudio.FRAME_TYPE_FADE = 4;
/**
 * The max flag of Cocostudio frame.
 * @constant
 * @type {number}
 */
uStudio.FRAME_TYPE_MAX = 5;

/**
 * The ease type of Cocostudio frame.
 * @constant
 * @type {Object}
 */
uStudio.FrameEaseType = {
    CUSTOM : -1,

    LINEAR : 0,

    SINE_EASEIN : 1,
    SINE_EASEOUT : 2,
    SINE_EASEINOUT : 3,

    QUAD_EASEIN : 4,
    QUAD_EASEOUT : 5,
    QUAD_EASEINOUT : 6,

    CUBIC_EASEIN : 7,
    CUBIC_EASEOUT : 8,
    CUBIC_EASEINOUT : 9,

    QUART_EASEIN : 10,
    QUART_EASEOUT : 11,
    QUART_EASEINOUT : 12,

    QUINT_EASEIN : 13,
    QUINT_EASEOUT : 14,
    QUINT_EASEINOUT : 15,

    EXPO_EASEIN : 16,
    EXPO_EASEOUT : 17,
    EXPO_EASEINOUT : 18,

    CIRC_EASEIN : 19,
    CIRC_EASEOUT : 20,
    CIRC_EASEINOUT : 21,

    ELASTIC_EASEIN : 22,
    ELASTIC_EASEOUT : 23,
    ELASTIC_EASEINOUT : 24,

    BACK_EASEIN : 25,
    BACK_EASEOUT : 26,
    BACK_EASEINOUT : 27,

    BOUNCE_EASEIN : 28,
    BOUNCE_EASEOUT : 29,
    BOUNCE_EASEINOUT : 30,

    TWEEN_EASING_MAX: 1000
};


/**
 * The action frame of Cocostudio. It's the base class of uStudio.ActionMoveFrame, uStudio.ActionScaleFrame etc.
 * @class * @extends uStudio.Class
 *
 * @property frameType - - frame type of uStudio.ActionFrame
 * @property easingType - - easing type of uStudio.ActionFrame
 * @property frameIndex - - frame index of uStudio.ActionFrame
 * @property time - - time of uStudio.ActionFrame
 */
uStudio.ActionFrame = uStudio.Class.extend(/** @lends uStudio.ActionFrame# */{
    frameType: 0,
    easingType: 0,
    frameIndex: 0,
    _Parameter: null,
    time: 0,

    /**
     * The constructor of ActionFrame.
     */
    ctor: function () {
        this.frameType = 0;
        this.easingType = uStudio.FrameEaseType.LINEAR;
        this.frameIndex = 0;
        this.time = 0;
    },

    /**
     * Returns the action of ActionFrame. its subClass need override it.
     * @param duration - the duration time of ActionFrame
     * @param srcFrame - source frame.
     * @returns {null}
     */
    getAction: function (duration: any, srcFrame: any) {
        log("Need a definition of <getAction> for ActionFrame");
        return null;
    },

    _getEasingAction : function (action: any) {
        if (action === null) {
            console.error("Action cannot be null!");
            return null;
        }

        var resultAction: any;
        switch (this.easingType) {
            case uStudio.FrameEaseType.CUSTOM:
                break;
            case uStudio.FrameEaseType.LINEAR:
                resultAction = action;
                break;
            case uStudio.FrameEaseType.SINE_EASEIN:
                resultAction = action.easing(easeSineIn());
                break;
            case uStudio.FrameEaseType.SINE_EASEOUT:
                resultAction = action.easing(easeSineOut());
                break;
            case uStudio.FrameEaseType.SINE_EASEINOUT:
                resultAction = action.easing(easeSineInOut());
                break;
            case uStudio.FrameEaseType.QUAD_EASEIN:
                resultAction = action.easing(easeQuadraticActionIn());
                break;
            case uStudio.FrameEaseType.QUAD_EASEOUT:
                resultAction = action.easing(easeQuadraticActionOut());
                break;
            case uStudio.FrameEaseType.QUAD_EASEINOUT:
                resultAction = action.easing(easeQuadraticActionInOut());
                break;
            case uStudio.FrameEaseType.CUBIC_EASEIN:
                resultAction = action.easing(easeCubicActionIn());
                break;
            case uStudio.FrameEaseType.CUBIC_EASEOUT:
                resultAction = action.easing(easeCubicActionOut());
                break;
            case uStudio.FrameEaseType.CUBIC_EASEINOUT:
                resultAction = action.easing(easeCubicActionInOut());
                break;
            case uStudio.FrameEaseType.QUART_EASEIN:
                resultAction = action.easing(easeQuarticActionIn());
                break;
            case uStudio.FrameEaseType.QUART_EASEOUT:
                resultAction = action.easing(easeQuarticActionOut());
                break;
            case uStudio.FrameEaseType.QUART_EASEINOUT:
                resultAction = action.easing(easeQuarticActionInOut());
                break;
            case uStudio.FrameEaseType.QUINT_EASEIN:
                resultAction = action.easing(easeQuinticActionIn());
                break;
            case uStudio.FrameEaseType.QUINT_EASEOUT:
                resultAction = action.easing(easeQuinticActionOut());
                break;
            case uStudio.FrameEaseType.QUINT_EASEINOUT:
                resultAction = action.easing(easeQuinticActionInOut());
                break;
            case uStudio.FrameEaseType.EXPO_EASEIN:
                resultAction = action.easing(easeExponentialIn());
                break;
            case uStudio.FrameEaseType.EXPO_EASEOUT:
                resultAction = action.easing(easeExponentialOut());
                break;
            case uStudio.FrameEaseType.EXPO_EASEINOUT:
                resultAction = action.easing(easeExponentialInOut());
                break;
            case uStudio.FrameEaseType.CIRC_EASEIN:
                resultAction = action.easing(easeCircleActionIn());
                break;
            case uStudio.FrameEaseType.CIRC_EASEOUT:
                resultAction = action.easing(easeCircleActionOut());
                break;
            case uStudio.FrameEaseType.CIRC_EASEINOUT:
                resultAction = action.easing(easeCircleActionInOut());
                break;
            case uStudio.FrameEaseType.ELASTIC_EASEIN:
                resultAction = action.easing(easeElasticIn());
                break;
            case uStudio.FrameEaseType.ELASTIC_EASEOUT:
                resultAction = action.easing(easeElasticOut());
                break;
            case uStudio.FrameEaseType.ELASTIC_EASEINOUT:
                resultAction = action.easing(easeElasticInOut());
                break;
            case uStudio.FrameEaseType.BACK_EASEIN:
                resultAction = action.easing(easeBackIn());
                break;
            case uStudio.FrameEaseType.BACK_EASEOUT:
                resultAction = action.easing(easeBackOut());
                break;
            case uStudio.FrameEaseType.BACK_EASEINOUT:
                resultAction = action.easing(easeBackInOut());
                break;
            case uStudio.FrameEaseType.BOUNCE_EASEIN:
                resultAction = action.easing(easeBounceIn());
                break;
            case uStudio.FrameEaseType.BOUNCE_EASEOUT:
                resultAction = action.easing(easeBounceOut());
                break;
            case uStudio.FrameEaseType.BOUNCE_EASEINOUT:
                resultAction = action.easing(easeBounceInOut());
                break;
        }

        return resultAction;
    },

    /**
     * Sets the easing parameter to action frame.
     * @param parameter - */
    setEasingParameter: function(parameter: any){
        this._Parameter = [];
        for(var i=0;i<parameter.length;i++)
            this._Parameter.push(parameter[i]);
    },

    /**
     * Sets the easing type to uStudio.ActionFrame
     * @param easingType - */
    setEasingType: function(easingType: any){
        this.easingType = easingType;
    }
});

/**
 * The Cocostudio's move action frame.
 * @class * @extends uStudio.ActionFrame
 */
uStudio.ActionMoveFrame = uStudio.ActionFrame.extend(/** @lends uStudio.ActionMoveFrame# */{
    _position: null,
    /**
     * Construction of uStudio.ActionMoveFrame
     */
    ctor: function () {
        uStudio.ActionFrame.prototype.ctor.call(this);
        this._position = p(0, 0);
        this.frameType = uStudio.FRAME_TYPE_MOVE;
    },

    /**
     * Changes the move action position.
     * @param pos - * @param y - */
    setPosition: function (pos: any, y: any) {
        if (y === undefined) {
            this._position.x = pos.x;
            this._position.y = pos.y;
        } else {
            this._position.x = pos;
            this._position.y = y;
        }
    },

    /**
     * Returns the move action position.
     * @returns {Point}
     */
    getPosition: function () {
        return this._position;
    },

    /**
     * Returns the CCAction of ActionFrame.
     * @param duration - * @returns {MoveTo}
     */
    getAction: function (duration: any) {
        return this._getEasingAction(moveTo(duration, this._position));
    }
});

/**
 * The Cocostudio's scale action frame
 * @class * @extends uStudio.ActionFrame
 */
uStudio.ActionScaleFrame = uStudio.ActionFrame.extend(/** @lends uStudio.ActionScaleFrame# */{
    _scaleX: 1,
    _scaleY: 1,
    /**
     * Construction of uStudio.ActionScaleFrame
     */
    ctor: function () {
        uStudio.ActionFrame.prototype.ctor.call(this);
        this._scaleX = 1;
        this._scaleY = 1;
        this.frameType = uStudio.FRAME_TYPE_SCALE;
    },

    /**
     * Changes the scale action scaleX.
     * @param scaleX - */
    setScaleX: function (scaleX: any) {
        this._scaleX = scaleX;
    },

    /**
     * Returns the scale action scaleX.
     * @returns {number}
     */
    getScaleX: function () {
        return this._scaleX;
    },

    /**
     * Changes the scale action scaleY.
     * @param scaleY - */
    setScaleY: function (scaleY: any) {
        this._scaleY = scaleY;
    },

    /**
     * Returns the scale action scaleY.
     * @returns {number}
     */
    getScaleY: function () {
        return this._scaleY;
    },

    /**
     * Returns the action of ActionFrame.
     * @param duration - * @returns {ScaleTo}
     */
    getAction: function (duration: any) {
        return this._getEasingAction(scaleTo(duration, this._scaleX, this._scaleY));
    }
});

/**
 * The Cocostudio's rotation action frame.
 * @class * @extends uStudio.ActionFrame
 */
uStudio.ActionRotationFrame = uStudio.ActionFrame.extend(/** @lends uStudio.ActionRotationFrame# */{
    _rotation: 0,
    /**
     * Construction of uStudio.ActionRotationFrame
     */
    ctor: function () {
        uStudio.ActionFrame.prototype.ctor.call(this);
        this._rotation = 0;
        this.frameType = uStudio.FRAME_TYPE_ROTATE;
    },

    /**
     * Changes rotate action rotation.
     * @param rotation - */
    setRotation: function (rotation: any) {
        this._rotation = rotation;
    },

    /**
     * Returns the rotate action rotation.
     * @returns {number}
     */
    getRotation: function () {
        return this._rotation;
    },

    /**
     * Returns the CCAction of ActionFrame.
     * @param duration - * @param {ActionFrame} [srcFrame]
     * @returns {RotateTo}
     */
    getAction: function (duration: any, srcFrame: any) {
        if(srcFrame === undefined)
            return this._getEasingAction(rotateTo(duration, this._rotation));
        else {
            if (!(srcFrame instanceof ActionRotationFrame))
                return this.getAction(duration);
            else{
                var diffRotation = this._rotation - srcFrame._rotation;
                return this._getEasingAction(rotateBy(duration,diffRotation));
            }
        }
    }
});

/**
 * The Cocostudio's fade action frame.
 * @class * @extends uStudio.ActionFrame
 */
uStudio.ActionFadeFrame = uStudio.ActionFrame.extend(/** @lends uStudio.ActionFadeFrame# */{
    _opacity: 255,
    /**
     * Construction of uStudio.ActionFadeFrame
     */
    ctor: function () {
        uStudio.ActionFrame.prototype.ctor.call(this);
        this._opacity = 255;
        this.frameType = uStudio.FRAME_TYPE_FADE;
    },

    /**
     * Changes the fade action opacity.
     * @param opacity - */
    setOpacity: function (opacity: any) {
        this._opacity = opacity;
    },

    /**
     * Returns the fade action opacity.
     * @returns {number}
     */
    getOpacity: function () {
        return this._opacity;
    },

    /**
     * Returns a fade action with easing.
     * @param duration - * @returns {FadeTo}
     */
    getAction: function (duration: any) {
        return this._getEasingAction(fadeTo(duration, this._opacity));
    }
});

/**
 * The Cocostudio's tint action frame.
 * @class * @extends uStudio.ActionFrame
 */
uStudio.ActionTintFrame = uStudio.ActionFrame.extend(/** @lends uStudio.ActionTintFrame# */{
    _color: null,
    /**
     * Construction of uStudio.ActionTintFrame
     */
    ctor: function () {
        uStudio.ActionFrame.prototype.ctor.call(this);
        this._color = color(255, 255, 255, 255);
        this.frameType = uStudio.FRAME_TYPE_TINT;
    },

    /**
     * Changes the tint action color.
     * @param color - */
    setColor: function (color: any) {
        var locColor = this._color;
        locColor.r = color.r;
        locColor.g = color.g;
        locColor.b = color.b;
    },

    /**
     * Returns the color of tint action.
     * @returns {Color}
     */
    getColor: function () {
        var locColor = this._color;
        return color(locColor.r, locColor.g, locColor.b, locColor.a);
    },

    /**
     * Returns a tint action with easing.
     * @param duration
     * @returns {TintTo}
     */
    getAction: function (duration: any) {
        return this._getEasingAction(tintTo(duration, this._color.r, this._color.g, this._color.b));
    }
});