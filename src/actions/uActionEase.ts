export let ActionEase: any
export let actionEase: any
export let EaseRateAction: any
export let easeRateAction: any
export let EaseIn: any
export let easeIn: any
export let EaseOut: any
export let easeOut: any
export let EaseInOut: any
export let easeInOut: any
export let EaseExponentialIn: any
export let _easeExponentialInObj: any
export let easeExponentialIn: any
export let EaseExponentialOut: any
export let _easeExponentialOutObj: any
export let easeExponentialOut: any
export let EaseExponentialInOut: any
export let _easeExponentialInOutObj: any
export let easeExponentialInOut: any
export let EaseSineIn: any
export let _easeSineInObj: any
export let easeSineIn: any
export let EaseSineOut: any
export let _easeSineOutObj: any
export let easeSineOut: any
export let EaseSineInOut: any
export let _easeSineInOutObj: any
export let easeSineInOut: any
export let EaseElastic: any
export let EaseElasticIn: any
export let _easeElasticInObj: any
export let easeElasticIn: any
export let EaseElasticOut: any
export let _easeElasticOutObj: any
export let easeElasticOut: any
export let EaseElasticInOut: any
export let easeElasticInOut: any
export let EaseBounce: any
export let EaseBounceIn: any
export let _bounceTime: any
export let _easeBounceInObj: any
export let easeBounceIn: any
export let EaseBounceOut: any
export let _easeBounceOutObj: any
export let easeBounceOut: any
export let EaseBounceInOut: any
export let _easeBounceInOutObj: any
export let easeBounceInOut: any
export let EaseBackIn: any
export let _easeBackInObj: any
export let easeBackIn: any
export let EaseBackOut: any
export let _easeBackOutObj: any
export let easeBackOut: any
export let EaseBackInOut: any
export let _easeBackInOutObj: any
export let easeBackInOut: any
export let EaseBezierAction: any
export let easeBezierAction: any
export let EaseQuadraticActionIn: any
export let _easeQuadraticActionIn: any
export let easeQuadraticActionIn: any
export let EaseQuadraticActionOut: any
export let _easeQuadraticActionOut: any
export let easeQuadraticActionOut: any
export let EaseQuadraticActionInOut: any
export let _easeQuadraticActionInOut: any
export let easeQuadraticActionInOut: any
export let EaseQuarticActionIn: any
export let _easeQuarticActionIn: any
export let easeQuarticActionIn: any
export let EaseQuarticActionOut: any
export let _easeQuarticActionOut: any
export let easeQuarticActionOut: any
export let EaseQuarticActionInOut: any
export let _easeQuarticActionInOut: any
export let easeQuarticActionInOut: any
export let EaseQuinticActionIn: any
export let _easeQuinticActionIn: any
export let easeQuinticActionIn: any
export let EaseQuinticActionOut: any
export let _easeQuinticActionOut: any
export let easeQuinticActionOut: any
export let EaseQuinticActionInOut: any
export let _easeQuinticActionInOut: any
export let easeQuinticActionInOut: any
export let EaseCircleActionIn: any
export let _easeCircleActionIn: any
export let easeCircleActionIn: any
export let EaseCircleActionOut: any
export let _easeCircleActionOut: any
export let easeCircleActionOut: any
export let EaseCircleActionInOut: any
export let _easeCircleActionInOut: any
export let easeCircleActionInOut: any
export let EaseCubicActionIn: any
export let _easeCubicActionIn: any
export let easeCubicActionIn: any
export let EaseCubicActionOut: any
export let _easeCubicActionOut: any
export let easeCubicActionOut: any
export let EaseCubicActionInOut: any
export let _easeCubicActionInOut: any
export let easeCubicActionInOut: any
import { ActionInterval } from './uActionInterval.js'
import { log } from '../components/uDebugger.js'
/**
 * Base class for Easing actions
 * @class * @extends ActionInterval
 * @param action - *
 * @deprecated since v3.0 Does not recommend the use of the base object.
 *
 * @example
 * var moveEase = new ActionEase(action);
 */
ActionEase = ActionInterval.extend(/** @lends ActionEase# */{
    _inner:null,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * creates the action of ActionEase.
	 * @param action - */
    ctor: function (action: any) {
        ActionInterval.prototype.ctor.call(this);
        action && this.initWithAction(action);
    },

    /**
     * initializes the action
     *
     * @param action - * @returns {Boolean}
     */
    initWithAction:function (action: any) {
        if(!action)
            throw new Error("ActionEase.initWithAction(): action must be non nil");

        if (this.initWithDuration(action.getDuration())) {
            this._inner = action;
            return true;
        }
        return false;
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {ActionEase}
     */
    clone:function(){
       var action = new ActionEase();
        action.initWithAction(this._inner.clone());
        return action;
    },

    /**
     * called before the action start. It will also set the target.
     *
     * @param target - */
    startWithTarget:function (target: any) {
        ActionInterval.prototype.startWithTarget.call(this, target);
        this._inner.startWithTarget(this.target);
    },

    /**
     * Stop the action.
     */
    stop:function () {
        this._inner.stop();
        ActionInterval.prototype.stop.call(this);
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        this._inner.update(dt);
    },

    /**
     * Create new action to original operation effect opposite. <br />
     * For example: <br />
     * - The action will be x coordinates of 0 move to 100. <br />
     * - The reversed action will be x of 100 move to 0.
     * - Will be rewritten
     * @returns {ActionEase}
     */
    reverse:function () {
        return new ActionEase(this._inner.reverse());
    },

    /**
     * Get inner Action.
     *
     * @returns {ActionInterval}
     */
    getInnerAction:function(){
       return this._inner;
    }
});

/**
 * creates the action of ActionEase
 *
 * @param action - * @returns {ActionEase}
 * @example
 * // example
 * var moveEase = actionEase(action);
 */
actionEase = function (action: any) {
    return new ActionEase(action);
};

/**
 * Please use actionEase instead
 * creates the action of ActionEase
 *
 * @param action - * @returns {ActionEase}
 * @static
 * @deprecated since v3.0 please use actionEase(action) instead.
 */
ActionEase.create = actionEase;

/**
 * Base class for Easing actions with rate parameters
 *
 * @class * @extends ActionEase
 * @param action - * @param rate - *
 * @deprecated since v3.0 please easeRateAction(action, 3.0);
 *
 * @example
 * //The old usage
 * EaseRateAction.create(action, 3.0);
 * //The new usage
 * var moveEaseRateAction = easeRateAction(action, 3.0);
 */
EaseRateAction = ActionEase.extend(/** @lends EaseRateAction# */{
    _rate:0,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * Creates the action with the inner action and the rate parameter.
	 * @param action - * @param rate - */
    ctor: function(action: any, rate: any){
        ActionEase.prototype.ctor.call(this);

		rate !== undefined && this.initWithAction(action, rate);
    },

    /**
     * set rate value for the actions
     * @param rate - */
    setRate:function (rate: any) {
        this._rate = rate;
    },

    /** get rate value for the actions
     * @returns {Number}
     */
    getRate:function () {
        return this._rate;
    },

    /**
     * Initializes the action with the inner action and the rate parameter
     * @param action - * @param rate - * @returns {Boolean}
     */
    initWithAction:function (action: any, rate: any) {
        if (ActionEase.prototype.initWithAction.call(this, action)) {
            this._rate = rate;
            return true;
        }
        return false;
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseRateAction}
     */
    clone:function(){
        var action = new EaseRateAction();
        action.initWithAction(this._inner.clone(), this._rate);
        return action;
    },

    /**
     * Create new action to original operation effect opposite. <br />
     * For example: <br />
     * - The action will be x coordinates of 0 move to 100. <br />
     * - The reversed action will be x of 100 move to 0.
     * - Will be rewritten
     * @returns {EaseRateAction}
     */
    reverse:function () {
        return new EaseRateAction(this._inner.reverse(), 1 / this._rate);
    }
});

/**
 * Creates the action with the inner action and the rate parameter.
 *
 * @param action - * @param rate - * @returns {EaseRateAction}
 * @example
 * // example
 * var moveEaseRateAction = easeRateAction(action, 3.0);
 */
easeRateAction = function (action: any, rate: any) {
    return new EaseRateAction(action, rate);
};

/**
 * Please use easeRateAction instead. <br />
 * Creates the action with the inner action and the rate parameter.
 *
 * @param action - * @param rate - * @returns {EaseRateAction}
 * @static
 * @deprecated since v3.0 please use easeRateAction(action, rate)
 * @example
 * //The old usage
 * EaseRateAction.create(action, 3.0);
 * //The new usage
 * var moveEaseRateAction = easeRateAction(action, 3.0);
 */
EaseRateAction.create = easeRateAction;

/**
 * EaseIn action with a rate. From slow to fast.
 *
 * @class * @extends EaseRateAction
 *
 * @deprecated since v3.0 please use action.easing(easeIn(3));
 *
 * @example
 * //The old usage
 * EaseIn.create(action, 3);
 * //The new usage
 * action.easing(easeIn(3.0));
 */
EaseIn = EaseRateAction.extend(/** @lends EaseIn# */{

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        this._inner.update(Math.pow(dt, this._rate));
    },

    /**
     * Create a easeIn action. Opposite with the original motion trajectory.
     * @returns {EaseIn}
     */
    reverse:function () {
        return new EaseIn(this._inner.reverse(), 1 / this._rate);
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseIn}
     */
    clone:function(){
        var action = new EaseIn();
        action.initWithAction(this._inner.clone(), this._rate);
        return action;
    }
});

/**
 * Creates the action with the inner action and the rate parameter. <br />
 * From slow to fast.
 *
 * @static
 * @deprecated since v3.0 <br /> Please use action.easing(easeIn(3))
 *
 * @example
 * //The old usage
 * EaseIn.create(action, 3);
 * //The new usage
 * action.easing(easeIn(3.0));
 *
 * @param action - * @param rate - * @returns {EaseIn}
 */
EaseIn.create = function (action: any, rate: any) {
    return new EaseIn(action, rate);
};

/**
 * Creates the action easing object with the rate parameter. <br />
 * From slow to fast.
 *
 * @function
 * @param rate - * @returns {Object}
 * @example
 * // example
 * action.easing(easeIn(3.0));
 */
easeIn = function (rate: any) {
    return {
        _rate: rate,
        easing: function (dt: any) {
            return Math.pow(dt, this._rate);
        },
        reverse: function(){
            return easeIn(1 / this._rate);
        }
    };
};

/**
 * EaseOut action with a rate. From fast to slow.
 *
 * @class * @extends EaseRateAction
 *
 * @deprecated since v3.0 please use action.easing(easeOut(3))
 *
 * @example
 * //The old usage
 * EaseOut.create(action, 3);
 * //The new usage
 * action.easing(easeOut(3.0));
 */
EaseOut = EaseRateAction.extend(/** @lends EaseOut# */{
    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        this._inner.update(Math.pow(dt, 1 / this._rate));
    },

    /**
     * Create a easeIn action. Opposite with the original motion trajectory.
     * @returns {EaseOut}
     */
    reverse:function () {
        return new EaseOut(this._inner.reverse(), 1 / this._rate);
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseOut}
     */
    clone:function(){
        var action = new EaseOut();
        action.initWithAction(this._inner.clone(),this._rate);
        return action;
    }
});

/**
 * Creates the action with the inner action and the rate parameter. <br />
 * From fast to slow.
 *
 * @static
 * @deprecated since v3.0 <br /> Please use easeOut instead.
 *
 * @example
 * //The old usage
 * EaseOut.create(action, 3);
 * //The new usage
 * action.easing(easeOut(3.0));
 *
 * @param action - * @param rate - * @returns {EaseOut}
 */
EaseOut.create = function (action: any, rate: any) {
    return new EaseOut(action, rate);
};

/**
 * Creates the action easing object with the rate parameter. <br />
 * From fast to slow.
 *
 * @function
 * @param rate - * @returns {Object}
 * @example
 * // example
 * action.easing(easeOut(3.0));
 */
easeOut = function (rate: any) {
    return {
        _rate: rate,
        easing: function (dt: any) {
            return Math.pow(dt, 1 / this._rate);
        },
        reverse: function(){
            return easeOut(1 / this._rate)
        }
    };
};

/**
 * EaseInOut action with a rate. <br />
 * Slow to fast then to slow.
 * @class * @extends EaseRateAction
 *
 * @deprecated since v3.0 please use action.easing(easeInOut(3.0))
 *
 * @example
 * //The old usage
 * EaseInOut.create(action, 3);
 * //The new usage
 * action.easing(easeInOut(3.0));
 */
EaseInOut = EaseRateAction.extend(/** @lends EaseInOut# */{
    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        dt *= 2;
        if (dt < 1)
            this._inner.update(0.5 * Math.pow(dt, this._rate));
        else
            this._inner.update(1.0 - 0.5 * Math.pow(2 - dt, this._rate));
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseInOut}
     */
    clone:function(){
        var action = new EaseInOut();
        action.initWithAction(this._inner.clone(), this._rate);
        return action;
    },

    /**
     * Create a EaseInOut action. Opposite with the original motion trajectory.
     * @returns {EaseInOut}
     */
    reverse:function () {
        return new EaseInOut(this._inner.reverse(), this._rate);
    }
});

/**
 * Creates the action with the inner action and the rate parameter.
 * Slow to fast then to slow.
 * @static
 * @deprecated since v3.0 <br /> Please use action.easing(easeInOut(3.0))
 *
 * @example
 * //The old usage
 * EaseInOut.create(action, 3);
 * //The new usage
 * action.easing(easeInOut(3.0));
 *
 * @param action - * @param rate - * @returns {EaseInOut}
 */
EaseInOut.create = function (action: any, rate: any) {
    return new EaseInOut(action, rate);
};

/**
 * Creates the action easing object with the rate parameter. <br />
 * Slow to fast then to slow.
 * @function
 * @param rate - * @returns {Object}
 *
 * @example
 * //The new usage
 * action.easing(easeInOut(3.0));
 */
easeInOut = function (rate: any) {
    return {
        _rate: rate,
        easing: function (dt: any) {
            dt *= 2;
            if (dt < 1)
                return 0.5 * Math.pow(dt, this._rate);
            else
                return 1.0 - 0.5 * Math.pow(2 - dt, this._rate);
        },
        reverse: function(){
            return easeInOut(this._rate);
        }
    };
};

/**
 * Ease Exponential In. Slow to Fast. <br />
 * Reference easeInExpo: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 please action.easing(easeExponentialIn())
 *
 * @example
 * //The old usage
 * EaseExponentialIn.create(action);
 * //The new usage
 * action.easing(easeExponentialIn());
 */
EaseExponentialIn = ActionEase.extend(/** @lends EaseExponentialIn# */{
    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        this._inner.update(dt === 0 ? 0 : Math.pow(2, 10 * (dt - 1)));
    },

    /**
     * Create a EaseExponentialOut action. Opposite with the original motion trajectory.
     * @returns {EaseExponentialOut}
     */
    reverse:function () {
        return new EaseExponentialOut(this._inner.reverse());
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseExponentialIn}
     */
    clone:function(){
        var action = new EaseExponentialIn();
        action.initWithAction(this._inner.clone());
        return action;
    }
});

/**
 * Creates the action easing object with the rate parameter. <br />
 * Reference easeInExpo: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @static
 * @deprecated since v3.0 <br /> Please use action.easing(easeExponentialIn())
 * @param action - * @returns {EaseExponentialIn}
 *
 * @example
 * //The old usage
 * EaseExponentialIn.create(action);
 * //The new usage
 * action.easing(easeExponentialIn());
 */
EaseExponentialIn.create = function (action: any) {
    return new EaseExponentialIn(action);
};

_easeExponentialInObj = {
    easing: function(dt: any){
        return dt === 0 ? 0 : Math.pow(2, 10 * (dt - 1));
    },
    reverse: function(){
        return _easeExponentialOutObj;
    }
};

/**
 * Creates the action easing object with the rate parameter. <br />
 * Reference easeInExpo: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @function
 * @returns {Object}
 * @example
 * // example
 * action.easing(easeExponentialIn());
 */
easeExponentialIn = function(){
    return _easeExponentialInObj;
};

/**
 * Ease Exponential Out. <br />
 * Reference easeOutExpo: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 please use action.easing(easeExponentialOut())
 *
 * @example
 * //The old usage
 * EaseExponentialOut.create(action);
 * //The new usage
 * action.easing(easeExponentialOut());
 */
EaseExponentialOut = ActionEase.extend(/** @lends EaseExponentialOut# */{
    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        this._inner.update(dt === 1 ? 1 : (-(Math.pow(2, -10 * dt)) + 1));
    },

    /**
     * Create a EaseExponentialIn action. Opposite with the original motion trajectory.
     * @returns {EaseExponentialIn}
     */
    reverse:function () {
        return new EaseExponentialIn(this._inner.reverse());
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseExponentialOut}
     */
    clone:function(){
        var action = new EaseExponentialOut();
        action.initWithAction(this._inner.clone());
        return action;
    }
});

/**
 * Creates the action easing object with the rate parameter. <br />
 * Reference easeOutExpo: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @static
 * @deprecated since v3.0 <br /> Please use action.easing(easeExponentialOut())
 * @param action - * @returns {Object}
 *
 * @example
 * //The old usage
 * EaseExponentialOut.create(action);
 * //The new usage
 * action.easing(easeExponentialOut());
 */
EaseExponentialOut.create = function (action: any) {
    return new EaseExponentialOut(action);
};

_easeExponentialOutObj = {
    easing: function(dt: any){
        return dt === 1 ? 1 : (-(Math.pow(2, -10 * dt)) + 1);
    },
    reverse: function(){
        return _easeExponentialInObj;
    }
};

/**
 * creates the action easing object. <br />
 * Reference easeOutExpo: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 *
 * @returns {Object}
 * @example
 * // example
 * action.easing(easeExponentialOut());
 */
easeExponentialOut = function(){
    return _easeExponentialOutObj;
};

/**
 * Ease Exponential InOut. <br />
 * Reference easeInOutExpo: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 *
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 please use action.easing(easeExponentialInOut)
 *
 * @example
 * //The old usage
 * EaseExponentialInOut.create(action);
 * //The new usage
 * action.easing(easeExponentialInOut());
 */
EaseExponentialInOut = ActionEase.extend(/** @lends EaseExponentialInOut# */{
    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        if( dt !== 1 && dt !== 0) {
            dt *= 2;
            if (dt < 1)
                dt = 0.5 * Math.pow(2, 10 * (dt - 1));
            else
                dt = 0.5 * (-Math.pow(2, -10 * (dt - 1)) + 2);
        }
        this._inner.update(dt);
    },

    /**
     * Create a EaseExponentialInOut action. Opposite with the original motion trajectory.
     * @returns {EaseExponentialInOut}
     */
    reverse:function () {
        return new EaseExponentialInOut(this._inner.reverse());
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseExponentialInOut}
     */
    clone:function(){
        var action = new EaseExponentialInOut();
        action.initWithAction(this._inner.clone());
        return action;
    }
});

/**
 * creates an EaseExponentialInOut action. <br />
 * Reference easeInOutExpo: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @static
 * @deprecated since v3.0 <br /> Please use action.easing(easeExponentialInOut)
 * @param action - * @returns {EaseExponentialInOut}
 *
 * @example
 * //The old usage
 * EaseExponentialInOut.create(action);
 * //The new usage
 * action.easing(easeExponentialInOut());
 */
EaseExponentialInOut.create = function (action: any) {
    return new EaseExponentialInOut(action);
};

_easeExponentialInOutObj = {
    easing: function(dt: any){
        if( dt !== 1 && dt !== 0) {
            dt *= 2;
            if (dt < 1)
                return 0.5 * Math.pow(2, 10 * (dt - 1));
            else
                return 0.5 * (-Math.pow(2, -10 * (dt - 1)) + 2);
        }
        return dt;
    },
    reverse: function(){
        return _easeExponentialInOutObj;
    }
};

/**
 * creates an EaseExponentialInOut action easing object. <br />
 * Reference easeInOutExpo: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @function
 * @returns {Object}
 * @example
 * // example
 * action.easing(easeExponentialInOut());
 */
easeExponentialInOut = function(){
    return _easeExponentialInOutObj;
};

/**
 * Ease Sine In. <br />
 * Reference easeInSine: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 please use action.easing(easeSineIn())
 *
 * @example
 * //The old usage
 * EaseSineIn.create(action);
 * //The new usage
 * action.easing(easeSineIn());
 */
EaseSineIn = ActionEase.extend(/** @lends EaseSineIn# */{
    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        dt = dt===0 || dt===1 ? dt : -1 * Math.cos(dt * Math.PI / 2) + 1;
        this._inner.update(dt);
    },

    /**
     * Create a EaseSineOut action. Opposite with the original motion trajectory.
     * @returns {EaseSineOut}
     */
    reverse:function () {
        return new EaseSineOut(this._inner.reverse());
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseSineIn}
     */
    clone:function(){
        var action = new EaseSineIn();
        action.initWithAction(this._inner.clone());
        return action;
    }
});

/**
 * creates an EaseSineIn action. <br />
 * Reference easeInSine: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @static
 * @deprecated since v3.0 <br /> Please use action.easing(easeSineIn())
 * @param action - * @returns {EaseSineIn}
 *
 * @example
 * //The old usage
 * EaseSineIn.create(action);
 * //The new usage
 * action.easing(easeSineIn());
 */
EaseSineIn.create = function (action: any) {
    return new EaseSineIn(action);
};

_easeSineInObj = {
    easing: function(dt: any){
        return (dt===0 || dt===1) ? dt : -1 * Math.cos(dt * Math.PI / 2) + 1;
    },
    reverse: function(){
        return _easeSineOutObj;
    }
};
/**
 * creates an EaseSineIn action. <br />
 * Reference easeInSine: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @function
 * @returns {Object}
 * @example
 * // example
 * action.easing(easeSineIn());
 */
easeSineIn = function(){
    return _easeSineInObj;
};

/**
 * Ease Sine Out. <br />
 * Reference easeOutSine: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 please use action.easing(easeSineOut())
 *
 * @example
 * //The old usage
 * EaseSineOut.create(action);
 * //The new usage
 * action.easing(easeSineOut());
 */
EaseSineOut = ActionEase.extend(/** @lends EaseSineOut# */{
    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        dt = dt===0 || dt===1 ? dt : Math.sin(dt * Math.PI / 2);
        this._inner.update(dt);
    },

    /**
     * Create a EaseSineIn action. Opposite with the original motion trajectory.
     * @returns {EaseSineIn}
     */
    reverse:function () {
        return new EaseSineIn(this._inner.reverse());
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseSineOut}
     */
    clone:function(){
        var action = new EaseSineOut();
        action.initWithAction(this._inner.clone());
        return action;
    }
});

/**
 * Creates an EaseSineOut action. <br />
 * Reference easeOutSine: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @static
 * @deprecated since v3.0 <br /> Please use action.easing(easeSineOut())
 * @param action - * @returns {EaseSineOut}
 *
 * @example
 * //The old usage
 * EaseSineOut.create(action);
 * //The new usage
 * action.easing(easeSineOut());
 */
EaseSineOut.create = function (action: any) {
    return new EaseSineOut(action);
};

_easeSineOutObj = {
    easing: function(dt: any){
        return (dt===0 || dt===1) ? dt : Math.sin(dt * Math.PI / 2);
    },
    reverse: function(){
        return _easeSineInObj;
    }
};

/**
 * Creates an EaseSineOut action easing object. <br />
 * Reference easeOutSine: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @function
 * @returns {Object}
 * @example
 * // example
 * action.easing(easeSineOut());
 */
easeSineOut = function(){
    return _easeSineOutObj;
};

/**
 * Ease Sine InOut. <br />
 * Reference easeInOutSine: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 please use action.easing(easeSineInOut())
 *
 * @example
 * //The old usage
 * EaseSineInOut.create(action);
 * //The new usage
 * action.easing(easeSineInOut());
 */
EaseSineInOut = ActionEase.extend(/** @lends EaseSineInOut# */{
    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        dt = dt===0 || dt===1 ? dt : -0.5 * (Math.cos(Math.PI * dt) - 1);
        this._inner.update(dt);
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseSineInOut}
     */
    clone:function(){
        var action = new EaseSineInOut();
        action.initWithAction(this._inner.clone());
        return action;
    },

    /**
     * Create a EaseSineInOut action. Opposite with the original motion trajectory.
     * @returns {EaseSineInOut}
     */
    reverse:function () {
        return new EaseSineInOut(this._inner.reverse());
    }
});

/**
 * Creates the action. <br />
 * Reference easeInOutSine: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @static
 * @param action - * @returns {EaseSineInOut}
 * @deprecated since v3.0 <br /> Please use action.easing(easeSineInOut())
 *
 * @example
 * //The old usage
 * EaseSineInOut.create(action);
 * //The new usage
 * action.easing(easeSineInOut());
 */
EaseSineInOut.create = function (action: any) {
    return new EaseSineInOut(action);
};

_easeSineInOutObj = {
    easing: function(dt: any){
        return (dt === 0 || dt === 1) ? dt : -0.5 * (Math.cos(Math.PI * dt) - 1);
    },
    reverse: function(){
        return _easeSineInOutObj;
    }
};

/**
 * creates the action easing object. <br />
 * Reference easeInOutSine: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @returns {Object}
 * @example
 * // example
 * action.easing(easeSineInOut());
 */
easeSineInOut = function(){
    return _easeSineInOutObj;
};

/**
 * Ease Elastic abstract class.
 * @class * @extends ActionEase
 * @param action - * @param {Number} [period=0.3]
 *
 * @deprecated since v3.0 Does not recommend the use of the base object.
 */
EaseElastic = ActionEase.extend(/** @lends EaseElastic# */{
    _period: 0.3,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
     * Creates the action with the inner action and the period in radians (default is 0.3).
	 * @param action - * @param {Number} [period=0.3]
	 */
    ctor:function(action: any, period: any){
        ActionEase.prototype.ctor.call(this);

		action && this.initWithAction(action, period);
    },

    /**
     * get period of the wave in radians. default is 0.3
     * @returns {Number}
     */
    getPeriod:function () {
        return this._period;
    },

    /**
     * set period of the wave in radians.
     * @param period - */
    setPeriod:function (period: any) {
        this._period = period;
    },

    /**
     * Initializes the action with the inner action and the period in radians (default is 0.3)
     * @param action - * @param {Number} [period=0.3]
     * @returns {Boolean}
     */
    initWithAction:function (action: any, period: any) {
        ActionEase.prototype.initWithAction.call(this, action);
        this._period = (period == null) ? 0.3 : period;
        return true;
    },

    /**
     * Create a action. Opposite with the original motion trajectory. <br />
     * Will be overwrite.
     * @returns {?Action}
     */
    reverse:function () {
        log("EaseElastic.reverse(): it should be overridden in subclass.");
        return null;
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseElastic}
     */
    clone:function(){
        var action = new EaseElastic();
        action.initWithAction(this._inner.clone(), this._period);
        return action;
    }
});

/**
 * Creates the action with the inner action and the period in radians (default is 0.3).
 * @static
 * @deprecated since v3.0 Does not recommend the use of the base object.
 * @param action - * @param {Number} [period=0.3]
 * @returns {EaseElastic}
 */
EaseElastic.create = function (action: any, period: any) {
    return new EaseElastic(action, period);
};

/**
 * Ease Elastic In action. <br />
 * Reference easeInElastic: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @warning This action doesn't use a bijective function. Actions like Sequence might have an unexpected result when used with this action.
 * @class * @extends EaseElastic
 *
 * @deprecated since v3.0 please use action.easing(easeElasticIn())
 *
 * @example
 * //The old usage
 * EaseElasticIn.create(action, period);
 * //The new usage
 * action.easing(easeElasticIn(period));
 */
EaseElasticIn = EaseElastic.extend(/** @lends EaseElasticIn# */{
    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        var newT = 0;
        if (dt === 0 || dt === 1) {
            newT = dt;
        } else {
            var s = this._period / 4;
            dt = dt - 1;
            newT = -Math.pow(2, 10 * dt) * Math.sin((dt - s) * Math.PI * 2 / this._period);
        }
        this._inner.update(newT);
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseElasticOut}
     */
    reverse:function () {
        return new EaseElasticOut(this._inner.reverse(), this._period);
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseElasticIn}
     */
    clone:function(){
        var action = new EaseElasticIn();
        action.initWithAction(this._inner.clone(), this._period);
        return action;
    }
});

/**
 * Creates the action with the inner action and the period in radians (default is 0.3). <br />
 * Reference easeInElastic: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @deprecated since v3.0 <br /> Please use action.easing(easeElasticIn(period))
 *
 * @example
 * //The old usage
 * EaseElasticIn.create(action, period);
 * //The new usage
 * action.easing(easeElasticIn(period));
 *
 * @param action - * @param {Number} [period=0.3]
 * @returns {EaseElasticIn}
 */
EaseElasticIn.create = function (action: any, period: any) {
    return new EaseElasticIn(action, period);
};

//default ease elastic in object (period = 0.3)
_easeElasticInObj = {
   easing:function(dt: any){
       if (dt === 0 || dt === 1)
           return dt;
       dt = dt - 1;
       return -Math.pow(2, 10 * dt) * Math.sin((dt - (0.3 / 4)) * Math.PI * 2 / 0.3);
   },
    reverse:function(){
        return _easeElasticOutObj;
    }
};

/**
 * Creates the action easing obejct with the period in radians (default is 0.3). <br />
 * Reference easeInElastic: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @function
 * @param {Number} [period=0.3]
 * @returns {Object}
 * @example
 * // example
 * action.easing(easeElasticIn(3.0));
 */
easeElasticIn = function (period: any) {
    if(period && period !== 0.3){
        return {
            _period: period,
            easing: function (dt: any) {
                if (dt === 0 || dt === 1)
                    return dt;
                dt = dt - 1;
                return -Math.pow(2, 10 * dt) * Math.sin((dt - (this._period / 4)) * Math.PI * 2 / this._period);
            },
            reverse:function () {
                return easeElasticOut(this._period);
            }
        };
    }
    return _easeElasticInObj;
};

/**
 * Ease Elastic Out action. <br />
 * Reference easeOutElastic: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @warning This action doesn't use a bijective function. Actions like Sequence might have an unexpected result when used with this action.
 * @class * @extends EaseElastic
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeElasticOut(period))
 *
 * @example
 * //The old usage
 * EaseElasticOut.create(action, period);
 * //The new usage
 * action.easing(easeElasticOut(period));
 */
EaseElasticOut = EaseElastic.extend(/** @lends EaseElasticOut# */{
    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        var newT = 0;
        if (dt === 0 || dt === 1) {
            newT = dt;
        } else {
            var s = this._period / 4;
            newT = Math.pow(2, -10 * dt) * Math.sin((dt - s) * Math.PI * 2 / this._period) + 1;
        }

        this._inner.update(newT);
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseElasticIn}
     */
    reverse:function () {
        return new EaseElasticIn(this._inner.reverse(), this._period);
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseElasticOut}
     */
    clone:function(){
        var action = new EaseElasticOut();
        action.initWithAction(this._inner.clone(), this._period);
        return action;
    }
});

/**
 * Creates the action with the inner action and the period in radians (default is 0.3). <br />
 * Reference easeOutElastic: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @deprecated since v3.0 <br /> Please use action.easing(easeElasticOut(period))
 * @param action - * @param {Number} [period=0.3]
 * @returns {EaseElasticOut}
 *
 * @example
 * //The old usage
 * EaseElasticOut.create(action, period);
 * //The new usage
 * action.easing(easeElasticOut(period));
 */
EaseElasticOut.create = function (action: any, period: any) {
    return new EaseElasticOut(action, period);
};

//default ease elastic out object (period = 0.3)
_easeElasticOutObj = {
    easing: function (dt: any) {
        return (dt === 0 || dt === 1) ? dt : Math.pow(2, -10 * dt) * Math.sin((dt - (0.3 / 4)) * Math.PI * 2 / 0.3) + 1;
    },
    reverse:function(){
        return _easeElasticInObj;
    }
};
/**
 * Creates the action easing object with the period in radians (default is 0.3). <br />
 * Reference easeOutElastic: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @function
 * @param {Number} [period=0.3]
 * @returns {Object}
 * @example
 * // example
 * action.easing(easeElasticOut(3.0));
 */
easeElasticOut = function (period: any) {
    if(period && period !== 0.3){
        return {
            _period: period,
            easing: function (dt: any) {
                return (dt === 0 || dt === 1) ? dt : Math.pow(2, -10 * dt) * Math.sin((dt - (this._period / 4)) * Math.PI * 2 / this._period) + 1;
            },
            reverse:function(){
                return easeElasticIn(this._period);
            }
        };
    }
    return _easeElasticOutObj;
};

/**
 * Ease Elastic InOut action. <br />
 * Reference easeInOutElastic: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @warning This action doesn't use a bijective function. Actions like Sequence might have an unexpected result when used with this action.
 * @class * @extends EaseElastic
 *
 * @deprecated since v3.0 please use action.easing(easeElasticInOut())
 *
 * @example
 * //The old usage
 * EaseElasticInOut.create(action, period);
 * //The new usage
 * action.easing(easeElasticInOut(period));
 */
EaseElasticInOut = EaseElastic.extend(/** @lends EaseElasticInOut# */{
    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        var newT = 0;
        var locPeriod = this._period;
        if (dt === 0 || dt === 1) {
            newT = dt;
        } else {
            dt = dt * 2;
            if (!locPeriod)
                locPeriod = this._period = 0.3 * 1.5;

            var s = locPeriod / 4;
            dt = dt - 1;
            if (dt < 0)
                newT = -0.5 * Math.pow(2, 10 * dt) * Math.sin((dt - s) * Math.PI * 2 / locPeriod);
            else
                newT = Math.pow(2, -10 * dt) * Math.sin((dt - s) * Math.PI * 2 / locPeriod) * 0.5 + 1;
        }
        this._inner.update(newT);
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseElasticInOut}
     */
    reverse:function () {
        return new EaseElasticInOut(this._inner.reverse(), this._period);
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseElasticInOut}
     */
    clone:function(){
        var action = new EaseElasticInOut();
        action.initWithAction(this._inner.clone(), this._period);
        return action;
    }
});

/**
 * Creates the action with the inner action and the period in radians (default is 0.3). <br />
 * Reference easeInOutElastic: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @deprecated since v3.0 <br /> Please use action.easing(easeElasticInOut(period))
 * @param action - * @param {Number} [period=0.3]
 * @returns {EaseElasticInOut}
 *
 * @example
 * //The old usage
 * EaseElasticInOut.create(action, period);
 * //The new usage
 * action.easing(easeElasticInOut(period));
 */
EaseElasticInOut.create = function (action: any, period: any) {
    return new EaseElasticInOut(action, period);
};

/**
 * Creates the action easing object with the period in radians (default is 0.3). <br />
 * Reference easeInOutElastic: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @function
 * @param {Number} [period=0.3]
 * @returns {Object}
 * @example
 * // example
 * action.easing(easeElasticInOut(3.0));
 */
easeElasticInOut = function (period: any) {
    period = period || 0.3;
    return {
        _period: period,
        easing: function (dt: any) {
            var newT = 0;
            var locPeriod = this._period;
            if (dt === 0 || dt === 1) {
                newT = dt;
            } else {
                dt = dt * 2;
                if (!locPeriod)
                    locPeriod = this._period = 0.3 * 1.5;
                var s = locPeriod / 4;
                dt = dt - 1;
                if (dt < 0)
                    newT = -0.5 * Math.pow(2, 10 * dt) * Math.sin((dt - s) * Math.PI * 2 / locPeriod);
                else
                    newT = Math.pow(2, -10 * dt) * Math.sin((dt - s) * Math.PI * 2 / locPeriod) * 0.5 + 1;
            }
            return newT;
        },
        reverse: function(){
            return easeElasticInOut(this._period);
        }
    };
};

/**
 * EaseBounce abstract class.
 *
 * @deprecated since v3.0 Does not recommend the use of the base object.
 *
 * @class * @extends ActionEase
 */
EaseBounce = ActionEase.extend(/** @lends EaseBounce# */{
    /**
     * @param time1 - * @returns {Number}
     */
    bounceTime:function (time1: any) {
        if (time1 < 1 / 2.75) {
            return 7.5625 * time1 * time1;
        } else if (time1 < 2 / 2.75) {
            time1 -= 1.5 / 2.75;
            return 7.5625 * time1 * time1 + 0.75;
        } else if (time1 < 2.5 / 2.75) {
            time1 -= 2.25 / 2.75;
            return 7.5625 * time1 * time1 + 0.9375;
        }

        time1 -= 2.625 / 2.75;
        return 7.5625 * time1 * time1 + 0.984375;
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseBounce}
     */
    clone:function(){
        var action = new EaseBounce();
        action.initWithAction(this._inner.clone());
        return action;
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseBounce}
     */
    reverse:function () {
        return new EaseBounce(this._inner.reverse());
    }
});

/**
 * Creates an ease bounce action.
 * @static
 * @deprecated since v3.0 Does not recommend the use of the base object.
 * @param action - * @returns {EaseBounce}
 */
EaseBounce.create = function (action: any) {
    return new EaseBounce(action);
};

/**
 * EaseBounceIn action. <br />
 * Eased bounce effect at the beginning.
 * @warning This action doesn't use a bijective function. Actions like Sequence might have an unexpected result when used with this action.
 * @class * @extends EaseBounce
 *
 * @deprecated since v3.0 please use action.easing(easeBounceIn())
 *
 * @example
 * //The old usage
 * EaseBounceIn.create(action);
 * //The new usage
 * action.easing(easeBounceIn());
 */
EaseBounceIn = EaseBounce.extend(/** @lends EaseBounceIn# */{
    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        var newT = 1 - this.bounceTime(1 - dt);
        this._inner.update(newT);
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseBounceOut}
     */
    reverse:function () {
        return new EaseBounceOut(this._inner.reverse());
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseBounceIn}
     */
    clone:function(){
        var action = new EaseBounceIn();
        action.initWithAction(this._inner.clone());
        return action;
    }
});

/**
 * Creates the action. <br />
 * Eased bounce effect at the beginning.
 * @static
 * @deprecated since v3.0 <br /> Please use action.easing(easeBounceIn())
 * @param action - * @returns {EaseBounceIn}
 *
 * @example
 * //The old usage
 * EaseBounceIn.create(action);
 * //The new usage
 * action.easing(easeBounceIn());
 */
EaseBounceIn.create = function (action: any) {
    return new EaseBounceIn(action);
};

_bounceTime = function (time1: any) {
    if (time1 < 1 / 2.75) {
        return 7.5625 * time1 * time1;
    } else if (time1 < 2 / 2.75) {
        time1 -= 1.5 / 2.75;
        return 7.5625 * time1 * time1 + 0.75;
    } else if (time1 < 2.5 / 2.75) {
        time1 -= 2.25 / 2.75;
        return 7.5625 * time1 * time1 + 0.9375;
    }

    time1 -= 2.625 / 2.75;
    return 7.5625 * time1 * time1 + 0.984375;
};

_easeBounceInObj = {
    easing: function(dt: any){
        return 1 - _bounceTime(1 - dt);
    },
    reverse: function(){
        return _easeBounceOutObj;
    }
};

/**
 * Creates the action easing object. <br />
 * Eased bounce effect at the beginning.
 * @function
 * @returns {Object}
 * @example
 * // example
 * action.easing(easeBounceIn());
 */
easeBounceIn = function(){
    return _easeBounceInObj;
};

/**
 * EaseBounceOut action. <br />
 * Eased bounce effect at the ending.
 * @warning This action doesn't use a bijective function. Actions like Sequence might have an unexpected result when used with this action.
 * @class * @extends EaseBounce
 *
 * @deprecated since v3.0 please use action.easing(easeBounceOut())
 *
 * @example
 * //The old usage
 * EaseBounceOut.create(action);
 * //The new usage
 * action.easing(easeBounceOut());
 */
EaseBounceOut = EaseBounce.extend(/** @lends EaseBounceOut# */{
    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        var newT = this.bounceTime(dt);
        this._inner.update(newT);
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseBounceIn}
     */
    reverse:function () {
        return new EaseBounceIn(this._inner.reverse());
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseBounceOut}
     */
    clone:function(){
        var action = new EaseBounceOut();
        action.initWithAction(this._inner.clone());
        return action;
    }
});

/**
 * Creates the action. <br />
 * Eased bounce effect at the ending.
 * @static
 * @deprecated since v3.0 please use action.easing(easeBounceOut())
 * @param action - * @returns {EaseBounceOut}
 *
 * @example
 * //The old usage
 * EaseBounceOut.create(action);
 * //The new usage
 * action.easing(easeBounceOut());
 */
EaseBounceOut.create = function (action: any) {
    return new EaseBounceOut(action);
};

_easeBounceOutObj = {
    easing: function(dt: any){
        return _bounceTime(dt);
    },
    reverse:function () {
        return _easeBounceInObj;
    }
};

/**
 * Creates the action easing object. <br />
 * Eased bounce effect at the ending.
 * @function
 * @returns {Object}
 * @example
 * // example
 * action.easing(easeBounceOut());
 */
easeBounceOut = function(){
    return _easeBounceOutObj;
};

/**
 * EaseBounceInOut action. <br />
 * Eased bounce effect at the beginning and ending.
 * @warning This action doesn't use a bijective function. Actions like Sequence might have an unexpected result when used with this action.
 * @class * @extends EaseBounce
 *
 * @deprecated since v3.0 <br /> Please use acton.easing(easeBounceInOut())
 *
 * @example
 * //The old usage
 * EaseBounceInOut.create(action);
 * //The new usage
 * action.easing(easeBounceInOut());
 */
EaseBounceInOut = EaseBounce.extend(/** @lends EaseBounceInOut# */{
    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        var newT = 0;
        if (dt < 0.5) {
            dt = dt * 2;
            newT = (1 - this.bounceTime(1 - dt)) * 0.5;
        } else {
            newT = this.bounceTime(dt * 2 - 1) * 0.5 + 0.5;
        }
        this._inner.update(newT);
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseBounceInOut}
     */
    clone:function(){
        var action = new EaseBounceInOut();
        action.initWithAction(this._inner.clone());
        return action;
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseBounceInOut}
     */
    reverse:function () {
        return new EaseBounceInOut(this._inner.reverse());
    }
});

/**
 * Creates the action. <br />
 * Eased bounce effect at the beginning and ending.
 * @static
 * @deprecated since v3.0 <br /> Please use action.easing(easeBounceInOut())
 * @param action - * @returns {EaseBounceInOut}
 *
 * @example
 * //The old usage
 * EaseBounceInOut.create(action);
 * //The new usage
 * action.easing(easeBounceInOut());
 */
EaseBounceInOut.create = function (action: any) {
    return new EaseBounceInOut(action);
};

_easeBounceInOutObj = {
    easing: function (time1: any) {
        var newT: any;
        if (time1 < 0.5) {
            time1 = time1 * 2;
            newT = (1 - _bounceTime(1 - time1)) * 0.5;
        } else {
            newT = _bounceTime(time1 * 2 - 1) * 0.5 + 0.5;
        }
        return newT;
    },
    reverse: function(){
        return _easeBounceInOutObj;
    }
};

/**
 * Creates the action easing object. <br />
 * Eased bounce effect at the beginning and ending.
 * @function
 * @returns {Object}
 * @example
 * // example
 * action.easing(easeBounceInOut());
 */
easeBounceInOut = function(){
    return _easeBounceInOutObj;
};

/**
 * EaseBackIn action. <br />
 * In the opposite direction to move slowly, and then accelerated to the right direction.
 * @warning This action doesn't use a bijective function. Actions like Sequence might have an unexpected result when used with this action.
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 please use action.easing(easeBackIn())
 *
 * @example
 * //The old usage
 * EaseBackIn.create(action);
 * //The new usage
 * action.easing(easeBackIn());
 */
EaseBackIn = ActionEase.extend(/** @lends EaseBackIn# */{
    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        var overshoot = 1.70158;
        dt = dt===0 || dt===1 ? dt : dt * dt * ((overshoot + 1) * dt - overshoot);
        this._inner.update(dt);
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseBackOut}
     */
    reverse:function () {
        return new EaseBackOut(this._inner.reverse());
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseBackIn}
     */
    clone:function(){
        var action = new EaseBackIn();
        action.initWithAction(this._inner.clone());
        return action;
    }
});


/**
 * Creates the EaseBackIn. <br />
 * In the opposite direction to move slowly, and then accelerated to the right direction.
 * @static
 * @deprecated since v3.0 <br /> Please use action.easing(easeBackIn())
 * @param action - * @returns {EaseBackIn}
 *
 * @example
 * //The old usage
 * EaseBackIn.create(action);
 * //The new usage
 * action.easing(easeBackIn());
 */
EaseBackIn.create = function (action: any) {
    return new EaseBackIn(action);
};

_easeBackInObj = {
    easing: function (time1: any) {
        var overshoot = 1.70158;
        return (time1===0 || time1===1) ? time1 : time1 * time1 * ((overshoot + 1) * time1 - overshoot);
    },
    reverse: function(){
        return _easeBackOutObj;
    }
};

/**
 * Creates the action easing object. <br />
 * In the opposite direction to move slowly, and then accelerated to the right direction.
 * @function
 * @returns {Object}
 * @example
 * // example
 * action.easing(easeBackIn());
 */
easeBackIn = function(){
    return _easeBackInObj;
};

/**
 * EaseBackOut action. <br />
 * Fast moving more than the finish, and then slowly back to the finish.
 * @warning This action doesn't use a bijective function. Actions like Sequence might have an unexpected result when used with this action.
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 please use action.easing(easeBackOut());
 *
 * @example
 * //The old usage
 * EaseBackOut.create(action);
 * //The new usage
 * action.easing(easeBackOut());
 */
EaseBackOut = ActionEase.extend(/** @lends EaseBackOut# */{
    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        var overshoot = 1.70158;
        dt = dt - 1;
        this._inner.update(dt * dt * ((overshoot + 1) * dt + overshoot) + 1);
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseBackIn}
     */
    reverse:function () {
        return new EaseBackIn(this._inner.reverse());
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseBackOut}
     */
    clone:function(){
        var action = new EaseBackOut();
        action.initWithAction(this._inner.clone());
        return action;
    }
});

/**
 * Creates the action. <br />
 * Fast moving more than the finish, and then slowly back to the finish.
 * @static
 * @deprecated since v3.0 <br /> Please use action.easing(easeBackOut());
 * @param action - * @returns {EaseBackOut}
 *
 * @example
 * //The old usage
 * EaseBackOut.create(action);
 * //The new usage
 * action.easing(easeBackOut());
 */
EaseBackOut.create = function (action: any) {
    return new EaseBackOut(action);
};

_easeBackOutObj = {
    easing: function (time1: any) {
        var overshoot = 1.70158;
        time1 = time1 - 1;
        return time1 * time1 * ((overshoot + 1) * time1 + overshoot) + 1;
    },
    reverse: function(){
        return _easeBackInObj;
    }
};

/**
 * Creates the action easing object. <br />
 * Fast moving more than the finish, and then slowly back to the finish.
 * @function
 * @returns {Object}
 * @example
 * // example
 * action.easing(easeBackOut());
 */
easeBackOut = function(){
    return _easeBackOutObj;
};

/**
 * EaseBackInOut action. <br />
 * Beginning of EaseBackIn. Ending of EaseBackOut.
 * @warning This action doesn't use a bijective function. Actions like Sequence might have an unexpected result when used with this action.
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeBackInOut())
 *
 * @example
 * //The old usage
 * EaseBackInOut.create(action);
 * //The new usage
 * action.easing(easeBackInOut());
 */
EaseBackInOut = ActionEase.extend(/** @lends EaseBackInOut# */{
    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        var overshoot = 1.70158 * 1.525;
        dt = dt * 2;
        if (dt < 1) {
            this._inner.update((dt * dt * ((overshoot + 1) * dt - overshoot)) / 2);
        } else {
            dt = dt - 2;
            this._inner.update((dt * dt * ((overshoot + 1) * dt + overshoot)) / 2 + 1);
        }
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseBackInOut}
     */
    clone:function(){
        var action = new EaseBackInOut();
        action.initWithAction(this._inner.clone());
        return action;
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseBackInOut}
     */
    reverse:function () {
        return new EaseBackInOut(this._inner.reverse());
    }
});


/**
 * Creates the action. <br />
 * Beginning of EaseBackIn. Ending of EaseBackOut.
 * @static
 * @param action - * @returns {EaseBackInOut}
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeBackInOut())
 *
 * @example
 * //The old usage
 * EaseBackInOut.create(action);
 * //The new usage
 * action.easing(easeBackInOut());
 */
EaseBackInOut.create = function (action: any) {
    return new EaseBackInOut(action);
};

_easeBackInOutObj = {
    easing: function (time1: any) {
        var overshoot = 1.70158 * 1.525;
        time1 = time1 * 2;
        if (time1 < 1) {
            return (time1 * time1 * ((overshoot + 1) * time1 - overshoot)) / 2;
        } else {
            time1 = time1 - 2;
            return (time1 * time1 * ((overshoot + 1) * time1 + overshoot)) / 2 + 1;
        }
    },
    reverse: function(){
        return _easeBackInOutObj;
    }
};

/**
 * Creates the action easing object. <br />
 * Beginning of EaseBackIn. Ending of EaseBackOut.
 * @function
 * @returns {Object}
 * @example
 * // example
 * action.easing(easeBackInOut());
 */
easeBackInOut = function(){
    return _easeBackInOutObj;
};

/**
 * EaseBezierAction action. <br />
 * Manually set a 4 order Bessel curve. <br />
 * According to the set point, calculate the trajectory.
 * @class * @extends ActionEase
 * @param action - *
 * @deprecated since v3.0 <br /> Please use action.easing(easeBezierAction())
 *
 * @example
 * //The old usage
 * var action = EaseBezierAction.create(action);
 * action.setBezierParamer(0.5, 0.5, 1.0, 1.0);
 * //The new usage
 * action.easing(easeBezierAction(0.5, 0.5, 1.0, 1.0));
 */
EaseBezierAction = ActionEase.extend(/** @lends EaseBezierAction# */{

    _p0: null,
    _p1: null,
    _p2: null,
    _p3: null,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
     * Initialization requires the application of Bessel curve of action.
     * @param action - */
    ctor: function(action: any){
        ActionEase.prototype.ctor.call(this, action);
    },

    _updateTime: function(a: any, b: any, c: any, d: any, t: any){
        return (Math.pow(1-t,3) * a + 3*t*(Math.pow(1-t,2))*b + 3*Math.pow(t,2)*(1-t)*c + Math.pow(t,3)*d );
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update: function(dt: any){
        var t = this._updateTime(this._p0, this._p1, this._p2, this._p3, dt);
        this._inner.update(t);
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseBezierAction}
     */
    clone: function(){
        var action = new EaseBezierAction();
        action.initWithAction(this._inner.clone());
        action.setBezierParamer(this._p0, this._p1, this._p2, this._p3);
        return action;
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseBezierAction}
     */
    reverse: function(){
        var action = new EaseBezierAction(this._inner.reverse());
        action.setBezierParamer(this._p3, this._p2, this._p1, this._p0);
        return action;
    },

    /**
     * Set of 4 reference point
     * @param p0
     * @param p1
     * @param p2
     * @param p3
     */
    setBezierParamer: function(p0: any, p1: any, p2: any, p3: any){
        this._p0 = p0 || 0;
        this._p1 = p1 || 0;
        this._p2 = p2 || 0;
        this._p3 = p3 || 0;
    }
});

/**
 * Creates the action. <br />
 * After creating the EaseBezierAction, also need to manually call setBezierParamer. <br />
 * According to the set point, calculate the trajectory.
 * @static
 * @param action
 * @returns {EaseBezierAction}
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeBezierAction())
 *
 * @example
 * //The old usage
 * var action = EaseBezierAction.create(action);
 * action.setBezierParamer(0.5, 0.5, 1.0, 1.0);
 * //The new usage
 * action.easing(easeBezierAction(0.5, 0.5, 1.0, 1.0));
 */
EaseBezierAction.create = function(action: any){
    return new EaseBezierAction(action);
};

/**
 * Creates the action easing object. <br />
 * Into the 4 reference point. <br />
 * To calculate the motion curve.
 * @param p0 - The first bezier parameter
 * @param p1 - The second bezier parameter
 * @param p2 - The third bezier parameter
 * @param p3 - The fourth bezier parameter
 * @returns {Object}
 * @example
 * // example
 * action.easing(easeBezierAction(0.5, 0.5, 1.0, 1.0));
 */
easeBezierAction = function(p0: any, p1: any, p2: any, p3: any){
    return {
        easing: function(time: any){
            return EaseBezierAction.prototype._updateTime(p0, p1, p2, p3, time);
        },
        reverse: function(){
            return easeBezierAction(p3, p2, p1, p0);
        }
    };
};

/**
 * EaseQuadraticActionIn action. <br />
 * Reference easeInQuad: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeQuadraticAction())
 *
 * @example
 * //The old usage
 * EaseQuadraticActionIn.create(action);
 * //The new usage
 * action.easing(easeQuadraticActionIn());
 */
EaseQuadraticActionIn = ActionEase.extend(/** @lends EaseQuadraticActionIn# */{

    _updateTime: function(time: any){
        return Math.pow(time, 2);
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update: function(dt: any){
        this._inner.update(this._updateTime(dt));
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseQuadraticActionIn}
     */
    clone: function(){
        var action = new EaseQuadraticActionIn();
        action.initWithAction(this._inner.clone());
        return action;
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseQuadraticActionIn}
     */
    reverse: function(){
        return new EaseQuadraticActionIn(this._inner.reverse());
    }

});

/**
 * Creates the EaseQuadraticActionIn. <br />
 * Reference easeInQuad: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @static
 * @param action
 * @returns {EaseQuadraticActionIn}
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeQuadraticAction())
 *
 * @example
 * //The old usage
 * EaseQuadraticActionIn.create(action);
 * //The new usage
 * action.easing(easeQuadraticActionIn());
 */
EaseQuadraticActionIn.create = function(action: any){
    return new EaseQuadraticActionIn(action);
};

_easeQuadraticActionIn = {
    easing: EaseQuadraticActionIn.prototype._updateTime,
    reverse: function(){
        return _easeQuadraticActionIn;
    }
};

/**
 * Creates the action easing object. <br />
 * Reference easeInQuad: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @returns {Object}
 * @example
 * //example
 * action.easing(easeQuadraticActionIn());
 */
easeQuadraticActionIn = function(){
    return _easeQuadraticActionIn;
};

/**
 * EaseQuadraticActionIn action. <br />
 * Reference easeOutQuad: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeQuadraticActionOut())
 *
 * @example
 * //The old usage
 * EaseQuadraticActionOut.create(action);
 * //The new usage
 * action.easing(easeQuadraticActionOut());
 */
EaseQuadraticActionOut = ActionEase.extend(/** @lends EaseQuadraticActionOut# */{

    _updateTime: function(time: any){
        return -time*(time-2);
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update: function(dt: any){
        this._inner.update(this._updateTime(dt));
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseQuadraticActionOut}
     */
    clone: function(){
        var action = new EaseQuadraticActionOut();
        action.initWithAction();
        return action;
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseQuadraticActionOut}
     */
    reverse: function(){
        return new EaseQuadraticActionOut(this._inner.reverse());
    }
});

/**
 * Creates the action. <br />
 * Reference easeOutQuad: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @static
 * @param action
 * @returns {EaseQuadraticActionOut}
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeQuadraticActionOut())
 *
 * @example
 * //The old usage
 * EaseQuadraticActionOut.create(action);
 * //The new usage
 * action.easing(easeQuadraticActionOut());
 */
EaseQuadraticActionOut.create = function(action: any){
    return new EaseQuadraticActionOut(action);
};

_easeQuadraticActionOut = {
    easing: EaseQuadraticActionOut.prototype._updateTime,
    reverse: function(){
        return _easeQuadraticActionOut;
    }
};
/**
 * Creates the action easing object. <br />
 * Reference easeOutQuad: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @function
 * @returns {Object}
 * @example
 * //example
 * action.easing(easeQuadraticActionOut());
 */
easeQuadraticActionOut = function(){
    return _easeQuadraticActionOut;
};

/**
 * EaseQuadraticActionInOut action. <br />
 * Reference easeInOutQuad: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeQuadraticActionInOut())
 *
 * @example
 * //The old usage
 * EaseQuadraticActionInOut.create(action);
 * //The new usage
 * action.easing(easeQuadraticActionInOut());
 */
EaseQuadraticActionInOut = ActionEase.extend(/** @lends EaseQuadraticActionInOut# */{
    _updateTime: function(time: any){
        var resultTime = time;
        time *= 2;
        if(time < 1){
            resultTime = time * time * 0.5;
        }else{
            --time;
            resultTime = -0.5 * ( time * ( time - 2 ) - 1)
        }
        return resultTime;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update: function(dt: any){
        this._inner.update(this._updateTime(dt));
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseQuadraticActionInOut}
     */
    clone: function(){
        var action = new EaseQuadraticActionInOut();
        action.initWithAction(this._inner.clone());
        return action;
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseQuadraticActionInOut}
     */
    reverse: function(){
        return new EaseQuadraticActionInOut(this._inner.reverse());
    }
});

/**
 * Creates the action. <br />
 * Reference easeInOutQuad: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @static
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeQuadraticActionInOut())
 *
 * @example
 * //The old usage
 * EaseQuadraticActionInOut.create(action);
 * //The new usage
 * action.easing(easeQuadraticActionInOut());
 *
 * @param action
 * @returns {EaseQuadraticActionInOut}
 */
EaseQuadraticActionInOut.create = function(action: any){
    return new EaseQuadraticActionInOut(action);
};

_easeQuadraticActionInOut = {
    easing: EaseQuadraticActionInOut.prototype._updateTime,
    reverse: function(){
        return _easeQuadraticActionInOut;
    }
};

/**
 * Creates the action easing object. <br />
 * Reference easeInOutQuad: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @function
 * @returns {Object}
 * @example
 * //example
 * action.easing(easeQuadraticActionInOut());
 */
easeQuadraticActionInOut = function(){
    return _easeQuadraticActionInOut;
};

/**
 * EaseQuarticActionIn action. <br />
 * Reference easeInQuart: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeQuarticActionIn());
 *
 * @example
 * //The old usage
 * EaseQuarticActionIn.create(action);
 * //The new usage
 * action.easing(easeQuarticActionIn());
 */
EaseQuarticActionIn = ActionEase.extend(/** @lends EaseQuarticActionIn# */{
    _updateTime: function(time: any){
        return time * time * time * time;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update: function(dt: any){
        this._inner.update(this._updateTime(dt));
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseQuarticActionIn}
     */
    clone: function(){
        var action = new EaseQuarticActionIn();
        action.initWithAction(this._inner.clone());
        return action;
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseQuarticActionIn}
     */
    reverse: function(){
        return new EaseQuarticActionIn(this._inner.reverse());
    }
});

/**
 * Creates the action. <br />
 * Reference easeInQuart: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @static
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeQuarticActionIn());
 *
 * @example
 * //The old usage
 * EaseQuarticActionIn.create(action);
 * //The new usage
 * action.easing(easeQuarticActionIn());
 *
 * @param action
 * @returns {EaseQuarticActionIn}
 */
EaseQuarticActionIn.create = function(action: any){
    return new EaseQuarticActionIn(action);
};

_easeQuarticActionIn = {
    easing: EaseQuarticActionIn.prototype._updateTime,
    reverse: function(){
        return _easeQuarticActionIn;
    }
};
/**
 * Creates the action easing object. <br />
 * Reference easeIntQuart: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @function
 * @returns {Object}
 * @example
 * //example
 * action.easing(easeQuarticActionIn());
 */
easeQuarticActionIn = function(){
    return _easeQuarticActionIn;
};

/**
 * EaseQuarticActionOut action. <br />
 * Reference easeOutQuart: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 <br /> Please use action.easing(QuarticActionOut());
 *
 * @example
 * //The old usage
 * EaseQuarticActionOut.create(action);
 * //The new usage
 * action.easing(EaseQuarticActionOut());
 */
EaseQuarticActionOut = ActionEase.extend(/** @lends EaseQuarticActionOut# */{
    _updateTime: function(time: any){
        time -= 1;
        return -(time * time * time * time - 1);
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update: function(dt: any){
        this._inner.update(this._updateTime(dt));
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseQuarticActionOut}
     */
    clone: function(){
        var action = new EaseQuarticActionOut();
        action.initWithAction(this._inner.clone());
        return action;
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseQuarticActionOut}
     */
    reverse: function(){
        return new EaseQuarticActionOut(this._inner.reverse());
    }
});

/**
 * Creates the action. <br />
 * Reference easeOutQuart: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @static
 *
 * @deprecated since v3.0 <br /> Please use action.easing(QuarticActionOut());
 *
 * @example
 * //The old usage
 * EaseQuarticActionOut.create(action);
 * //The new usage
 * action.easing(EaseQuarticActionOut());
 *
 * @param action
 * @returns {EaseQuarticActionOut}
 */
EaseQuarticActionOut.create = function(action: any){
    return new EaseQuarticActionOut(action);
};

_easeQuarticActionOut = {
    easing: EaseQuarticActionOut.prototype._updateTime,
    reverse: function(){
        return _easeQuarticActionOut;
    }
};

/**
 * Creates the action easing object. <br />
 * Reference easeOutQuart: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @function
 * @returns {Object}
 * @example
 * //example
 * action.easing(QuarticActionOut());
 */
easeQuarticActionOut = function(){
    return _easeQuarticActionOut;
};

/**
 * EaseQuarticActionInOut action. <br />
 * Reference easeInOutQuart: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeQuarticActionInOut());
 *
 * @example
 * //The old usage
 * EaseQuarticActionInOut.create(action);
 * //The new usage
 * action.easing(easeQuarticActionInOut());
 */
EaseQuarticActionInOut = ActionEase.extend(/** @lends EaseQuarticActionInOut# */{
    _updateTime: function(time: any){
        time = time*2;
        if (time < 1)
            return 0.5 * time * time * time * time;
        time -= 2;
        return -0.5 * (time * time * time * time - 2);
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update: function(dt: any){
        this._inner.update(this._updateTime(dt));
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseQuarticActionInOut}
     */
    clone: function(){
        var action = new EaseQuarticActionInOut();
        action.initWithAction(this._inner.clone());
        return action;
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseQuarticActionInOut}
     */
    reverse: function(){
        return new EaseQuarticActionInOut(this._inner.reverse());
    }
});

/**
 * Creates the action.  <br />
 * Reference easeInOutQuart: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @static
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeQuarticActionInOut());
 *
 * @example
 * //The old usage
 * EaseQuarticActionInOut.create(action);
 * //The new usage
 * action.easing(easeQuarticActionInOut());
 *
 * @param action
 * @returns {EaseQuarticActionInOut}
 */
EaseQuarticActionInOut.create = function(action: any){
    return new EaseQuarticActionInOut(action);
};

_easeQuarticActionInOut = {
    easing: EaseQuarticActionInOut.prototype._updateTime,
    reverse: function(){
        return _easeQuarticActionInOut;
    }
};
/**
 * Creates the action easing object.  <br />
 * Reference easeInOutQuart: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @function
 * @returns {Object}
 */
easeQuarticActionInOut = function(){
    return _easeQuarticActionInOut;
};

/**
 * EaseQuinticActionIn action. <br />
 * Reference easeInQuint: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeQuinticActionIn());
 *
 * @example
 * //The old usage
 * EaseQuinticActionIn.create(action);
 * //The new usage
 * action.easing(easeQuinticActionIn());
 */
EaseQuinticActionIn = ActionEase.extend(/** @lends EaseQuinticActionIn# */{
    _updateTime: function(time: any){
        return time * time * time * time * time;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update: function(dt: any){
        this._inner.update(this._updateTime(dt));
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseQuinticActionIn}
     */
    clone: function(){
        var action = new EaseQuinticActionIn();
        action.initWithAction(this._inner.clone());
        return action;
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseQuinticActionIn}
     */
    reverse: function(){
        return new EaseQuinticActionIn(this._inner.reverse());
    }
});

/**
 * Creates the action. <br />
 * Reference easeInQuint: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @static
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeQuinticActionIn());
 *
 * @example
 * //The old usage
 * EaseQuinticActionIn.create(action);
 * //The new usage
 * action.easing(easeQuinticActionIn());
 *
 * @param action
 * @returns {EaseQuinticActionIn}
 */
EaseQuinticActionIn.create = function(action: any){
    return new EaseQuinticActionIn(action);
};

_easeQuinticActionIn = {
    easing: EaseQuinticActionIn.prototype._updateTime,
    reverse: function(){
        return _easeQuinticActionIn;
    }
};

/**
 * Creates the action easing object. <br />
 * Reference easeInQuint: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @function
 * @returns {Object}
 * @example
 * //example
 * action.easing(easeQuinticActionIn());
 */
easeQuinticActionIn = function(){
    return _easeQuinticActionIn;
};

/**
 * EaseQuinticActionOut action. <br />
 * Reference easeQuint: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeQuadraticActionOut());
 *
 * @example
 * //The old usage
 * EaseQuinticActionOut.create(action);
 * //The new usage
 * action.easing(easeQuadraticActionOut());
 */
EaseQuinticActionOut = ActionEase.extend(/** @lends EaseQuinticActionOut# */{
    _updateTime: function(time: any){
        time -=1;
        return (time * time * time * time * time + 1);
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update: function(dt: any){
        this._inner.update(this._updateTime(dt));
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseQuinticActionOut}
     */
    clone: function(){
        var action = new EaseQuinticActionOut();
        action.initWithAction(this._inner.clone());
        return action;
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseQuinticActionOut}
     */
    reverse: function(){
        return new EaseQuinticActionOut(this._inner.reverse());
    }
});

/**
 * Creates the action. <br />
 * Reference easeOutQuint: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @static
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeQuadraticActionOut());
 *
 * @example
 * //The old usage
 * EaseQuinticActionOut.create(action);
 * //The new usage
 * action.easing(easeQuadraticActionOut());
 *
 * @param action
 * @returns {EaseQuinticActionOut}
 */
EaseQuinticActionOut.create = function(action: any){
    return new EaseQuinticActionOut(action);
};

_easeQuinticActionOut = {
    easing: EaseQuinticActionOut.prototype._updateTime,
    reverse: function(){
        return _easeQuinticActionOut;
    }
};

/**
 * Creates the action easing object. <br />
 * Reference easeOutQuint: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @function
 * @returns {Object}
 * @example
 * //example
 * action.easing(easeQuadraticActionOut());
 */
easeQuinticActionOut = function(){
    return _easeQuinticActionOut;
};

/**
 * EaseQuinticActionInOut action. <br />
 * Reference easeInOutQuint: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeQuinticActionInOut());
 *
 * @example
 * //The old usage
 * EaseQuinticActionInOut.create(action);
 * //The new usage
 * action.easing(easeQuinticActionInOut());
 */
EaseQuinticActionInOut = ActionEase.extend(/** @lends EaseQuinticActionInOut# */{
    _updateTime: function(time: any){
        time = time*2;
        if (time < 1)
            return 0.5 * time * time * time * time * time;
        time -= 2;
        return 0.5 * (time * time * time * time * time + 2);
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update: function(dt: any){
        this._inner.update(this._updateTime(dt));
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseQuinticActionInOut}
     */
    clone: function(){
        var action = new EaseQuinticActionInOut();
        action.initWithAction(this._inner.clone());
        return action;
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseQuinticActionInOut}
     */
    reverse: function(){
        return new EaseQuinticActionInOut(this._inner.reverse());
    }
});

/**
 * Creates the action. <br />
 * Reference easeInOutQuint: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @static
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeQuinticActionInOut());
 *
 * @example
 * //The old usage
 * EaseQuinticActionInOut.create(action);
 * //The new usage
 * action.easing(easeQuinticActionInOut());
 *
 * @param action
 * @returns {EaseQuinticActionInOut}
 */
EaseQuinticActionInOut.create = function(action: any){
    return new EaseQuinticActionInOut(action);
};

_easeQuinticActionInOut = {
    easing: EaseQuinticActionInOut.prototype._updateTime,
    reverse: function(){
        return _easeQuinticActionInOut;
    }
};

/**
 * Creates the action easing object. <br />
 * Reference easeInOutQuint: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @function
 * @returns {Object}
 * @example
 * //example
 * action.easing(easeQuinticActionInOut());
 */
easeQuinticActionInOut = function(){
    return _easeQuinticActionInOut;
};

/**
 * EaseCircleActionIn action. <br />
 * Reference easeInCirc: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeCircleActionIn());
 *
 * @example
 * //The old usage
 * EaseCircleActionIn.create(action);
 * //The new usage
 * action.easing(easeCircleActionIn());
 */
EaseCircleActionIn = ActionEase.extend(/** @lends EaseCircleActionIn# */{
    _updateTime: function(time: any){
        return -1 * (Math.sqrt(1 - time * time) - 1);
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update: function(dt: any){
        this._inner.update(this._updateTime(dt));
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseCircleActionIn}
     */
    clone: function(){
        var action = new EaseCircleActionIn();
        action.initWithAction(this._inner.clone());
        return action;
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseCircleActionIn}
     */
    reverse: function(){
        return new EaseCircleActionIn(this._inner.reverse());
    }
});

/**
 * Creates the action. <br />
 * Reference easeInCirc: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @static
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeCircleActionIn());
 *
 * @example
 * //The old usage
 * EaseCircleActionIn.create(action);
 * //The new usage
 * action.easing(easeCircleActionIn());
 *
 * @param action
 * @returns {EaseCircleActionIn}
 */
EaseCircleActionIn.create = function(action: any){
    return new EaseCircleActionIn(action);
};

_easeCircleActionIn = {
    easing: EaseCircleActionIn.prototype._updateTime,
    reverse: function(){
        return _easeCircleActionIn;
    }
};

/**
 * Creates the action easing object. <br />
 * Reference easeInCirc: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @function
 * @returns {Object}
 * @example
 * //example
 * action.easing(easeCircleActionIn());
 */
easeCircleActionIn = function(){
    return _easeCircleActionIn;
};

/**
 * EaseCircleActionOut action. <br />
 * Reference easeOutCirc: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeCircleActionOut());
 *
 * @example
 * //The old usage
 * EaseCircleActionOut.create(action);
 * //The new usage
 * action.easing(easeCircleActionOut());
 */
EaseCircleActionOut = ActionEase.extend(/** @lends EaseCircleActionOut# */{
    _updateTime: function(time: any){
        time = time - 1;
        return Math.sqrt(1 - time * time);
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update: function(dt: any){
        this._inner.update(this._updateTime(dt));
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseCircleActionOut}
     */
    clone: function(){
        var action = new EaseCircleActionOut();
        action.initWithAction(this._inner.clone());
        return action;
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseCircleActionOut}
     */
    reverse: function(){
        return new EaseCircleActionOut(this._inner.reverse());
    }
});

/**
 * Creates the action. <br />
 * Reference easeOutCirc: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @static
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeCircleActionOut());
 *
 * @example
 * //The old usage
 * EaseCircleActionOut.create(action);
 * //The new usage
 * action.easing(easeCircleActionOut());
 *
 * @param action
 * @returns {EaseCircleActionOut}
 */
EaseCircleActionOut.create = function(action: any){
    return new EaseCircleActionOut(action);
};

_easeCircleActionOut = {
    easing: EaseCircleActionOut.prototype._updateTime,
    reverse: function(){
        return _easeCircleActionOut;
    }
};

/**
 * Creates the action easing object. <br />
 * Reference easeOutCirc: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @function
 * @returns {Object}
 * @exampple
 * //example
 * actioneasing(easeCircleActionOut());
 */
easeCircleActionOut = function(){
    return _easeCircleActionOut;
};

/**
 * EaseCircleActionInOut action. <br />
 * Reference easeInOutCirc: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeCircleActionInOut());
 *
 * @example
 * //The old usage
 * EaseCircleActionInOut.create(action);
 * //The new usage
 * action.easing(easeCircleActionInOut());
 */
EaseCircleActionInOut = ActionEase.extend(/** @lends EaseCircleActionInOut# */{
    _updateTime: function(time: any){
        time = time * 2;
        if (time < 1)
            return -0.5 * (Math.sqrt(1 - time * time) - 1);
        time -= 2;
        return 0.5 * (Math.sqrt(1 - time * time) + 1);
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update: function(dt: any){
        this._inner.update(this._updateTime(dt));
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseCircleActionInOut}
     */
    clone: function(){
        var action = new EaseCircleActionInOut();
        action.initWithAction(this._inner.clone());
        return action;
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseCircleActionInOut}
     */
    reverse: function(){
        return new EaseCircleActionInOut(this._inner.reverse());
    }
});

/**
 * Creates the action. <br />
 * Reference easeInOutCirc: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @static
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeCircleActionInOut());
 *
 * @example
 * //The old usage
 * EaseCircleActionInOut.create(action);
 * //The new usage
 * action.easing(easeCircleActionInOut());
 *
 * @param action
 * @returns {EaseCircleActionInOut}
 */
EaseCircleActionInOut.create = function(action: any){
    return new EaseCircleActionInOut(action);
};

_easeCircleActionInOut = {
    easing: EaseCircleActionInOut.prototype._updateTime,
    reverse: function(){
        return _easeCircleActionInOut;
    }
};

/**
 * Creates the action easing object. <br />
 * Reference easeInOutCirc: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @function
 * @returns {Object}
 * @example
 * //example
 * action.easing(easeCircleActionInOut());
 */
easeCircleActionInOut = function(){
    return _easeCircleActionInOut;
};

/**
 * EaseCubicActionIn action. <br />
 * Reference easeInCubic: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 <br /> action.easing(easeCubicActionIn());
 *
 * @example
 * //The old usage
 * EaseCubicActionIn.create(action);
 * //The new usage
 * action.easing(easeCubicActionIn());
 */
EaseCubicActionIn = ActionEase.extend(/** @lends EaseCubicActionIn# */{
    _updateTime: function(time: any){
        return time * time * time;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update: function(dt: any){
        this._inner.update(this._updateTime(dt));
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseCubicActionIn}
     */
    clone: function(){
        var action = new EaseCubicActionIn();
        action.initWithAction(this._inner.clone());
        return action;
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseCubicActionIn}
     */
    reverse: function(){
        return new EaseCubicActionIn(this._inner.reverse());
    }
});

/**
 * Creates the action. <br />
 * Reference easeInCubic: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @static
 *
 * @deprecated since v3.0 <br /> action.easing(easeCubicActionIn());
 *
 * @example
 * //The old usage
 * EaseCubicActionIn.create(action);
 * //The new usage
 * action.easing(easeCubicActionIn());
 *
 * @param action
 * @returns {EaseCubicActionIn}
 */
EaseCubicActionIn.create = function(action: any){
    return new EaseCubicActionIn(action);
};

_easeCubicActionIn = {
    easing: EaseCubicActionIn.prototype._updateTime,
    reverse: function(){
        return _easeCubicActionIn;
    }
};

/**
 * Creates the action easing object. <br />
 * Reference easeInCubic: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @function
 * @returns {Object}
 * @example
 * //example
 * action.easing(easeCubicActionIn());
 */
easeCubicActionIn = function(){
    return _easeCubicActionIn;
};

/**
 * EaseCubicActionOut action. <br />
 * Reference easeOutCubic: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeCubicActionOut());
 *
 * @example
 * //The old usage
 * EaseCubicActionOut.create(action);
 * //The new usage
 * action.easing(easeCubicActionOut());
 */
EaseCubicActionOut = ActionEase.extend(/** @lends EaseCubicActionOut# */{
    _updateTime: function(time: any){
        time -= 1;
        return (time * time * time + 1);
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update: function(dt: any){
        this._inner.update(this._updateTime(dt));
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseCubicActionOut}
     */
    clone: function(){
        var action = new EaseCubicActionOut();
        action.initWithAction(this._inner.clone());
        return action;
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseCubicActionOut}
     */
    reverse: function(){
        return new EaseCubicActionOut(this._inner.reverse());
    }
});

/**
 * Creates the action. <br />
 * Reference easeOutCubic: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @static
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeCubicActionOut());
 *
 * @example
 * //The old usage
 * EaseCubicActionOut.create(action);
 * //The new usage
 * action.easing(easeCubicActionOut());
 *
 * @param action
 * @returns {EaseCubicActionOut}
 */
EaseCubicActionOut.create = function(action: any){
    return new EaseCubicActionOut(action);
};

_easeCubicActionOut = {
    easing: EaseCubicActionOut.prototype._updateTime,
    reverse: function(){
        return _easeCubicActionOut;
    }
};

/**
 * Creates the action easing object. <br />
 * Reference easeOutCubic: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @function
 * @returns {Object}
 * @example
 * //example
 * action.easing(easeCubicActionOut());
 */
easeCubicActionOut = function(){
    return _easeCubicActionOut;
};

/**
 * EaseCubicActionInOut action. <br />
 * Reference easeInOutCubic: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @class * @extends ActionEase
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeCubicActionInOut());
 *
 * @example
 * //The old usage
 * EaseCubicActionInOut.create(action);
 * //The new usage
 * action.easing(easeCubicActionInOut());
 */
EaseCubicActionInOut = ActionEase.extend(/** @lends EaseCubicActionInOut# */{
    _updateTime: function(time: any){
        time = time*2;
        if (time < 1)
            return 0.5 * time * time * time;
        time -= 2;
        return 0.5 * (time * time * time + 2);
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update: function(dt: any){
        this._inner.update(this._updateTime(dt));
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {EaseCubicActionInOut}
     */
    clone: function(){
        var action = new EaseCubicActionInOut();
        action.initWithAction(this._inner.clone());
        return action;
    },

    /**
     * Create a action. Opposite with the original motion trajectory.
     * @returns {EaseCubicActionInOut}
     */
    reverse: function(){
        return new EaseCubicActionInOut(this._inner.reverse());
    }
});

/**
 * Creates the action. <br />
 * Reference easeInOutCubic: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @static
 *
 * @deprecated since v3.0 <br /> Please use action.easing(easeCubicActionInOut());
 *
 * @example
 * //The old usage
 * EaseCubicActionInOut.create(action);
 * //The new usage
 * action.easing(easeCubicActionInOut());
 *
 * @param action
 * @returns {EaseCubicActionInOut}
 */
EaseCubicActionInOut.create = function(action: any){
    return new EaseCubicActionInOut(action);
};

_easeCubicActionInOut = {
    easing: EaseCubicActionInOut.prototype._updateTime,
    reverse: function(){
        return _easeCubicActionInOut;
    }
};

/**
 * Creates the action easing object. <br />
 * Reference easeInOutCubic: <br />
 * {@link http://www.zhihu.com/question/21981571/answer/19925418}
 * @function
 * @returns {Object}
 */
easeCubicActionInOut = function(){
    return _easeCubicActionInOut;
};
