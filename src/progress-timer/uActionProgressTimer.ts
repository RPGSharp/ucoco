export let ProgressTo: any
export let progressTo: any
export let ProgressFromTo: any
export let progressFromTo: any
import { ActionInterval } from '../actions/uActionInterval.js'
import { log } from '../components/uDebugger.js'
import { ProgressTimer } from './uProgressTimer.js'
/**
 * Progress to percentage
 * @class * @extends ActionInterval
 * @param duration - duration in seconds
 * @param percent - * @example
 * var to = new ProgressTo(2, 100);
 */
ProgressTo = ActionInterval.extend(/** @lends ProgressTo# */{
    _to:0,
    _from:0,

	/**
	 * Creates a ProgressTo action with a duration and a percent
	 * Constructor of ProgressTo
     * @param duration - duration in seconds
     * @param percent - */
    ctor: function(duration: any, percent: any){
        ActionInterval.prototype.ctor.call(this);
        this._to = 0;
        this._from = 0;

		percent !== undefined && this.initWithDuration(duration, percent);
    },

    /** Initializes with a duration and a percent
     * @param duration - duration in seconds
     * @param percent - * @returns {Boolean}
     */
    initWithDuration:function (duration: any, percent: any) {
        if (ActionInterval.prototype.initWithDuration.call(this, duration)) {
            this._to = percent;
            return true;
        }
        return false;
    },
    /**
     * return a new ProgressTo, all the configuration is the same as the original
     * @returns {ProgressTo}
     */
    clone:function(){
        var action = new ProgressTo();
        action.initWithDuration(this._duration, this._to);
        return action;
    },
    /**
     * reverse hasn't been supported
     * @returns {null}
     */
    reverse: function(){
        log("ProgressTo.reverse(): reverse hasn't been supported.");
        return null;
    },

    /**
     * start with a target
     * @param target - */
    startWithTarget:function (target: any) {
        ActionInterval.prototype.startWithTarget.call(this, target);
        this._from = target.percentage;
    },

    /**
     * custom update
     * @param time - time in seconds
     */
    update:function (time: any) {
        if (this.target  instanceof ProgressTimer)
            this.target.percentage = this._from + (this._to - this._from) * time;
    }
});

/**
 * Creates and initializes with a duration and a percent
 * @function
 * @param duration - duration in seconds
 * @param percent - * @returns {ProgressTo}
 * @example
 * // example
 * var to = progressTo(2, 100);
 */
progressTo = function (duration: any, percent: any) {
    return new ProgressTo(duration, percent);
};
/**
 * Please use progressTo instead
 * Creates and initializes with a duration and a percent
 * @static
 * @deprecated since v3.0,please use progressTo instead.
 * @param duration - duration in seconds
 * @param percent - * @returns {ProgressTo}
 */
ProgressTo.create = progressTo;

/**
 * Progress from a percentage to another percentage
 * @class * @extends ActionInterval
 * @param duration - duration in seconds
 * @param fromPercentage - * @param toPercentage - * @example
 *  var fromTo = new ProgressFromTo(2, 100.0, 0.0);
 */
ProgressFromTo = ActionInterval.extend(/** @lends ProgressFromTo# */{
    _to:0,
    _from:0,

	/**
	 * Creates and initializes the action with a duration, a "from" percentage and a "to" percentage
	 * Constructor of ProgressFromTo
     * @param duration - duration in seconds
     * @param fromPercentage - * @param toPercentage - */
    ctor:function(duration: any, fromPercentage: any, toPercentage: any){
        ActionInterval.prototype.ctor.call(this);
        this._to = 0;
        this._from = 0;

		toPercentage !== undefined && this.initWithDuration(duration, fromPercentage, toPercentage);
    },

    /** Initializes the action with a duration, a "from" percentage and a "to" percentage
     * @param duration - duration in seconds
     * @param fromPercentage - * @param toPercentage - * @returns {Boolean}
     */
    initWithDuration:function (duration: any, fromPercentage: any, toPercentage: any) {
        if (ActionInterval.prototype.initWithDuration.call(this, duration)) {
            this._to = toPercentage;
            this._from = fromPercentage;
            return true;
        }
        return false;
    },
    /**
     * return a new ProgressTo, all the configuration is the same as the original
     * @returns {ProgressFromTo}
     */
    clone:function(){
        var action = new ProgressFromTo();
        action.initWithDuration(this._duration, this._from, this._to);
        return action;
    },

    /**
     * @returns {ActionInterval}
     */
    reverse:function () {
        return progressFromTo(this._duration, this._to, this._from);
    },

    /**
     * start with a target
     * @param target - */
    startWithTarget:function (target: any) {
        ActionInterval.prototype.startWithTarget.call(this, target);
    },

    /**
     * @param time - time in seconds
     */
    update:function (time: any) {
        if (this.target  instanceof ProgressTimer)
            this.target.percentage = this._from + (this._to - this._from) * time;
    }
});

/** Creates and initializes the action with a duration, a "from" percentage and a "to" percentage
 * @function
 * @param duration - duration in seconds
 * @param fromPercentage - * @param toPercentage - * @returns {ProgressFromTo}
 * @example
 * // example
 *  var fromTo = progressFromTo(2, 100.0, 0.0);
 */
progressFromTo = function (duration: any, fromPercentage: any, toPercentage: any) {
    return new ProgressFromTo(duration, fromPercentage, toPercentage);
};
/**
 * Creates and initializes the action with a duration, a "from" percentage and a "to" percentage
 * @static
 * @deprecated since v3.0,please use ProgressFromTo(duration, fromPercentage, toPercentage) instead.
 * @param duration - duration in seconds
 * @param fromPercentage - * @param toPercentage - * @returns {ProgressFromTo}
 */
ProgressFromTo.create = progressFromTo;
