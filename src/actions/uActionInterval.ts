// Legacy globals/types kept for type checking only; runtime behavior is unchanged.
declare let _currFrameIndex: any
export let ActionInterval: any
export let actionInterval: any
export let Sequence: any
export let Repeat: any
export let repeat: any
export let RepeatForever: any
export let repeatForever: any
export let Spawn: any
export let spawn: any
export let RotateTo: any
export let rotateTo: any
export let RotateBy: any
export let rotateBy: any
export let MoveBy: any
export let moveBy: any
export let MoveTo: any
export let moveTo: any
export let SkewTo: any
export let skewTo: any
export let SkewBy: any
export let skewBy: any
export let JumpBy: any
export let jumpBy: any
export let JumpTo: any
export let jumpTo: any
export let bezierAt: any
export let BezierBy: any
export let bezierBy: any
export let BezierTo: any
export let bezierTo: any
export let ScaleTo: any
export let scaleTo: any
export let ScaleBy: any
export let scaleBy: any
export let Blink: any
export let blink: any
export let FadeTo: any
export let fadeTo: any
export let FadeIn: any
export let fadeIn: any
export let FadeOut: any
export let fadeOut: any
export let TintTo: any
export let tintTo: any
export let TintBy: any
export let tintBy: any
export let DelayTime: any
export let delayTime: any
export let ReverseTime: any
export let reverseTime: any
export let Animate: any
export let animate: any
export let TargetedAction: any
export let targetedAction: any
export let sequence: any
import { FiniteTimeAction } from './uAction.js'
import { FLT_EPSILON } from '../core/platform/uMacro.js'
import { Action } from './uAction.js'
import { log } from '../components/uDebugger.js'
import { ActionInstant } from './uActionInstant.js'
import { p } from '../core/cocoa/uGeometry.js'
import { ENABLE_STACKABLE_ACTIONS } from '../core/platform/uConfig.js'
import { pAdd } from '../core/support/uPointExtension.js'
import { pNeg } from '../core/support/uPointExtension.js'
import { pSub } from '../core/support/uPointExtension.js'
import { arrayVerifyType } from '../core/platform/uMacro.js'
import { AnimationFrame } from '../core/sprites/uAnimation.js'
import { Animation } from '../core/sprites/uAnimation.js'
import { color } from '../core/platform/uTypes.js'
/**
 * <p> An interval action is an action that takes place within a certain period of time. <br/>
 * It has an start time, and a finish time. The finish time is the parameter<br/>
 * duration plus the start time.</p>
 *
 * <p>These CCActionInterval actions have some interesting properties, like:<br/>
 * - They can run normally (default)  <br/>
 * - They can run reversed with the reverse method   <br/>
 * - They can run with the time altered with the Accelerate, AccelDeccel and Speed actions. </p>
 *
 * <p>For example, you can simulate a Ping Pong effect running the action normally and<br/>
 * then running it again in Reverse mode. </p>
 *
 * @class * @extends FiniteTimeAction
 * @param d - duration in seconds
 * @example
 * var actionInterval = new ActionInterval(3);
 */
ActionInterval = FiniteTimeAction.extend(/** @lends ActionInterval# */{
    _elapsed: 0,
    _firstTick: false,
    _easeList: null,
    _timesForRepeat: 1,
    _repeatForever: false,
    _repeatMethod: false,//Compatible with repeat class, Discard after can be deleted
    _speed: 1,
    _speedMethod: false,//Compatible with speed class, Discard after can be deleted

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param d - duration in seconds
     */
    ctor: function (d: any) {
        this._speed = 1;
        this._timesForRepeat = 1;
        this._repeatForever = false;
        this.MAX_VALUE = 2;
        this._repeatMethod = false;//Compatible with repeat class, Discard after can be deleted
        this._speedMethod = false;//Compatible with repeat class, Discard after can be deleted
        FiniteTimeAction.prototype.ctor.call(this);
        d !== undefined && this.initWithDuration(d);
    },

    /**
     * How many seconds had elapsed since the actions started to run.
     * @returns {Number}
     */
    getElapsed: function () {
        return this._elapsed;
    },

    /**
     * Initializes the action.
     * @param d - duration in seconds
     * @returns {Boolean}
     */
    initWithDuration: function (d: any) {
        this._duration = (d === 0) ? FLT_EPSILON : d;
        // prevent division by 0
        // This comparison could be in step:, but it might decrease the performance
        // by 3% in heavy based action games.
        this._elapsed = 0;
        this._firstTick = true;
        return true;
    },

    /**
     * Returns true if the action has finished.
     * @returns {Boolean}
     */
    isDone: function () {
        return (this._elapsed >= this._duration);
    },

    /**
     * Some additional parameters of cloning.
     * @param action - * @private
     */
    _cloneDecoration: function (action: any) {
        action._repeatForever = this._repeatForever;
        action._speed = this._speed;
        action._timesForRepeat = this._timesForRepeat;
        action._easeList = this._easeList;
        action._speedMethod = this._speedMethod;
        action._repeatMethod = this._repeatMethod;
    },

    _reverseEaseList: function (action: any) {
        if (this._easeList) {
            action._easeList = [];
            for (var i = 0; i < this._easeList.length; i++) {
                action._easeList.push(this._easeList[i].reverse());
            }
        }
    },

    /**
     * Returns a new clone of the action.
     * @returns {ActionInterval}
     */
    clone: function () {
        var action = new ActionInterval(this._duration);
        this._cloneDecoration(action);
        return action;
    },

    /**
     * Implementation of ease motion.
     *
     * @example
     * //example
     * action.easing(easeIn(3.0));
     * @param easeObj - * @returns {ActionInterval}
     */
    easing: function (easeObj: any) {
        if (this._easeList)
            this._easeList.length = 0;
        else
            this._easeList = [];
        for (var i = 0; i < arguments.length; i++)
            this._easeList.push(arguments[i]);
        return this;
    },

    _computeEaseTime: function (dt: any) {
        var locList = this._easeList;
        if ((!locList) || (locList.length === 0))
            return dt;
        for (var i = 0, n = locList.length; i < n; i++)
            dt = locList[i].easing(dt);
        return dt;
    },

    /**
     * called every frame with it's delta time. <br />
     * DON'T override unless you know what you are doing.
     *
     * @param dt - */
    step: function (dt: any) {
        if (this._firstTick) {
            this._firstTick = false;
            this._elapsed = 0;
        } else
            this._elapsed += dt;

        //this.update((1 > (this._elapsed / this._duration)) ? this._elapsed / this._duration : 1);
        //this.update(Math.max(0, Math.min(1, this._elapsed / Math.max(this._duration, FLT_EPSILON))));
        var t = this._elapsed / (this._duration > 0.0000001192092896 ? this._duration : 0.0000001192092896);
        t = (1 > t ? t : 1);
        this.update(t > 0 ? t : 0);

        //Compatible with repeat class, Discard after can be deleted (this._repeatMethod)
        if (this._repeatMethod && this._timesForRepeat > 1 && this.isDone()) {
            if (!this._repeatForever) {
                this._timesForRepeat--;
            }
            //var diff = locInnerAction.getElapsed() - locInnerAction._duration;
            this.startWithTarget(this.target);
            // to prevent jerk. issue #390 ,1247
            //this._innerAction.step(0);
            //this._innerAction.step(diff);
            this.step(this._elapsed - this._duration);

        }
    },

    /**
     * Start this action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        Action.prototype.startWithTarget.call(this, target);
        this._elapsed = 0;
        this._firstTick = true;
    },

    /**
     * returns a reversed action. <br />
     * Will be overwrite.
     *
     * @returns {?Action}
     */
    reverse: function () {
        log("IntervalAction: reverse not implemented.");
        return null;
    },

    /**
     * Set amplitude rate.
     * @warning It should be overridden in subclass.
     * @param amp - */
    setAmplitudeRate: function (amp: any) {
        // Abstract class needs implementation
        log("ActionInterval.setAmplitudeRate(): it should be overridden in subclass.");
    },

    /**
     * Get amplitude rate.
     * @warning It should be overridden in subclass.
     * @returns {Number} 0
     */
    getAmplitudeRate: function () {
        // Abstract class needs implementation
        log("ActionInterval.getAmplitudeRate(): it should be overridden in subclass.");
        return 0;
    },

    /**
     * Changes the speed of an action, making it take longer (speed>1)
     * or less (speed<1) time. <br/>
     * Useful to simulate 'slow motion' or 'fast forward' effect.
     *
     * @param speed
     * @returns {Action}
     */
    speed: function (speed: any) {
        if (speed <= 0) {
            log("The speed parameter error");
            return this;
        }

        this._speedMethod = true;//Compatible with repeat class, Discard after can be deleted
        this._speed *= speed;
        return this;
    },

    /**
     * Get this action speed.
     * @returns {Number}
     */
    getSpeed: function () {
        return this._speed;
    },

    /**
     * Set this action speed.
     * @param speed - * @returns {ActionInterval}
     */
    setSpeed: function (speed: any) {
        this._speed = speed;
        return this;
    },

    /**
     * Repeats an action a number of times.
     * To repeat an action forever use the CCRepeatForever action.
     * @param times
     * @returns {ActionInterval}
     */
    repeat: function (times: any) {
        times = Math.round(times);
        if (isNaN(times) || times < 1) {
            log("The repeat parameter error");
            return this;
        }
        this._repeatMethod = true;//Compatible with repeat class, Discard after can be deleted
        this._timesForRepeat *= times;
        return this;
    },

    /**
     * Repeats an action for ever.  <br/>
     * To repeat the an action for a limited number of times use the Repeat action. <br/>
     * @returns {ActionInterval}
     */
    repeatForever: function () {
        this._repeatMethod = true;//Compatible with repeat class, Discard after can be deleted
        this._timesForRepeat = this.MAX_VALUE;
        this._repeatForever = true;
        return this;
    }
});

/**
 * An interval action is an action that takes place within a certain period of time.
 * @function
 * @param d - duration in seconds
 * @returns {ActionInterval}
 * @example
 * // example
 * var actionInterval = actionInterval(3);
 */
actionInterval = function (d: any) {
    return new ActionInterval(d);
};

/**
 * Please use actionInterval instead.
 * An interval action is an action that takes place within a certain period of time.
 * @static
 * @deprecated since v3.0 <br /> Please use actionInterval instead.
 * @param d - duration in seconds
 * @returns {ActionInterval}
 */
ActionInterval.create = actionInterval;

/**
 * Runs actions sequentially, one after another.
 * @class * @extends ActionInterval
 * @param tempArray - * @example
 * // create sequence with actions
 * var seq = new Sequence(act1, act2);
 *
 * // create sequence with array
 * var seq = new Sequence(actArray);
 */
Sequence = ActionInterval.extend(/** @lends Sequence# */{
    _actions: null,
    _split: null,
    _last: 0,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
     * Create an array of sequenceable actions.
     * @param tempArray - */
    ctor: function (tempArray: any) {
        ActionInterval.prototype.ctor.call(this);
        this._actions = [];

        var paramArray = (tempArray instanceof Array) ? tempArray : arguments;
        var last = paramArray.length - 1;
        if ((last >= 0) && (paramArray[last] == null))
            log("parameters should not be ending with null in Javascript");

        if (last >= 0) {
            var prev = paramArray[0], action1: any;
            for (var i = 1; i < last; i++) {
                if (paramArray[i]) {
                    action1 = prev;
                    prev = Sequence._actionOneTwo(action1, paramArray[i]);
                }
            }
            this.initWithTwoActions(prev, paramArray[last]);
        }
    },

    /**
     * Initializes the action <br/>
     * @param actionOne - * @param actionTwo - * @returns {Boolean}
     */
    initWithTwoActions: function (actionOne: any, actionTwo: any) {
        if (!actionOne || !actionTwo)
            throw new Error("Sequence.initWithTwoActions(): arguments must all be non nil");

        var d = actionOne._duration + actionTwo._duration;
        this.initWithDuration(d);

        this._actions[0] = actionOne;
        this._actions[1] = actionTwo;
        return true;
    },

    /**
     * returns a new clone of the action
     * @returns {Sequence}
     */
    clone: function () {
        var action = new Sequence();
        this._cloneDecoration(action);
        action.initWithTwoActions(this._actions[0].clone(), this._actions[1].clone());
        return action;
    },

    /**
     * Start the action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        ActionInterval.prototype.startWithTarget.call(this, target);
        this._split = this._actions[0]._duration / this._duration;
        this._last = -1;
    },

    /**
     * stop the action.
     */
    stop: function () {
        // Issue #1305
        if (this._last !== -1)
            this._actions[this._last].stop();
        Action.prototype.stop.call(this);
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - */
    update: function (dt: any) {
        var new_t: any, found = 0;
        var locSplit = this._split, locActions = this._actions, locLast = this._last, actionFound: any;

        dt = this._computeEaseTime(dt);
        if (dt < locSplit) {
            // action[0]
            new_t = (locSplit !== 0) ? dt / locSplit : 1;

            if (found === 0 && locLast === 1) {
                // Reverse mode ?
                // XXX: Bug. this case doesn't contemplate when _last==-1, found=0 and in "reverse mode"
                // since it will require a hack to know if an action is on reverse mode or not.
                // "step" should be overriden, and the "reverseMode" value propagated to inner Sequences.
                locActions[1].update(0);
                locActions[1].stop();
            }
        } else {
            // action[1]
            found = 1;
            new_t = (locSplit === 1) ? 1 : (dt - locSplit) / (1 - locSplit);

            if (locLast === -1) {
                // action[0] was skipped, execute it.
                locActions[0].startWithTarget(this.target);
                locActions[0].update(1);
                locActions[0].stop();
            }
            if (!locLast) {
                // switching to action 1. stop action 0.
                locActions[0].update(1);
                locActions[0].stop();
            }
        }

        actionFound = locActions[found];
        // Last action found and it is done.
        if (locLast === found && actionFound.isDone())
            return;

        // Last action found and it is done
        if (locLast !== found)
            actionFound.startWithTarget(this.target);

        new_t = new_t * actionFound._timesForRepeat;
        actionFound.update(new_t > 1 ? new_t % 1 : new_t);
        this._last = found;
    },

    /**
     * Returns a reversed action.
     * @returns {Sequence}
     */
    reverse: function () {
        var action = Sequence._actionOneTwo(this._actions[1].reverse(), this._actions[0].reverse());
        this._cloneDecoration(action);
        this._reverseEaseList(action);
        return action;
    }
});

/** helper constructor to create an array of sequenceable actions
 * @function
 * @param tempArray - * @returns {Sequence}
 * @example
 * // example
 * // create sequence with actions
 * var seq = sequence(act1, act2);
 *
 * // create sequence with array
 * var seq = sequence(actArray);
 * todo: It should be use new
 */
sequence = function (/*Multiple Arguments*/tempArray: any) {
    var paramArray = (tempArray instanceof Array) ? tempArray : arguments;
    if ((paramArray.length > 0) && (paramArray[paramArray.length - 1] == null))
        log("parameters should not be ending with null in Javascript");

    var result: any, current: any, i: any, repeat: any;
    while (paramArray && paramArray.length > 0) {
        current = Array.prototype.shift.call(paramArray);
        repeat = current._timesForRepeat || 1;
        current._repeatMethod = false;
        current._timesForRepeat = 1;

        i = 0;
        if (!result) {
            result = current;
            i = 1;
        }

        for (i; i < repeat; i++) {
            result = Sequence._actionOneTwo(result, current);
        }
    }

    return result;
};

/**
 * Please use sequence instead.
 * helper constructor to create an array of sequenceable actions
 * @static
 * @deprecated since v3.0 <br /> Please use sequence instead.
 * @param tempArray - * @returns {Sequence}
 */
Sequence.create = sequence;

/** creates the action
 * @param actionOne - * @param actionTwo - * @returns {Sequence}
 * @private
 */
Sequence._actionOneTwo = function (actionOne: any, actionTwo: any) {
    var sequence = new Sequence();
    sequence.initWithTwoActions(actionOne, actionTwo);
    return sequence;
};

/**
 * Repeats an action a number of times.
 * To repeat an action forever use the CCRepeatForever action.
 * @class * @extends ActionInterval
 * @param action - * @param times - * @example
 * var rep = new Repeat(sequence(jump2, jump1), 5);
 */
Repeat = ActionInterval.extend(/** @lends Repeat# */{
    _times: 0,
    _total: 0,
    _nextDt: 0,
    _actionInstant: false,
    _innerAction: null, //CCFiniteTimeAction

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
     * Creates a Repeat action. Times is an unsigned integer between 1 and pow(2,30).
     * @param action - * @param times - */
    ctor: function (action: any, times: any) {
        ActionInterval.prototype.ctor.call(this);

        times !== undefined && this.initWithAction(action, times);
    },

    /**
     * @param action - * @param times - * @returns {Boolean}
     */
    initWithAction: function (action: any, times: any) {
        var duration = action._duration * times;

        if (this.initWithDuration(duration)) {
            this._times = times;
            this._innerAction = action;
            if (action instanceof ActionInstant) {
                this._actionInstant = true;
                this._times -= 1;
            }
            this._total = 0;
            return true;
        }
        return false;
    },

    /**
     * returns a new clone of the action
     * @returns {Repeat}
     */
    clone: function () {
        var action = new Repeat();
        this._cloneDecoration(action);
        action.initWithAction(this._innerAction.clone(), this._times);
        return action;
    },

    /**
     * Start the action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        this._total = 0;
        this._nextDt = this._innerAction._duration / this._duration;
        ActionInterval.prototype.startWithTarget.call(this, target);
        this._innerAction.startWithTarget(target);
    },

    /**
     * stop the action
     */
    stop: function () {
        this._innerAction.stop();
        Action.prototype.stop.call(this);
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - */
    update: function (dt: any) {
        dt = this._computeEaseTime(dt);
        var locInnerAction = this._innerAction;
        var locDuration = this._duration;
        var locTimes = this._times;
        var locNextDt = this._nextDt;

        if (dt >= locNextDt) {
            while (dt > locNextDt && this._total < locTimes) {
                locInnerAction.update(1);
                this._total++;
                locInnerAction.stop();
                locInnerAction.startWithTarget(this.target);
                locNextDt += locInnerAction._duration / locDuration;
                this._nextDt = locNextDt;
            }

            // fix for issue #1288, incorrect end value of repeat
            if (dt >= 1.0 && this._total < locTimes)
                this._total++;

            // don't set a instant action back or update it, it has no use because it has no duration
            if (!this._actionInstant) {
                if (this._total === locTimes) {
                    locInnerAction.update(1);
                    locInnerAction.stop();
                } else {
                    // issue #390 prevent jerk, use right update
                    locInnerAction.update(dt - (locNextDt - locInnerAction._duration / locDuration));
                }
            }
        } else {
            locInnerAction.update((dt * locTimes) % 1.0);
        }
    },

    /**
     * Return true if the action has finished.
     * @returns {Boolean}
     */
    isDone: function () {
        return this._total === this._times;
    },

    /**
     * returns a reversed action.
     * @returns {Repeat}
     */
    reverse: function () {
        var action = new Repeat(this._innerAction.reverse(), this._times);
        this._cloneDecoration(action);
        this._reverseEaseList(action);
        return action;
    },

    /**
     * Set inner Action.
     * @param action - */
    setInnerAction: function (action: any) {
        if (this._innerAction !== action) {
            this._innerAction = action;
        }
    },

    /**
     * Get inner Action.
     * @returns {FiniteTimeAction}
     */
    getInnerAction: function () {
        return this._innerAction;
    }
});

/**
 * Creates a Repeat action. Times is an unsigned integer between 1 and pow(2,30)
 * @function
 * @param action - * @param times - * @returns {Repeat}
 * @example
 * // example
 * var rep = repeat(sequence(jump2, jump1), 5);
 */
repeat = function (action: any, times: any) {
    return new Repeat(action, times);
};

/**
 * Please use repeat instead
 * Creates a Repeat action. Times is an unsigned integer between 1 and pow(2,30)
 * @static
 * @deprecated since v3.0 <br /> Please use repeat instead.
 * @param action - * @param times - * @returns {Repeat}
 */
Repeat.create = repeat;


/**  Repeats an action for ever.  <br/>
 * To repeat the an action for a limited number of times use the Repeat action. <br/>
 * @warning This action can't be Sequenceable because it is not an IntervalAction
 * @class * @extends ActionInterval
 * @param action - * @example
 * var rep = new RepeatForever(sequence(jump2, jump1), 5);
 */
RepeatForever = ActionInterval.extend(/** @lends RepeatForever# */{
    _innerAction: null, //CCActionInterval

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
     * Create a acton which repeat forever.
     * @param action - */
    ctor: function (action: any) {
        ActionInterval.prototype.ctor.call(this);
        this._innerAction = null;

        action && this.initWithAction(action);
    },

    /**
     * @param action - * @returns {Boolean}
     */
    initWithAction: function (action: any) {
        if (!action)
            throw new Error("RepeatForever.initWithAction(): action must be non null");

        this._innerAction = action;
        return true;
    },

    /**
     * returns a new clone of the action
     * @returns {RepeatForever}
     */
    clone: function () {
        var action = new RepeatForever();
        this._cloneDecoration(action);
        action.initWithAction(this._innerAction.clone());
        return action;
    },

    /**
     * Start the action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        ActionInterval.prototype.startWithTarget.call(this, target);
        this._innerAction.startWithTarget(target);
    },

    /**
     * called every frame with it's delta time. <br />
     * DON'T override unless you know what you are doing.
     * @param dt delta time in seconds
     */
    step: function (dt: any) {
        var locInnerAction = this._innerAction;
        locInnerAction.step(dt);
        if (locInnerAction.isDone()) {
            //var diff = locInnerAction.getElapsed() - locInnerAction._duration;
            locInnerAction.startWithTarget(this.target);
            // to prevent jerk. issue #390 ,1247
            //this._innerAction.step(0);
            //this._innerAction.step(diff);
            locInnerAction.step(locInnerAction.getElapsed() - locInnerAction._duration);
        }
    },

    /**
     * Return true if the action has finished.
     * @returns {Boolean}
     */
    isDone: function () {
        return false;
    },

    /**
     * Returns a reversed action.
     * @returns {RepeatForever}
     */
    reverse: function () {
        var action = new RepeatForever(this._innerAction.reverse());
        this._cloneDecoration(action);
        this._reverseEaseList(action);
        return action;
    },

    /**
     * Set inner action.
     * @param action - */
    setInnerAction: function (action: any) {
        if (this._innerAction !== action) {
            this._innerAction = action;
        }
    },

    /**
     * Get inner action.
     * @returns {ActionInterval}
     */
    getInnerAction: function () {
        return this._innerAction;
    }
});

/**
 * Create a acton which repeat forever
 * @function
 * @param action - * @returns {RepeatForever}
 * @example
 * // example
 * var repeat = repeatForever(rotateBy(1.0, 360));
 */
repeatForever = function (action: any) {
    return new RepeatForever(action);
};

/**
 * Please use repeatForever instead
 * Create a acton which repeat forever
 * @static
 * @deprecated since v3.0 <br /> Please use repeatForever instead.
 * @param action - * @returns {RepeatForever}
 * @param tempArray - * @example
 * var action = new Spawn(jumpBy(2, p(300, 0), 50, 4), rotateBy(2, 720));
 */
RepeatForever.create = repeatForever;


/** Spawn a new action immediately
 * @class * @extends ActionInterval
 */
Spawn = ActionInterval.extend(/** @lends Spawn# */{
    _one: null,
    _two: null,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param tempArray - */
    ctor: function (tempArray: any) {
        ActionInterval.prototype.ctor.call(this);
        this._one = null;
        this._two = null;

        var i: any, paramArray: any, last: any;
        if (tempArray instanceof Array) {
            paramArray = tempArray;
        }
        else {
            paramArray = new Array(arguments.length);
            for (i = 0; i < arguments.length; ++i) {
                paramArray[i] = arguments[i];
            }
        }
        last = paramArray.length - 1;
        if ((last >= 0) && (paramArray[last] == null))
            log("parameters should not be ending with null in Javascript");

        if (last >= 0) {
            var prev = paramArray[0], action1: any;
            for (i = 1; i < last; i++) {
                if (paramArray[i]) {
                    action1 = prev;
                    prev = Spawn._actionOneTwo(action1, paramArray[i]);
                }
            }
            this.initWithTwoActions(prev, paramArray[last]);
        }
    },

    /** initializes the Spawn action with the 2 actions to spawn
     * @param action1 - * @param action2 - * @returns {Boolean}
     */
    initWithTwoActions: function (action1: any, action2: any) {
        if (!action1 || !action2)
            throw new Error("Spawn.initWithTwoActions(): arguments must all be non null");

        var ret = false;

        var d1 = action1._duration;
        var d2 = action2._duration;

        if (this.initWithDuration(Math.max(d1, d2))) {
            this._one = action1;
            this._two = action2;

            if (d1 > d2) {
                this._two = Sequence._actionOneTwo(action2, delayTime(d1 - d2));
            } else if (d1 < d2) {
                this._one = Sequence._actionOneTwo(action1, delayTime(d2 - d1));
            }

            ret = true;
        }
        return ret;
    },

    /**
     * returns a new clone of the action
     * @returns {Spawn}
     */
    clone: function () {
        var action = new Spawn();
        this._cloneDecoration(action);
        action.initWithTwoActions(this._one.clone(), this._two.clone());
        return action;
    },

    /**
     * Start the action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        ActionInterval.prototype.startWithTarget.call(this, target);
        this._one.startWithTarget(target);
        this._two.startWithTarget(target);
    },

    /**
     * Stop the action
     */
    stop: function () {
        this._one.stop();
        this._two.stop();
        Action.prototype.stop.call(this);
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - */
    update: function (dt: any) {
        dt = this._computeEaseTime(dt);
        if (this._one)
            this._one.update(dt);
        if (this._two)
            this._two.update(dt);
    },

    /**
     * Returns a reversed action.
     * @returns {Spawn}
     */
    reverse: function () {
        var action = Spawn._actionOneTwo(this._one.reverse(), this._two.reverse());
        this._cloneDecoration(action);
        this._reverseEaseList(action);
        return action;
    }
});

/**
 * Create a spawn action which runs several actions in parallel.
 * @function
 * @param tempArray - * @returns {Spawn}
 * @example
 * // example
 * var action = spawn(jumpBy(2, p(300, 0), 50, 4), rotateBy(2, 720));
 * todo:It should be the direct use new
 */
spawn = function (/*Multiple Arguments*/tempArray: any) {
    var paramArray = (tempArray instanceof Array) ? tempArray : arguments;
    if ((paramArray.length > 0) && (paramArray[paramArray.length - 1] == null))
        log("parameters should not be ending with null in Javascript");

    var prev = paramArray[0];
    for (var i = 1; i < paramArray.length; i++) {
        if (paramArray[i] != null)
            prev = Spawn._actionOneTwo(prev, paramArray[i]);
    }
    return prev;
};

/**
 * Please use spawn instead.
 * Create a spawn action which runs several actions in parallel.
 * @static
 * @deprecated since v3.0 <br /> Please use spawn instead.
 * @param tempArray - * @returns {Spawn}
 */
Spawn.create = spawn;

/**
 * @param action1 - * @param action2 - * @returns {Spawn}
 * @private
 */
Spawn._actionOneTwo = function (action1: any, action2: any) {
    var pSpawn = new Spawn();
    pSpawn.initWithTwoActions(action1, action2);
    return pSpawn;
};


/**
 * Rotates a Node object to a certain angle by modifying it's.
 * rotation attribute. <br/>
 * The direction will be decided by the shortest angle.
 * @class * @extends ActionInterval
 * @param duration - duration in seconds
 * @param deltaAngleX - deltaAngleX in degrees.
 * @param {Number} [deltaAngleY] deltaAngleY in degrees.
 * @example
 * var rotateTo = new RotateTo(2, 61.0);
 */
RotateTo = ActionInterval.extend(/** @lends RotateTo# */{
    _dstAngleX: 0,
    _startAngleX: 0,
    _diffAngleX: 0,

    _dstAngleY: 0,
    _startAngleY: 0,
    _diffAngleY: 0,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
     * Creates a RotateTo action with x and y rotation angles.
     * @param duration - duration in seconds
     * @param deltaAngleX - deltaAngleX in degrees.
     * @param {Number} [deltaAngleY] deltaAngleY in degrees.
     */
    ctor: function (duration: any, deltaAngleX: any, deltaAngleY: any) {
        ActionInterval.prototype.ctor.call(this);

        deltaAngleX !== undefined && this.initWithDuration(duration, deltaAngleX, deltaAngleY);
    },

    /**
     * Initializes the action.
     * @param duration - * @param deltaAngleX - * @param deltaAngleY - * @returns {Boolean}
     */
    initWithDuration: function (duration: any, deltaAngleX: any, deltaAngleY: any) {
        if (ActionInterval.prototype.initWithDuration.call(this, duration)) {
            this._dstAngleX = deltaAngleX || 0;
            this._dstAngleY = deltaAngleY !== undefined ? deltaAngleY : this._dstAngleX;
            return true;
        }
        return false;
    },

    /**
     * returns a new clone of the action
     * @returns {RotateTo}
     */
    clone: function () {
        var action = new RotateTo();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration, this._dstAngleX, this._dstAngleY);
        return action;
    },

    /**
     * Start the action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        ActionInterval.prototype.startWithTarget.call(this, target);

        // Calculate X
        var locStartAngleX = target.rotationX % 360.0;
        var locDiffAngleX = this._dstAngleX - locStartAngleX;
        if (locDiffAngleX > 180)
            locDiffAngleX -= 360;
        if (locDiffAngleX < -180)
            locDiffAngleX += 360;
        this._startAngleX = locStartAngleX;
        this._diffAngleX = locDiffAngleX;

        // Calculate Y  It's duplicated from calculating X since the rotation wrap should be the same
        this._startAngleY = target.rotationY % 360.0;
        var locDiffAngleY = this._dstAngleY - this._startAngleY;
        if (locDiffAngleY > 180)
            locDiffAngleY -= 360;
        if (locDiffAngleY < -180)
            locDiffAngleY += 360;
        this._diffAngleY = locDiffAngleY;
    },

    /**
     * RotateTo reverse not implemented.
     * Will be overridden.
     * @returns {Action}
     */
    reverse: function () {
        log("RotateTo.reverse(): it should be overridden in subclass.");
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - */
    update: function (dt: any) {
        dt = this._computeEaseTime(dt);
        if (this.target) {
            this.target.rotationX = this._startAngleX + this._diffAngleX * dt;
            this.target.rotationY = this._startAngleY + this._diffAngleY * dt;
        }
    }
});

/**
 * Creates a RotateTo action with separate rotation angles.
 * To specify the angle of rotation.
 * @function
 * @param duration - duration in seconds
 * @param deltaAngleX - deltaAngleX in degrees.
 * @param {Number} [deltaAngleY] deltaAngleY in degrees.
 * @returns {RotateTo}
 * @example
 * // example
 * var rotateTo = rotateTo(2, 61.0);
 */
rotateTo = function (duration: any, deltaAngleX: any, deltaAngleY: any) {
    return new RotateTo(duration, deltaAngleX, deltaAngleY);
};

/**
 * Please use rotateTo instead
 * Creates a RotateTo action with separate rotation angles.
 * To specify the angle of rotation.
 * @static
 * @deprecated since v3.0 <br /> Please use rotateTo instead.
 * @param duration - duration in seconds
 * @param deltaAngleX - deltaAngleX in degrees.
 * @param {Number} [deltaAngleY] deltaAngleY in degrees.
 * @returns {RotateTo}
 */
RotateTo.create = rotateTo;


/**
 * Rotates a Node object clockwise a number of degrees by modifying it's rotation attribute.
 * Relative to its properties to modify.
 * @class * @extends ActionInterval
 * @param duration - duration in seconds
 * @param deltaAngleX - deltaAngleX in degrees
 * @param {Number} [deltaAngleY] deltaAngleY in degrees
 * @example
 * var actionBy = new RotateBy(2, 360);
 */
RotateBy = ActionInterval.extend(/** @lends RotateBy# */{
    _angleX: 0,
    _startAngleX: 0,
    _angleY: 0,
    _startAngleY: 0,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param duration - duration in seconds
     * @param deltaAngleX - deltaAngleX in degrees
     * @param {Number} [deltaAngleY] deltaAngleY in degrees
     */
    ctor: function (duration: any, deltaAngleX: any, deltaAngleY: any) {
        ActionInterval.prototype.ctor.call(this);

        deltaAngleX !== undefined && this.initWithDuration(duration, deltaAngleX, deltaAngleY);
    },

    /**
     * Initializes the action.
     * @param duration - duration in seconds
     * @param deltaAngleX - deltaAngleX in degrees
     * @param {Number} [deltaAngleY=] deltaAngleY in degrees
     * @returns {Boolean}
     */
    initWithDuration: function (duration: any, deltaAngleX: any, deltaAngleY: any) {
        if (ActionInterval.prototype.initWithDuration.call(this, duration)) {
            this._angleX = deltaAngleX || 0;
            this._angleY = deltaAngleY || this._angleX;
            return true;
        }
        return false;
    },

    /**
     * returns a new clone of the action
     * @returns {RotateBy}
     */
    clone: function () {
        var action = new RotateBy();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration, this._angleX, this._angleY);
        return action;
    },

    /**
     * Start the action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        ActionInterval.prototype.startWithTarget.call(this, target);
        this._startAngleX = target.rotationX;
        this._startAngleY = target.rotationY;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - */
    update: function (dt: any) {
        dt = this._computeEaseTime(dt);
        if (this.target) {
            this.target.rotationX = this._startAngleX + this._angleX * dt;
            this.target.rotationY = this._startAngleY + this._angleY * dt;
        }
    },

    /**
     * Returns a reversed action.
     * @returns {RotateBy}
     */
    reverse: function () {
        var action = new RotateBy(this._duration, -this._angleX, -this._angleY);
        this._cloneDecoration(action);
        this._reverseEaseList(action);
        return action;
    }
});

/**
 * Rotates a Node object clockwise a number of degrees by modifying it's rotation attribute.
 * Relative to its properties to modify.
 * @function
 * @param duration - duration in seconds
 * @param deltaAngleX - deltaAngleX in degrees
 * @param {Number} [deltaAngleY] deltaAngleY in degrees
 * @returns {RotateBy}
 * @example
 * // example
 * var actionBy = rotateBy(2, 360);
 */
rotateBy = function (duration: any, deltaAngleX: any, deltaAngleY: any) {
    return new RotateBy(duration, deltaAngleX, deltaAngleY);
};
/**
 * Please use rotateBy instead.
 * Rotates a Node object clockwise a number of degrees by modifying it's rotation attribute.
 * Relative to its properties to modify.
 * @static
 * @deprecated since v3.0 <br /> Please use rotateBy instead.
 * @param duration - duration in seconds
 * @param deltaAngleX - deltaAngleX in degrees
 * @param {Number} [deltaAngleY] deltaAngleY in degrees
 * @returns {RotateBy}
 */
RotateBy.create = rotateBy;


/**
 * <p>
 *     Moves a CCNode object x,y pixels by modifying it's position attribute.                                  <br/>
 *     x and y are relative to the position of the object.                                                     <br/>
 *     Several CCMoveBy actions can be concurrently called, and the resulting                                  <br/>
 *     movement will be the sum of individual movements.
 * </p>
 * @class * @extends ActionInterval
 * @param duration - duration in seconds
 * @param deltaPos - * @param {Number} [deltaY]
 * @example
 * var actionBy = moveBy(2, p(windowSize.width - 40, windowSize.height - 40));
 */
MoveBy = ActionInterval.extend(/** @lends MoveBy# */{
    _positionDelta: null,
    _startPosition: null,
    _previousPosition: null,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param duration - duration in seconds
     * @param deltaPos - * @param {Number} [deltaY]
     */
    ctor: function (duration: any, deltaPos: any, deltaY: any) {
        ActionInterval.prototype.ctor.call(this);

        this._positionDelta = p(0, 0);
        this._startPosition = p(0, 0);
        this._previousPosition = p(0, 0);

        deltaPos !== undefined && this.initWithDuration(duration, deltaPos, deltaY);
    },

    /**
     * Initializes the action.
     * @param duration - duration in seconds
     * @param position - * @param {Number} [y]
     * @returns {Boolean}
     */
    initWithDuration: function (duration: any, position: any, y: any) {
        if (ActionInterval.prototype.initWithDuration.call(this, duration)) {
            if (position.x !== undefined) {
                y = position.y;
                position = position.x;
            }

            this._positionDelta.x = position;
            this._positionDelta.y = y;
            return true;
        }
        return false;
    },

    /**
     * returns a new clone of the action
     * @returns {MoveBy}
     */
    clone: function () {
        var action = new MoveBy();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration, this._positionDelta);
        return action;
    },

    /**
     * Start the action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        ActionInterval.prototype.startWithTarget.call(this, target);
        var locPosX = target.getPositionX();
        var locPosY = target.getPositionY();
        this._previousPosition.x = locPosX;
        this._previousPosition.y = locPosY;
        this._startPosition.x = locPosX;
        this._startPosition.y = locPosY;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - */
    update: function (dt: any) {
        dt = this._computeEaseTime(dt);
        if (this.target) {
            var x = this._positionDelta.x * dt;
            var y = this._positionDelta.y * dt;
            var locStartPosition = this._startPosition;
            if (ENABLE_STACKABLE_ACTIONS) {
                var targetX = this.target.getPositionX();
                var targetY = this.target.getPositionY();
                var locPreviousPosition = this._previousPosition;

                locStartPosition.x = locStartPosition.x + targetX - locPreviousPosition.x;
                locStartPosition.y = locStartPosition.y + targetY - locPreviousPosition.y;
                x = x + locStartPosition.x;
                y = y + locStartPosition.y;
                locPreviousPosition.x = x;
                locPreviousPosition.y = y;
                this.target.setPosition(x, y);
            } else {
                this.target.setPosition(locStartPosition.x + x, locStartPosition.y + y);
            }
        }
    },

    /**
     * MoveTo reverse is not implemented
     * @returns {MoveBy}
     */
    reverse: function () {
        var action = new MoveBy(this._duration, p(-this._positionDelta.x, -this._positionDelta.y));
        this._cloneDecoration(action);
        this._reverseEaseList(action);
        return action;
    }
});

/**
 * Create the action.
 * Relative to its coordinate moves a certain distance.
 * @function
 * @param duration - duration in seconds
 * @param deltaPos - * @param deltaY - * @returns {MoveBy}
 * @example
 * // example
 * var actionBy = moveBy(2, p(windowSize.width - 40, windowSize.height - 40));
 */
moveBy = function (duration: any, deltaPos: any, deltaY: any) {
    return new MoveBy(duration, deltaPos, deltaY);
};
/**
 * Please use moveBy instead.
 * Relative to its coordinate moves a certain distance.
 * @static
 * @deprecated since v3.0 please use moveBy instead.
 * @param duration - duration in seconds
 * @param deltaPos - * @param deltaY - * @returns {MoveBy}
 */
MoveBy.create = moveBy;


/**
 * Moves a CCNode object to the position x,y. x and y are absolute coordinates by modifying it's position attribute. <br/>
 * Several CCMoveTo actions can be concurrently called, and the resulting                                            <br/>
 * movement will be the sum of individual movements.
 * @class * @extends MoveBy
 * @param duration - duration in seconds
 * @param position - * @param y - * @example
 * var actionTo = new MoveTo(2, p(80, 80));
 */
MoveTo = MoveBy.extend(/** @lends MoveTo# */{
    _endPosition: null,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param duration - duration in seconds
     * @param position - * @param y - */
    ctor: function (duration: any, position: any, y: any) {
        MoveBy.prototype.ctor.call(this);
        this._endPosition = p(0, 0);

        position !== undefined && this.initWithDuration(duration, position, y);
    },

    /**
     * Initializes the action.
     * @param duration - duration in seconds
     * @param position - * @param y - * @returns {Boolean}
     */
    initWithDuration: function (duration: any, position: any, y: any) {
        if (MoveBy.prototype.initWithDuration.call(this, duration, position, y)) {
            if (position.x !== undefined) {
                y = position.y;
                position = position.x;
            }

            this._endPosition.x = position;
            this._endPosition.y = y;
            return true;
        }
        return false;
    },

    /**
     * returns a new clone of the action
     * @returns {MoveTo}
     */
    clone: function () {
        var action = new MoveTo();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration, this._endPosition);
        return action;
    },

    /**
     * Start the action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        MoveBy.prototype.startWithTarget.call(this, target);
        this._positionDelta.x = this._endPosition.x - target.getPositionX();
        this._positionDelta.y = this._endPosition.y - target.getPositionY();
    }
});

/**
 * Create new action.
 * Moving to the specified coordinates.
 * @function
 * @param duration - duration in seconds
 * @param position - * @param y - * @returns {MoveTo}
 * @example
 * // example
 * var actionTo = moveTo(2, p(80, 80));
 */
moveTo = function (duration: any, position: any, y: any) {
    return new MoveTo(duration, position, y);
};
/**
 * Please use moveTo instead.
 * Moving to the specified coordinates.
 * @static
 * @deprecated since v3.0 <br /> Please use moveTo instead.
 * @param duration - duration in seconds
 * @param position - * @param y - * @returns {MoveTo}
 */
MoveTo.create = moveTo;

/**
 * Skews a Node object to given angles by modifying it's skewX and skewY attributes
 * @class * @extends ActionInterval
 * @param t - time in seconds
 * @param sx - * @param sy - * @example
 * var actionTo = new SkewTo(2, 37.2, -37.2);
 */
SkewTo = ActionInterval.extend(/** @lends SkewTo# */{
    _skewX: 0,
    _skewY: 0,
    _startSkewX: 0,
    _startSkewY: 0,
    _endSkewX: 0,
    _endSkewY: 0,
    _deltaX: 0,
    _deltaY: 0,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param t - time in seconds
     * @param sx - * @param sy - */
    ctor: function (t: any, sx: any, sy: any) {
        ActionInterval.prototype.ctor.call(this);

        sy !== undefined && this.initWithDuration(t, sx, sy);
    },

    /**
     * Initializes the action.
     * @param t - time in seconds
     * @param sx - * @param sy - * @returns {Boolean}
     */
    initWithDuration: function (t: any, sx: any, sy: any) {
        var ret = false;
        if (ActionInterval.prototype.initWithDuration.call(this, t)) {
            this._endSkewX = sx;
            this._endSkewY = sy;
            ret = true;
        }
        return ret;
    },

    /**
     * returns a new clone of the action
     * @returns {SkewTo}
     */
    clone: function () {
        var action = new SkewTo();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration, this._endSkewX, this._endSkewY);
        return action;
    },

    /**
     * Start the action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        ActionInterval.prototype.startWithTarget.call(this, target);

        this._startSkewX = target.skewX % 180;
        this._deltaX = this._endSkewX - this._startSkewX;
        if (this._deltaX > 180)
            this._deltaX -= 360;
        if (this._deltaX < -180)
            this._deltaX += 360;

        this._startSkewY = target.skewY % 360;
        this._deltaY = this._endSkewY - this._startSkewY;
        if (this._deltaY > 180)
            this._deltaY -= 360;
        if (this._deltaY < -180)
            this._deltaY += 360;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - */
    update: function (dt: any) {
        dt = this._computeEaseTime(dt);
        this.target.skewX = this._startSkewX + this._deltaX * dt;
        this.target.skewY = this._startSkewY + this._deltaY * dt;
    }
});
/**
 * Create new action.
 * Skews a Node object to given angles by modifying it's skewX and skewY attributes.
 * Changes to the specified value.
 * @function
 * @param t - time in seconds
 * @param sx - * @param sy - * @returns {SkewTo}
 * @example
 * // example
 * var actionTo = skewTo(2, 37.2, -37.2);
 */
skewTo = function (t: any, sx: any, sy: any) {
    return new SkewTo(t, sx, sy);
};
/**
 * Please use skewTo instead.
 * Skews a Node object to given angles by modifying it's skewX and skewY attributes.
 * Changes to the specified value.
 * @static
 * @deprecated since v3.0 <br /> Please use skewTo instead.
 * @param t - time in seconds
 * @param sx - * @param sy - * @returns {SkewTo}
 */
SkewTo.create = skewTo;

/**
 * Skews a Node object by skewX and skewY degrees.
 * Relative to its attribute modification.
 * @class * @extends SkewTo
 * @param t - time in seconds
 * @param sx - skew in degrees for X axis
 * @param sy - skew in degrees for Y axis
 */
SkewBy = SkewTo.extend(/** @lends SkewBy# */{

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param t - time in seconds
     * @param sx - skew in degrees for X axis
     * @param sy - skew in degrees for Y axis
     */
    ctor: function (t: any, sx: any, sy: any) {
        SkewTo.prototype.ctor.call(this);
        sy !== undefined && this.initWithDuration(t, sx, sy);
    },

    /**
     * Initializes the action.
     * @param t - time in seconds
     * @param deltaSkewX - skew in degrees for X axis
     * @param deltaSkewY - skew in degrees for Y axis
     * @returns {Boolean}
     */
    initWithDuration: function (t: any, deltaSkewX: any, deltaSkewY: any) {
        var ret = false;
        if (SkewTo.prototype.initWithDuration.call(this, t, deltaSkewX, deltaSkewY)) {
            this._skewX = deltaSkewX;
            this._skewY = deltaSkewY;
            ret = true;
        }
        return ret;
    },

    /**
     * returns a new clone of the action
     * @returns {SkewBy}
     */
    clone: function () {
        var action = new SkewBy();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration, this._skewX, this._skewY);
        return action;
    },

    /**
     * Start the action width target.
     * @param target - */
    startWithTarget: function (target: any) {
        SkewTo.prototype.startWithTarget.call(this, target);
        this._deltaX = this._skewX;
        this._deltaY = this._skewY;
        this._endSkewX = this._startSkewX + this._deltaX;
        this._endSkewY = this._startSkewY + this._deltaY;
    },

    /**
     * Returns a reversed action.
     * @returns {SkewBy}
     */
    reverse: function () {
        var action = new SkewBy(this._duration, -this._skewX, -this._skewY);
        this._cloneDecoration(action);
        this._reverseEaseList(action);
        return action;
    }
});

/**
 * Skews a Node object by skewX and skewY degrees. <br />
 * Relative to its attribute modification.
 * @function
 * @param t - time in seconds
 * @param sx - sx skew in degrees for X axis
 * @param sy - sy skew in degrees for Y axis
 * @returns {SkewBy}
 * @example
 * // example
 * var actionBy = skewBy(2, 0, -90);
 */
skewBy = function (t: any, sx: any, sy: any) {
    return new SkewBy(t, sx, sy);
};
/**
 * Please use skewBy instead. <br />
 * Skews a Node object by skewX and skewY degrees. <br />
 * Relative to its attribute modification.
 * @static
 * @deprecated since v3.0 please use skewBy instead.
 * @param t - time in seconds
 * @param sx - sx skew in degrees for X axis
 * @param sy - sy skew in degrees for Y axis
 * @returns {SkewBy}
 */
SkewBy.create = skewBy;


/**
 * Moves a Node object simulating a parabolic jump movement by modifying it's position attribute.
 * Relative to its movement.
 * @class * @extends ActionInterval
 * @param duration - * @param position - * @param {Number} [y]
 * @param height - * @param jumps - * @example
 * var actionBy = new JumpBy(2, p(300, 0), 50, 4);
 * var actionBy = new JumpBy(2, 300, 0, 50, 4);
 */
JumpBy = ActionInterval.extend(/** @lends JumpBy# */{
    _startPosition: null,
    _delta: null,
    _height: 0,
    _jumps: 0,
    _previousPosition: null,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param duration - * @param position - * @param {Number} [y]
     * @param height - * @param jumps - */
    ctor: function (duration: any, position: any, y: any, height: any, jumps: any) {
        ActionInterval.prototype.ctor.call(this);
        this._startPosition = p(0, 0);
        this._previousPosition = p(0, 0);
        this._delta = p(0, 0);

        height !== undefined && this.initWithDuration(duration, position, y, height, jumps);
    },
    /**
     * Initializes the action.
     * @param duration - * @param position - * @param {Number} [y]
     * @param height - * @param jumps - * @returns {Boolean}
     * @example
     * actionBy.initWithDuration(2, p(300, 0), 50, 4);
     * actionBy.initWithDuration(2, 300, 0, 50, 4);
     */
    initWithDuration: function (duration: any, position: any, y: any, height: any, jumps: any) {
        if (ActionInterval.prototype.initWithDuration.call(this, duration)) {
            if (jumps === undefined) {
                jumps = height;
                height = y;
                y = position.y;
                position = position.x;
            }
            this._delta.x = position;
            this._delta.y = y;
            this._height = height;
            this._jumps = jumps;
            return true;
        }
        return false;
    },

    /**
     * returns a new clone of the action
     * @returns {JumpBy}
     */
    clone: function () {
        var action = new JumpBy();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration, this._delta, this._height, this._jumps);
        return action;
    },

    /**
     * Start the action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        ActionInterval.prototype.startWithTarget.call(this, target);
        var locPosX = target.getPositionX();
        var locPosY = target.getPositionY();
        this._previousPosition.x = locPosX;
        this._previousPosition.y = locPosY;
        this._startPosition.x = locPosX;
        this._startPosition.y = locPosY;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - */
    update: function (dt: any) {
        dt = this._computeEaseTime(dt);
        if (this.target) {
            var frac = dt * this._jumps % 1.0;
            var y = this._height * 4 * frac * (1 - frac);
            y += this._delta.y * dt;

            var x = this._delta.x * dt;
            var locStartPosition = this._startPosition;
            if (ENABLE_STACKABLE_ACTIONS) {
                var targetX = this.target.getPositionX();
                var targetY = this.target.getPositionY();
                var locPreviousPosition = this._previousPosition;

                locStartPosition.x = locStartPosition.x + targetX - locPreviousPosition.x;
                locStartPosition.y = locStartPosition.y + targetY - locPreviousPosition.y;
                x = x + locStartPosition.x;
                y = y + locStartPosition.y;
                locPreviousPosition.x = x;
                locPreviousPosition.y = y;
                this.target.setPosition(x, y);
            } else {
                this.target.setPosition(locStartPosition.x + x, locStartPosition.y + y);
            }
        }
    },

    /**
     * Returns a reversed action.
     * @returns {JumpBy}
     */
    reverse: function () {
        var action = new JumpBy(this._duration, p(-this._delta.x, -this._delta.y), this._height, this._jumps);
        this._cloneDecoration(action);
        this._reverseEaseList(action);
        return action;
    }
});

/**
 * Moves a Node object simulating a parabolic jump movement by modifying it's position attribute.
 * Relative to its movement.
 * @function
 * @param duration - * @param position - * @param {Number} [y]
 * @param height - * @param jumps - * @returns {JumpBy}
 * @example
 * // example
 * var actionBy = jumpBy(2, p(300, 0), 50, 4);
 * var actionBy = jumpBy(2, 300, 0, 50, 4);
 */
jumpBy = function (duration: any, position: any, y: any, height: any, jumps: any) {
    return new JumpBy(duration, position, y, height, jumps);
};
/**
 * Please use jumpBy instead. <br />
 * Moves a Node object simulating a parabolic jump movement by modifying it's position attribute. <br />
 * Relative to its movement.
 * @static
 * @deprecated since v3.0 please use jumpBy instead.
 * @param duration - * @param position - * @param {Number} [y]
 * @param height - * @param jumps - * @returns {JumpBy}
 */
JumpBy.create = jumpBy;

/**
 * Moves a Node object to a parabolic position simulating a jump movement by modifying it's position attribute. <br />
 * Jump to the specified location.
 * @class * @extends JumpBy
 * @param duration - * @param position - * @param {Number} [y]
 * @param height - * @param jumps - * @example
 * var actionTo = new JumpTo(2, p(300, 0), 50, 4);
 * var actionTo = new JumpTo(2, 300, 0, 50, 4);
 */
JumpTo = JumpBy.extend(/** @lends JumpTo# */{
    _endPosition: null,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param duration - * @param position - * @param {Number} [y]
     * @param height - * @param jumps - */
    ctor: function (duration: any, position: any, y: any, height: any, jumps: any) {
        JumpBy.prototype.ctor.call(this);
        this._endPosition = p(0, 0);

        height !== undefined && this.initWithDuration(duration, position, y, height, jumps);
    },
    /**
     * Initializes the action.
     * @param duration - * @param position - * @param {Number} [y]
     * @param height - * @param jumps - * @returns {Boolean}
     * @example
     * actionTo.initWithDuration(2, p(300, 0), 50, 4);
     * actionTo.initWithDuration(2, 300, 0, 50, 4);
     */
    initWithDuration: function (duration: any, position: any, y: any, height: any, jumps: any) {
        if (JumpBy.prototype.initWithDuration.call(this, duration, position, y, height, jumps)) {
            if (jumps === undefined) {
                y = position.y;
                position = position.x;
            }
            this._endPosition.x = position;
            this._endPosition.y = y;
            return true;
        }
        return false;
    },
    /**
     * Start the action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        JumpBy.prototype.startWithTarget.call(this, target);
        this._delta.x = this._endPosition.x - this._startPosition.x;
        this._delta.y = this._endPosition.y - this._startPosition.y;
    },

    /**
     * returns a new clone of the action
     * @returns {JumpTo}
     */
    clone: function () {
        var action = new JumpTo();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration, this._endPosition, this._height, this._jumps);
        return action;
    }
});

/**
 * Moves a Node object to a parabolic position simulating a jump movement by modifying it's position attribute. <br />
 * Jump to the specified location.
 * @function
 * @param duration - * @param position - * @param {Number} [y]
 * @param height - * @param jumps - * @returns {JumpTo}
 * @example
 * // example
 * var actionTo = jumpTo(2, p(300, 300), 50, 4);
 * var actionTo = jumpTo(2, 300, 300, 50, 4);
 */
jumpTo = function (duration: any, position: any, y: any, height: any, jumps: any) {
    return new JumpTo(duration, position, y, height, jumps);
};
/**
 * Please use jumpTo instead.
 * Moves a Node object to a parabolic position simulating a jump movement by modifying it's position attribute. <br />
 * Jump to the specified location.
 * @static
 * @deprecated since v3.0 please use jumpTo instead.
 * @param duration - * @param position - * @param {Number} [y]
 * @param height - * @param jumps - * @returns {JumpTo}
 */
JumpTo.create = jumpTo;

/**
 * @function
 * @param a - * @param b - * @param c - * @param d - * @param t - * @returns {Number}
 */
bezierAt = function (a: any, b: any, c: any, d: any, t: any) {
    return (Math.pow(1 - t, 3) * a +
    3 * t * (Math.pow(1 - t, 2)) * b +
    3 * Math.pow(t, 2) * (1 - t) * c +
    Math.pow(t, 3) * d );
};

/** An action that moves the target with a cubic Bezier curve by a certain distance.
 * Relative to its movement.
 * @class * @extends ActionInterval
 * @param t - time in seconds
 * @param c - Array of points
 * @example
 * var bezier = [p(0, windowSize.height / 2), p(300, -windowSize.height / 2), p(300, 100)];
 * var bezierForward = new BezierBy(3, bezier);
 */
BezierBy = ActionInterval.extend(/** @lends BezierBy# */{
    _config: null,
    _startPosition: null,
    _previousPosition: null,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param t - time in seconds
     * @param c - Array of points
     */
    ctor: function (t: any, c: any) {
        ActionInterval.prototype.ctor.call(this);
        this._config = [];
        this._startPosition = p(0, 0);
        this._previousPosition = p(0, 0);

        c && this.initWithDuration(t, c);
    },

    /**
     * Initializes the action.
     * @param t - time in seconds
     * @param c - Array of points
     * @returns {Boolean}
     */
    initWithDuration: function (t: any, c: any) {
        if (ActionInterval.prototype.initWithDuration.call(this, t)) {
            this._config = c;
            return true;
        }
        return false;
    },

    /**
     * returns a new clone of the action
     * @returns {BezierBy}
     */
    clone: function () {
        var action = new BezierBy();
        this._cloneDecoration(action);
        var newConfigs: any = [];
        for (var i = 0; i < this._config.length; i++) {
            var selConf = this._config[i];
            newConfigs.push(p(selConf.x, selConf.y));
        }
        action.initWithDuration(this._duration, newConfigs);
        return action;
    },

    /**
     * Start the action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        ActionInterval.prototype.startWithTarget.call(this, target);
        var locPosX = target.getPositionX();
        var locPosY = target.getPositionY();
        this._previousPosition.x = locPosX;
        this._previousPosition.y = locPosY;
        this._startPosition.x = locPosX;
        this._startPosition.y = locPosY;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - */
    update: function (dt: any) {
        dt = this._computeEaseTime(dt);
        if (this.target) {
            var locConfig = this._config;
            var xa = 0;
            var xb = locConfig[0].x;
            var xc = locConfig[1].x;
            var xd = locConfig[2].x;

            var ya = 0;
            var yb = locConfig[0].y;
            var yc = locConfig[1].y;
            var yd = locConfig[2].y;

            var x = bezierAt(xa, xb, xc, xd, dt);
            var y = bezierAt(ya, yb, yc, yd, dt);

            var locStartPosition = this._startPosition;
            if (ENABLE_STACKABLE_ACTIONS) {
                var targetX = this.target.getPositionX();
                var targetY = this.target.getPositionY();
                var locPreviousPosition = this._previousPosition;

                locStartPosition.x = locStartPosition.x + targetX - locPreviousPosition.x;
                locStartPosition.y = locStartPosition.y + targetY - locPreviousPosition.y;
                x = x + locStartPosition.x;
                y = y + locStartPosition.y;
                locPreviousPosition.x = x;
                locPreviousPosition.y = y;
                this.target.setPosition(x, y);
            } else {
                this.target.setPosition(locStartPosition.x + x, locStartPosition.y + y);
            }
        }
    },

    /**
     * Returns a reversed action.
     * @returns {BezierBy}
     */
    reverse: function () {
        var locConfig = this._config;
        var r = [
            pAdd(locConfig[1], pNeg(locConfig[2])),
            pAdd(locConfig[0], pNeg(locConfig[2])),
            pNeg(locConfig[2])];
        var action = new BezierBy(this._duration, r);
        this._cloneDecoration(action);
        this._reverseEaseList(action);
        return action;
    }
});

/**
 * An action that moves the target with a cubic Bezier curve by a certain distance.
 * Relative to its movement.
 * @function
 * @param t - time in seconds
 * @param c - Array of points
 * @returns {BezierBy}
 * @example
 * // example
 * var bezier = [p(0, windowSize.height / 2), p(300, -windowSize.height / 2), p(300, 100)];
 * var bezierForward = bezierBy(3, bezier);
 */
bezierBy = function (t: any, c: any) {
    return new BezierBy(t, c);
};
/**
 * Please use bezierBy instead.
 * An action that moves the target with a cubic Bezier curve by a certain distance.
 * Relative to its movement.
 * @static
 * @deprecated since v3.0 please use bezierBy instead.
 * @param t - time in seconds
 * @param c - Array of points
 * @returns {BezierBy}
 */
BezierBy.create = bezierBy;


/** An action that moves the target with a cubic Bezier curve to a destination point.
 * @class * @extends BezierBy
 * @param t - * @param c - array of points
 * @example
 * var bezier = [p(0, windowSize.height / 2), p(300, -windowSize.height / 2), p(300, 100)];
 * var bezierTo = new BezierTo(2, bezier);
 */
BezierTo = BezierBy.extend(/** @lends BezierTo# */{
    _toConfig: null,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param t - * @param c - array of points
     * var bezierTo = new BezierTo(2, bezier);
     */
    ctor: function (t: any, c: any) {
        BezierBy.prototype.ctor.call(this);
        this._toConfig = [];
        c && this.initWithDuration(t, c);
    },

    /**
     * Initializes the action.
     * @param t - time in seconds
     * @param c - Array of points
     * @returns {Boolean}
     */
    initWithDuration: function (t: any, c: any) {
        if (ActionInterval.prototype.initWithDuration.call(this, t)) {
            this._toConfig = c;
            return true;
        }
        return false;
    },

    /**
     * returns a new clone of the action
     * @returns {BezierTo}
     */
    clone: function () {
        var action = new BezierTo();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration, this._toConfig);
        return action;
    },

    /**
     * Start the action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        BezierBy.prototype.startWithTarget.call(this, target);
        var locStartPos = this._startPosition;
        var locToConfig = this._toConfig;
        var locConfig = this._config;

        locConfig[0] = pSub(locToConfig[0], locStartPos);
        locConfig[1] = pSub(locToConfig[1], locStartPos);
        locConfig[2] = pSub(locToConfig[2], locStartPos);
    }
});
/**
 * An action that moves the target with a cubic Bezier curve to a destination point.
 * @function
 * @param t - * @param c - array of points
 * @returns {BezierTo}
 * @example
 * // example
 * var bezier = [p(0, windowSize.height / 2), p(300, -windowSize.height / 2), p(300, 100)];
 * var bezierTo = bezierTo(2, bezier);
 */
bezierTo = function (t: any, c: any) {
    return new BezierTo(t, c);
};
/**
 * Please use bezierTo instead
 * @static
 * @deprecated since v3.0 please use bezierTo instead.
 * @param t - * @param c - array of points
 * @returns {BezierTo}
 */
BezierTo.create = bezierTo;


/** Scales a Node object to a zoom factor by modifying it's scale attribute.
 * @warning This action doesn't support "reverse"
 * @class * @extends ActionInterval
 * @param duration - * @param sx - scale parameter in X
 * @param {Number} [sy] scale parameter in Y, if Null equal to sx
 * @example
 * // It scales to 0.5 in both X and Y.
 * var actionTo = new ScaleTo(2, 0.5);
 *
 * // It scales to 0.5 in x and 2 in Y
 * var actionTo = new ScaleTo(2, 0.5, 2);
 */
ScaleTo = ActionInterval.extend(/** @lends ScaleTo# */{
    _scaleX: 1,
    _scaleY: 1,
    _startScaleX: 1,
    _startScaleY: 1,
    _endScaleX: 0,
    _endScaleY: 0,
    _deltaX: 0,
    _deltaY: 0,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param duration - * @param sx - scale parameter in X
     * @param {Number} [sy] scale parameter in Y, if Null equal to sx
     */
    ctor: function (duration: any, sx: any, sy: any) {
        ActionInterval.prototype.ctor.call(this);
        sx !== undefined && this.initWithDuration(duration, sx, sy);
    },

    /**
     * Initializes the action.
     * @param duration - * @param sx - * @param {Number} [sy=]
     * @returns {Boolean}
     */
    initWithDuration: function (duration: any, sx: any, sy: any) { //function overload here
        if (ActionInterval.prototype.initWithDuration.call(this, duration)) {
            this._endScaleX = sx;
            this._endScaleY = (sy != null) ? sy : sx;
            return true;
        }
        return false;
    },

    /**
     * returns a new clone of the action
     * @returns {ScaleTo}
     */
    clone: function () {
        var action = new ScaleTo();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration, this._endScaleX, this._endScaleY);
        return action;
    },

    /**
     * Start the action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        ActionInterval.prototype.startWithTarget.call(this, target);
        this._startScaleX = target.scaleX;
        this._startScaleY = target.scaleY;
        this._deltaX = this._endScaleX - this._startScaleX;
        this._deltaY = this._endScaleY - this._startScaleY;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - */
    update: function (dt: any) {
        dt = this._computeEaseTime(dt);
        if (this.target) {
            this.target.scaleX = this._startScaleX + this._deltaX * dt;
            this.target.scaleY = this._startScaleY + this._deltaY * dt;
        }
    }
});
/**
 * Scales a Node object to a zoom factor by modifying it's scale attribute.
 * @function
 * @param duration - * @param sx - scale parameter in X
 * @param {Number} [sy] scale parameter in Y, if Null equal to sx
 * @returns {ScaleTo}
 * @example
 * // example
 * // It scales to 0.5 in both X and Y.
 * var actionTo = scaleTo(2, 0.5);
 *
 * // It scales to 0.5 in x and 2 in Y
 * var actionTo = scaleTo(2, 0.5, 2);
 */
scaleTo = function (duration: any, sx: any, sy: any) { //function overload
    return new ScaleTo(duration, sx, sy);
};
/**
 * Please use scaleTo instead.
 * Scales a Node object to a zoom factor by modifying it's scale attribute.
 * @static
 * @deprecated since v3.0 please use scaleTo instead.
 * @param duration - * @param sx - scale parameter in X
 * @param {Number} [sy] scale parameter in Y, if Null equal to sx
 * @returns {ScaleTo}
 */
ScaleTo.create = scaleTo;


/** Scales a Node object a zoom factor by modifying it's scale attribute.
 * Relative to its changes.
 * @class * @extends ScaleTo
 */
ScaleBy = ScaleTo.extend(/** @lends ScaleBy# */{
    /**
     * Start the action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        ScaleTo.prototype.startWithTarget.call(this, target);
        this._deltaX = this._startScaleX * this._endScaleX - this._startScaleX;
        this._deltaY = this._startScaleY * this._endScaleY - this._startScaleY;
    },

    /**
     * Returns a reversed action.
     * @returns {ScaleBy}
     */
    reverse: function () {
        var action = new ScaleBy(this._duration, 1 / this._endScaleX, 1 / this._endScaleY);
        this._cloneDecoration(action);
        this._reverseEaseList(action);
        return action;
    },

    /**
     * returns a new clone of the action
     * @returns {ScaleBy}
     */
    clone: function () {
        var action = new ScaleBy();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration, this._endScaleX, this._endScaleY);
        return action;
    }
});
/**
 * Scales a Node object a zoom factor by modifying it's scale attribute.
 * Relative to its changes.
 * @function
 * @param duration - duration in seconds
 * @param sx - sx  scale parameter in X
 * @param {Number|Null} [sy=] sy scale parameter in Y, if Null equal to sx
 * @returns {ScaleBy}
 * @example
 * // example without sy, it scales by 2 both in X and Y
 * var actionBy = scaleBy(2, 2);
 *
 * //example with sy, it scales by 0.25 in X and 4.5 in Y
 * var actionBy2 = scaleBy(2, 0.25, 4.5);
 */
scaleBy = function (duration: any, sx: any, sy: any) {
    return new ScaleBy(duration, sx, sy);
};
/**
 * Please use scaleBy instead.
 * Scales a Node object a zoom factor by modifying it's scale attribute.
 * Relative to its changes.
 * @static
 * @deprecated since v3.0 please use scaleBy() instead.
 * @param duration - duration in seconds
 * @param sx - sx  scale parameter in X
 * @param {Number|Null} [sy=] sy scale parameter in Y, if Null equal to sx
 * @returns {ScaleBy}
 */
ScaleBy.create = scaleBy;

/** Blinks a Node object by modifying it's visible attribute
 * @class * @extends ActionInterval
 * @param duration - duration in seconds
 * @param blinks - blinks in times
 * @example
 * var action = new Blink(2, 10);
 */
Blink = ActionInterval.extend(/** @lends Blink# */{
    _times: 0,
    _originalState: false,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param duration - duration in seconds
     * @param blinks - blinks in times
     */
    ctor: function (duration: any, blinks: any) {
        ActionInterval.prototype.ctor.call(this);
        blinks !== undefined && this.initWithDuration(duration, blinks);
    },

    /**
     * Initializes the action.
     * @param duration - duration in seconds
     * @param blinks - blinks in times
     * @returns {Boolean}
     */
    initWithDuration: function (duration: any, blinks: any) {
        if (ActionInterval.prototype.initWithDuration.call(this, duration)) {
            this._times = blinks;
            return true;
        }
        return false;
    },

    /**
     * returns a new clone of the action
     * @returns {Blink}
     */
    clone: function () {
        var action = new Blink();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration, this._times);
        return action;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - time in seconds
     */
    update: function (dt: any) {
        dt = this._computeEaseTime(dt);
        if (this.target && !this.isDone()) {
            var slice = 1.0 / this._times;
            var m = dt % slice;
            this.target.visible = (m > (slice / 2));
        }
    },

    /**
     * Start the action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        ActionInterval.prototype.startWithTarget.call(this, target);
        this._originalState = target.visible;
    },

    /**
     * stop the action
     */
    stop: function () {
        this.target.visible = this._originalState;
        ActionInterval.prototype.stop.call(this);
    },

    /**
     * Returns a reversed action.
     * @returns {Blink}
     */
    reverse: function () {
        var action = new Blink(this._duration, this._times);
        this._cloneDecoration(action);
        this._reverseEaseList(action);
        return action;
    }
});
/**
 * Blinks a Node object by modifying it's visible attribute.
 * @function
 * @param duration - duration in seconds
 * @param blinks blinks in times
 * @returns {Blink}
 * @example
 * // example
 * var action = blink(2, 10);
 */
blink = function (duration: any, blinks: any) {
    return new Blink(duration, blinks);
};
/**
 * Please use blink instead.
 * Blinks a Node object by modifying it's visible attribute.
 * @static
 * @deprecated since v3.0 please use blink instead.
 * @param duration - duration in seconds
 * @param blinks blinks in times
 * @returns {Blink}
 */
Blink.create = blink;

/** Fades an object that implements the RGBAProtocol protocol. It modifies the opacity from the current value to a custom one.
 * @warning This action doesn't support "reverse"
 * @class * @extends ActionInterval
 * @param duration - * @param opacity - 0-255, 0 is transparent
 * @example
 * var action = new FadeTo(1.0, 0);
 */
FadeTo = ActionInterval.extend(/** @lends FadeTo# */{
    _toOpacity: 0,
    _fromOpacity: 0,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param duration - * @param opacity - 0-255, 0 is transparent
     */
    ctor: function (duration: any, opacity: any) {
        ActionInterval.prototype.ctor.call(this);
        opacity !== undefined && this.initWithDuration(duration, opacity);
    },

    /**
     * Initializes the action.
     * @param duration - duration in seconds
     * @param opacity - * @returns {Boolean}
     */
    initWithDuration: function (duration: any, opacity: any) {
        if (ActionInterval.prototype.initWithDuration.call(this, duration)) {
            this._toOpacity = opacity;
            return true;
        }
        return false;
    },

    /**
     * returns a new clone of the action
     * @returns {FadeTo}
     */
    clone: function () {
        var action = new FadeTo();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration, this._toOpacity);
        return action;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param time - time in seconds
     */
    update: function (time: any) {
        time = this._computeEaseTime(time);
        var fromOpacity = this._fromOpacity !== undefined ? this._fromOpacity : 255;
        this.target.opacity = fromOpacity + (this._toOpacity - fromOpacity) * time;
    },

    /**
     * Start this action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        ActionInterval.prototype.startWithTarget.call(this, target);
        this._fromOpacity = target.opacity;
    }
});

/**
 * Fades an object that implements the RGBAProtocol protocol. It modifies the opacity from the current value to a custom one.
 * @function
 * @param duration - * @param opacity - 0-255, 0 is transparent
 * @returns {FadeTo}
 * @example
 * // example
 * var action = fadeTo(1.0, 0);
 */
fadeTo = function (duration: any, opacity: any) {
    return new FadeTo(duration, opacity);
};
/**
 * Please use fadeTo instead.
 * Fades an object that implements the RGBAProtocol protocol. It modifies the opacity from the current value to a custom one.
 * @static
 * @deprecated since v3.0 please use fadeTo instead.
 * @param duration - * @param opacity - 0-255, 0 is transparent
 * @returns {FadeTo}
 */
FadeTo.create = fadeTo;

/** Fades In an object that implements the RGBAProtocol protocol. It modifies the opacity from 0 to 255.<br/>
 * The "reverse" of this action is FadeOut
 * @class * @extends FadeTo
 * @param duration - duration in seconds
 */
FadeIn = FadeTo.extend(/** @lends FadeIn# */{
    _reverseAction: null,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param duration - duration in seconds
     */
    ctor: function (duration: any) {
        FadeTo.prototype.ctor.call(this);
        if (duration == null)
            duration = 0;
        this.initWithDuration(duration, 255);
    },

    /**
     * Returns a reversed action.
     * @returns {FadeOut}
     */
    reverse: function () {
        var action = new FadeOut();
        action.initWithDuration(this._duration, 0);
        this._cloneDecoration(action);
        this._reverseEaseList(action);
        return action;
    },

    /**
     * returns a new clone of the action
     * @returns {FadeIn}
     */
    clone: function () {
        var action = new FadeIn();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration, this._toOpacity);
        return action;
    },

    /**
     * Start the action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        if (this._reverseAction)
            this._toOpacity = this._reverseAction._fromOpacity;
        FadeTo.prototype.startWithTarget.call(this, target);
    }
});

/**
 * Fades In an object that implements the RGBAProtocol protocol. It modifies the opacity from 0 to 255.
 * @function
 * @param duration - duration in seconds
 * @returns {FadeIn}
 * @example
 * //example
 * var action = fadeIn(1.0);
 */
fadeIn = function (duration: any) {
    return new FadeIn(duration);
};
/**
 * Please use fadeIn instead.
 * Fades In an object that implements the RGBAProtocol protocol. It modifies the opacity from 0 to 255.
 * @static
 * @deprecated since v3.0 please use fadeIn() instead.
 * @param duration - duration in seconds
 * @returns {FadeIn}
 */
FadeIn.create = fadeIn;


/** Fades Out an object that implements the RGBAProtocol protocol. It modifies the opacity from 255 to 0.
 * The "reverse" of this action is FadeIn
 * @class * @extends FadeTo
 * @param duration - duration in seconds
 */
FadeOut = FadeTo.extend(/** @lends FadeOut# */{

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param duration - duration in seconds
     */
    ctor: function (duration: any) {
        FadeTo.prototype.ctor.call(this);
        if (duration == null)
            duration = 0;
        this.initWithDuration(duration, 0);
    },

    /**
     * Returns a reversed action.
     * @returns {FadeIn}
     */
    reverse: function () {
        var action = new FadeIn();
        action._reverseAction = this;
        action.initWithDuration(this._duration, 255);
        this._cloneDecoration(action);
        this._reverseEaseList(action);
        return action;
    },

    /**
     * returns a new clone of the action
     * @returns {FadeOut}
     */
    clone: function () {
        var action = new FadeOut();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration, this._toOpacity);
        return action;
    }
});

/**
 * Fades Out an object that implements the RGBAProtocol protocol. It modifies the opacity from 255 to 0.
 * @function
 * @param d - duration in seconds
 * @returns {FadeOut}
 * @example
 * // example
 * var action = fadeOut(1.0);
 */
fadeOut = function (d: any) {
    return new FadeOut(d);
};
/**
 * Please use fadeOut instead.
 * Fades Out an object that implements the RGBAProtocol protocol. It modifies the opacity from 255 to 0.
 * @static
 * @deprecated since v3.0 please use fadeOut instead.
 * @param d - duration in seconds
 * @returns {FadeOut}
 */
FadeOut.create = fadeOut;

/** Tints a Node that implements the NodeRGB protocol from current tint to a custom one.
 * @warning This action doesn't support "reverse"
 * @class * @extends ActionInterval
 * @param duration - * @param red - 0-255
 * @param green - 0-255
 * @param blue - 0-255
 * @example
 * var action = new TintTo(2, 255, 0, 255);
 */
TintTo = ActionInterval.extend(/** @lends TintTo# */{
    _to: null,
    _from: null,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param duration - * @param red - 0-255
     * @param green - 0-255
     * @param blue - 0-255
     */
    ctor: function (duration: any, red: any, green: any, blue: any) {
        ActionInterval.prototype.ctor.call(this);
        this._to = color(0, 0, 0);
        this._from = color(0, 0, 0);

        blue !== undefined && this.initWithDuration(duration, red, green, blue);
    },

    /**
     * Initializes the action.
     * @param duration - * @param red - 0-255
     * @param green - 0-255
     * @param blue - 0-255
     * @returns {Boolean}
     */
    initWithDuration: function (duration: any, red: any, green: any, blue: any) {
        if (ActionInterval.prototype.initWithDuration.call(this, duration)) {
            this._to = color(red, green, blue);
            return true;
        }
        return false;
    },

    /**
     * returns a new clone of the action
     * @returns {TintTo}
     */
    clone: function () {
        var action = new TintTo();
        this._cloneDecoration(action);
        var locTo = this._to;
        action.initWithDuration(this._duration, locTo.r, locTo.g, locTo.b);
        return action;
    },

    /**
     * Start the action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        ActionInterval.prototype.startWithTarget.call(this, target);

        this._from = this.target.color;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - time in seconds
     */
    update: function (dt: any) {
        dt = this._computeEaseTime(dt);
        var locFrom = this._from, locTo = this._to;
        if (locFrom) {
            this.target.setColor(
                color(
                    locFrom.r + (locTo.r - locFrom.r) * dt,
                    locFrom.g + (locTo.g - locFrom.g) * dt,
                    locFrom.b + (locTo.b - locFrom.b) * dt)
            );
        }
    }
});

/**
 * Tints a Node that implements the NodeRGB protocol from current tint to a custom one.
 * @function
 * @param duration - * @param red - 0-255
 * @param green - 0-255
 * @param blue - 0-255
 * @returns {TintTo}
 * @example
 * // example
 * var action = tintTo(2, 255, 0, 255);
 */
tintTo = function (duration: any, red: any, green: any, blue: any) {
    return new TintTo(duration, red, green, blue);
};
/**
 * Please use tintTo instead.
 * Tints a Node that implements the NodeRGB protocol from current tint to a custom one.
 * @static
 * @deprecated since v3.0 please use tintTo instead.
 * @param duration - * @param red - 0-255
 * @param green - 0-255
 * @param blue - 0-255
 * @returns {TintTo}
 */
TintTo.create = tintTo;


/**  Tints a Node that implements the NodeRGB protocol from current tint to a custom one.
 * Relative to their own color change.
 * @class * @extends ActionInterval
 * @param duration - duration in seconds
 * @param deltaRed - * @param deltaGreen - * @param deltaBlue - * @example
 * var action = new TintBy(2, -127, -255, -127);
 */
TintBy = ActionInterval.extend(/** @lends TintBy# */{
    _deltaR: 0,
    _deltaG: 0,
    _deltaB: 0,

    _fromR: 0,
    _fromG: 0,
    _fromB: 0,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param duration - duration in seconds
     * @param deltaRed - * @param deltaGreen - * @param deltaBlue - */
    ctor: function (duration: any, deltaRed: any, deltaGreen: any, deltaBlue: any) {
        ActionInterval.prototype.ctor.call(this);
        deltaBlue !== undefined && this.initWithDuration(duration, deltaRed, deltaGreen, deltaBlue);
    },

    /**
     * Initializes the action.
     * @param duration - * @param deltaRed - 0-255
     * @param deltaGreen - 0-255
     * @param deltaBlue - 0-255
     * @returns {Boolean}
     */
    initWithDuration: function (duration: any, deltaRed: any, deltaGreen: any, deltaBlue: any) {
        if (ActionInterval.prototype.initWithDuration.call(this, duration)) {
            this._deltaR = deltaRed;
            this._deltaG = deltaGreen;
            this._deltaB = deltaBlue;
            return true;
        }
        return false;
    },

    /**
     * returns a new clone of the action
     * @returns {TintBy}
     */
    clone: function () {
        var action = new TintBy();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration, this._deltaR, this._deltaG, this._deltaB);
        return action;
    },

    /**
     * Start the action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        ActionInterval.prototype.startWithTarget.call(this, target);

        var color = target.color;
        this._fromR = color.r;
        this._fromG = color.g;
        this._fromB = color.b;

    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - time in seconds
     */
    update: function (dt: any) {
        dt = this._computeEaseTime(dt);

        this.target.color = color(this._fromR + this._deltaR * dt,
            this._fromG + this._deltaG * dt,
            this._fromB + this._deltaB * dt);

    },

    /**
     * Returns a reversed action.
     * @returns {TintBy}
     */
    reverse: function () {
        var action = new TintBy(this._duration, -this._deltaR, -this._deltaG, -this._deltaB);
        this._cloneDecoration(action);
        this._reverseEaseList(action);
        return action;
    }
});

/**
 * Tints a Node that implements the NodeRGB protocol from current tint to a custom one.
 * Relative to their own color change.
 * @function
 * @param duration - duration in seconds
 * @param deltaRed - * @param deltaGreen - * @param deltaBlue - * @returns {TintBy}
 * @example
 * // example
 * var action = tintBy(2, -127, -255, -127);
 */
tintBy = function (duration: any, deltaRed: any, deltaGreen: any, deltaBlue: any) {
    return new TintBy(duration, deltaRed, deltaGreen, deltaBlue);
};
/**
 * Please use tintBy instead.
 * Tints a Node that implements the NodeRGB protocol from current tint to a custom one.
 * Relative to their own color change.
 * @static
 * @deprecated since v3.0 please use tintBy instead.
 * @param duration - duration in seconds
 * @param deltaRed - * @param deltaGreen - * @param deltaBlue - * @returns {TintBy}
 */
TintBy.create = tintBy;

/** Delays the action a certain amount of seconds
 * @class * @extends ActionInterval
 */
DelayTime = ActionInterval.extend(/** @lends DelayTime# */{
    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * Will be overwrite.
     * @param dt - time in seconds
     */
    update: function (dt: any) {
    },

    /**
     * Returns a reversed action.
     * @returns {DelayTime}
     */
    reverse: function () {
        var action = new DelayTime(this._duration);
        this._cloneDecoration(action);
        this._reverseEaseList(action);
        return action;
    },

    /**
     * returns a new clone of the action
     * @returns {DelayTime}
     */
    clone: function () {
        var action = new DelayTime();
        this._cloneDecoration(action);
        action.initWithDuration(this._duration);
        return action;
    }
});

/**
 * Delays the action a certain amount of seconds
 * @function
 * @param d - duration in seconds
 * @returns {DelayTime}
 * @example
 * // example
 * var delay = delayTime(1);
 */
delayTime = function (d: any) {
    return new DelayTime(d);
};
/**
 * Please use delayTime instead.
 * Delays the action a certain amount of seconds
 * @static
 * @deprecated since v3.0 please use delayTime instead.
 * @param d - duration in seconds
 * @returns {DelayTime}
 */
DelayTime.create = delayTime;

/**
 * <p>
 * Executes an action in reverse order, from time=duration to time=0                                     <br/>
 * @warning Use this action carefully. This action is not sequenceable.                                 <br/>
 * Use it as the default "reversed" method of your own actions, but using it outside the "reversed"      <br/>
 * scope is not recommended.
 * </p>
 * @class * @extends ActionInterval
 * @param action - * @example
 *  var reverse = new ReverseTime(this);
 */
ReverseTime = ActionInterval.extend(/** @lends ReverseTime# */{
    _other: null,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param action - */
    ctor: function (action: any) {
        ActionInterval.prototype.ctor.call(this);
        this._other = null;

        action && this.initWithAction(action);
    },

    /**
     * @param action - * @returns {Boolean}
     */
    initWithAction: function (action: any) {
        if (!action)
            throw new Error("ReverseTime.initWithAction(): action must be non null");
        if (action === this._other)
            throw new Error("ReverseTime.initWithAction(): the action was already passed in.");

        if (ActionInterval.prototype.initWithDuration.call(this, action._duration)) {
            // Don't leak if action is reused
            this._other = action;
            return true;
        }
        return false;
    },

    /**
     * returns a new clone of the action
     * @returns {ReverseTime}
     */
    clone: function () {
        var action = new ReverseTime();
        this._cloneDecoration(action);
        action.initWithAction(this._other.clone());
        return action;
    },

    /**
     * Start the action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        ActionInterval.prototype.startWithTarget.call(this, target);
        this._other.startWithTarget(target);
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - time in seconds
     */
    update: function (dt: any) {
        dt = this._computeEaseTime(dt);
        if (this._other)
            this._other.update(1 - dt);
    },

    /**
     * Returns a reversed action.
     * @returns {ActionInterval}
     */
    reverse: function () {
        return this._other.clone();
    },

    /**
     * Stop the action
     */
    stop: function () {
        this._other.stop();
        Action.prototype.stop.call(this);
    }
});

/**
 * Executes an action in reverse order, from time=duration to time=0.
 * @function
 * @param action - * @returns {ReverseTime}
 * @example
 * // example
 *  var reverse = reverseTime(this);
 */
reverseTime = function (action: any) {
    return new ReverseTime(action);
};
/**
 * Please use reverseTime instead.
 * Executes an action in reverse order, from time=duration to time=0.
 * @static
 * @deprecated since v3.0 please use reverseTime instead.
 * @param action - * @returns {ReverseTime}
 */
ReverseTime.create = reverseTime;


/**  Animates a sprite given the name of an Animation
 * @class * @extends ActionInterval
 * @param animation - * @example
 * // create the animation with animation
 * var anim = new Animate(dance_grey);
 */
Animate = ActionInterval.extend(/** @lends Animate# */{
    _animation: null,
    _nextFrame: 0,
    _origFrame: null,
    _executedLoops: 0,
    _splitTimes: null,
    _currFrameIndex: 0,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
     * create the animate with animation.
     * @param animation - */
    ctor: function (animation: any) {
        ActionInterval.prototype.ctor.call(this);
        this._splitTimes = [];

        animation && this.initWithAnimation(animation);
    },

    /**
     * @returns {Animation}
     */
    getAnimation: function () {
        return this._animation;
    },

    /**
     * @param animation - */
    setAnimation: function (animation: any) {
        this._animation = animation;
    },

    /**
     * Gets the index of sprite frame currently displayed.
     * @returns {Number}
     */
    getCurrentFrameIndex: function () {
        return this._currFrameIndex;
    },

    /**
     * @param animation - * @returns {Boolean}
     */
    initWithAnimation: function (animation: any) {
        if (!animation)
            throw new Error("Animate.initWithAnimation(): animation must be non-NULL");
        var singleDuration = animation.getDuration();
        if (this.initWithDuration(singleDuration * animation.getLoops())) {
            this._nextFrame = 0;
            this.setAnimation(animation);

            this._origFrame = null;
            this._executedLoops = 0;
            var locTimes = this._splitTimes;
            locTimes.length = 0;

            var accumUnitsOfTime = 0;
            var newUnitOfTimeValue = singleDuration / animation.getTotalDelayUnits();

            var frames = animation.getFrames();
            arrayVerifyType(frames, AnimationFrame);

            for (var i = 0; i < frames.length; i++) {
                var frame = frames[i];
                var value = (accumUnitsOfTime * newUnitOfTimeValue) / singleDuration;
                accumUnitsOfTime += frame.getDelayUnits();
                locTimes.push(value);
            }
            return true;
        }
        return false;
    },

    /**
     * returns a new clone of the action
     * @returns {Animate}
     */
    clone: function () {
        var action = new Animate();
        this._cloneDecoration(action);
        action.initWithAnimation(this._animation.clone());
        return action;
    },

    /**
     * Start the action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        ActionInterval.prototype.startWithTarget.call(this, target);
        if (this._animation.getRestoreOriginalFrame())
            this._origFrame = target.getSpriteFrame();
        this._nextFrame = 0;
        this._executedLoops = 0;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - */
    update: function (dt: any) {
        dt = this._computeEaseTime(dt);
        // if t==1, ignore. Animation should finish with t==1
        if (dt < 1.0) {
            dt *= this._animation.getLoops();

            // new loop?  If so, reset frame counter
            var loopNumber = 0 | dt;
            if (loopNumber > this._executedLoops) {
                this._nextFrame = 0;
                this._executedLoops++;
            }

            // new t for animations
            dt = dt % 1.0;
        }

        var frames = this._animation.getFrames();
        var numberOfFrames = frames.length, locSplitTimes = this._splitTimes;
        for (var i = this._nextFrame; i < numberOfFrames; i++) {
            if (locSplitTimes[i] <= dt) {
                _currFrameIndex = i;
                this.target.setSpriteFrame(frames[_currFrameIndex].getSpriteFrame());
                this._nextFrame = i + 1;
            } else {
                // Issue 1438. Could be more than one frame per tick, due to low frame rate or frame delta < 1/FPS
                break;
            }
        }
    },

    /**
     * Returns a reversed action.
     * @returns {Animate}
     */
    reverse: function () {
        var locAnimation = this._animation;
        var oldArray = locAnimation.getFrames();
        var newArray: any = [];
        arrayVerifyType(oldArray, AnimationFrame);
        if (oldArray.length > 0) {
            for (var i = oldArray.length - 1; i >= 0; i--) {
                var element = oldArray[i];
                if (!element)
                    break;
                newArray.push(element.clone());
            }
        }
        var newAnim = new Animation(newArray, locAnimation.getDelayPerUnit(), locAnimation.getLoops());
        newAnim.setRestoreOriginalFrame(locAnimation.getRestoreOriginalFrame());
        var action = new Animate(newAnim);
        this._cloneDecoration(action);
        this._reverseEaseList(action);

        return action;
    },

    /**
     * stop the action
     */
    stop: function () {
        if (this._animation.getRestoreOriginalFrame() && this.target)
            this.target.setSpriteFrame(this._origFrame);
        Action.prototype.stop.call(this);
    }
});

/**
 * create the animate with animation
 * @function
 * @param animation - * @returns {Animate}
 * @example
 * // example
 * // create the animation with animation
 * var anim = animate(dance_grey);
 */
animate = function (animation: any) {
    return new Animate(animation);
};
/**
 * Please use animate instead
 * create the animate with animation
 * @static
 * @deprecated since v3.0 please use animate instead.
 * @param animation - * @returns {Animate}
 */
Animate.create = animate;

/**
 * <p>
 *     Overrides the target of an action so that it always runs on the target<br/>
 *     specified at action creation rather than the one specified by runAction.
 * </p>
 * @class * @extends ActionInterval
 * @param target - * @param action - */
TargetedAction = ActionInterval.extend(/** @lends TargetedAction# */{
    _action: null,
    _forcedTarget: null,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
     * Create an action with the specified action and forced target.
     * @param target - * @param action - */
    ctor: function (target: any, action: any) {
        ActionInterval.prototype.ctor.call(this);
        action && this.initWithTarget(target, action);
    },

    /**
     * Init an action with the specified action and forced target
     * @param target - * @param action - * @returns {Boolean}
     */
    initWithTarget: function (target: any, action: any) {
        if (this.initWithDuration(action._duration)) {
            this._forcedTarget = target;
            this._action = action;
            return true;
        }
        return false;
    },

    /**
     * returns a new clone of the action
     * @returns {TargetedAction}
     */
    clone: function () {
        var action = new TargetedAction();
        this._cloneDecoration(action);
        action.initWithTarget(this._forcedTarget, this._action.clone());
        return action;
    },

    /**
     * Start the action with target.
     * @param target - */
    startWithTarget: function (target: any) {
        ActionInterval.prototype.startWithTarget.call(this, target);
        this._action.startWithTarget(this._forcedTarget);
    },

    /**
     * stop the action
     */
    stop: function () {
        this._action.stop();
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - */
    update: function (dt: any) {
        dt = this._computeEaseTime(dt);
        this._action.update(dt);
    },

    /**
     * return the target that the action will be forced to run with
     * @returns {Node}
     */
    getForcedTarget: function () {
        return this._forcedTarget;
    },

    /**
     * set the target that the action will be forced to run with
     * @param forcedTarget - */
    setForcedTarget: function (forcedTarget: any) {
        if (this._forcedTarget !== forcedTarget)
            this._forcedTarget = forcedTarget;
    }
});

/**
 * Create an action with the specified action and forced target
 * @function
 * @param target - * @param action - * @returns {TargetedAction}
 */
targetedAction = function (target: any, action: any) {
    return new TargetedAction(target, action);
};
/**
 * Please use targetedAction instead
 * Create an action with the specified action and forced target
 * @static
 * @deprecated since v3.0 please use targetedAction instead.
 * @param target - * @param action - * @returns {TargetedAction}
 */
TargetedAction.create = targetedAction;
