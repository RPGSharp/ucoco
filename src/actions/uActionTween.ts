export let ActionTweenDelegate: any
export let ActionTween: any
export let actionTween: any
import { Class } from '../core/platform/uClass.js'
import { ActionInterval } from './uActionInterval.js'
/**
 *
 * @class * @extends Class
 */
ActionTweenDelegate = Class.extend(/** @lends ActionTweenDelegate */{

    /**
     * Update Tween Action.
     * @param value
     * @param key
     */
    updateTweenAction: function (value: any, key: any) {
    }
});

/**
 * ActionTween
 * ActionTween is an action that lets you update any property of an object.
 *
 * @class * @extends ActionInterval
 * @example
 * //For example, if you want to modify the "width" property of a target from 200 to 300 in 2 seconds, then:
 *  var modifyWidth = actionTween(2,"width",200,300)
 *  target.runAction(modifyWidth);
 *
 * //Another example: ScaleTo action could be rewriten using PropertyAction:
 * // scaleA and scaleB are equivalents
 * var scaleA = scaleTo(2,3);
 * var scaleB = actionTween(2,"scale",1,3);
 * @param duration - * @param key - * @param from - * @param to - */
ActionTween = ActionInterval.extend(/** @lends ActionTween */{
    key: "",
    from: 0,
    to: 0,
    delta: 0,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
     * Creates an initializes the action with the property name (key), and the from and to parameters.
     * @param duration - * @param key - * @param from - * @param to - */
    ctor: function (duration: any, key: any, from: any, to: any) {
        ActionInterval.prototype.ctor.call(this);
        this.key = "";

        to !== undefined && this.initWithDuration(duration, key, from, to);
    },

    /**
     * initializes the action with the property name (key), and the from and to parameters.
     * @param duration - * @param key - * @param from - * @param to - * @returns {Boolean}
     */
    initWithDuration: function (duration: any, key: any, from: any, to: any) {
        if (ActionInterval.prototype.initWithDuration.call(this, duration)) {
            this.key = key;
            this.to = to;
            this.from = from;
            return true;
        }
        return false;
    },

    /**
     * Start this tween with target.
     * @param target - */
    startWithTarget: function (target: any) {
        if (!target || !target.updateTweenAction)
            throw new Error("ActionTween.startWithTarget(): target must be non-null, and target must implement updateTweenAction function");
        ActionInterval.prototype.startWithTarget.call(this, target);
        this.delta = this.to - this.from;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update: function (dt: any) {
        this.target.updateTweenAction(this.to - this.delta * (1 - dt), this.key);
    },

    /**
     * returns a reversed action.
     * @returns {ActionTween}
     */
    reverse: function () {
        return new ActionTween(this.duration, this.key, this.to, this.from);
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {ActionTween}
     */
    clone: function () {
        var action = new ActionTween();
        action.initWithDuration(this._duration, this.key, this.from, this.to);
        return action;
    }
});

/**
 * Creates an initializes the action with the property name (key), and the from and to parameters.
 * @function
 * @param duration - * @param key - * @param from - * @param to - * @returns {ActionTween}
 */
actionTween = function (duration: any, key: any, from: any, to: any) {
    return new ActionTween(duration, key, from, to);
};

/**
 * Please use actionTween instead.
 * Creates an initializes the action with the property name (key), and the from and to parameters.
 * @static
 * @deprecated since v3.0 <br /> Please use actionTween instead.
 * @param duration - * @param key - * @param from - * @param to - * @returns {ActionTween}
 */
ActionTween.create = actionTween;
