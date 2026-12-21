export let ACTION_TAG_INVALID: any
export let Action: any
export let FiniteTimeAction: any
export let Speed: any
export let speed: any
export let Follow: any
export let follow: any
export let action: any
import { Class } from '../core/platform/uClass.js'
import { log } from '../components/uDebugger.js'
import { Rect } from '../core/cocoa/uGeometry.js'
import { _rectEqualToZero } from '../core/cocoa/uGeometry.js'
import { director } from '../components/uBoot.js'
import { p } from '../core/cocoa/uGeometry.js'
import { pMult } from '../core/support/uPointExtension.js'
import { clampf } from '../core/support/uPointExtension.js'
/** Default Action tag
 * @constant
 * @type {Number}
 * @default
 */
ACTION_TAG_INVALID = -1;

/**
 * Base class for Action objects.
 * @class *
 * @extends Class
 *
 * @property target - - The target will be set with the 'startWithTarget' method. When the 'stop' method is called, target will be set to nil.
 * @property originalTarget - - The original target of the action.
 * @property tag - - The tag of the action, can be used to find the action.
 */
Action = Class.extend(/** @lends Action# */{
    //***********variables*************
    originalTarget: null,
    target: null,
    tag: ACTION_TAG_INVALID,

    //**************Public Functions***********

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     */
    ctor: function () {
        this.originalTarget = null;
        this.target = null;
        this.tag = ACTION_TAG_INVALID;
    },

    /**
     * to copy object with deep copy.
     *
     * @deprecated since v3.0 please use .clone
     *
     * @returns {Action}
     */
    copy: function () {
        log("copy is deprecated. Please use clone instead.");
        return this.clone();
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {Action}
     */
    clone: function () {
        var action = new Action();
        action.originalTarget = null;
        action.target = null;
        action.tag = this.tag;
        return action;
    },

    /**
     * return true if the action has finished.
     *
     * @returns {Boolean}
     */
    isDone: function () {
        return true;
    },

    /**
     * called before the action start. It will also set the target.
     *
     * @param target - */
    startWithTarget: function (target: any) {
        this.originalTarget = target;
        this.target = target;
    },

    /**
     * called after the action has finished. It will set the 'target' to nil. <br />
     * IMPORTANT: You should never call "action stop" manually. Instead, use: "target.stopAction(action);"
     */
    stop: function () {
        this.target = null;
    },

    /**
     * called every frame with it's delta time. <br />
     * DON'T override unless you know what you are doing.
     *
     * @param dt - */
    step: function (dt: any) {
        log("[Action step]. override me");
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update: function (dt: any) {
        log("[Action update]. override me");
    },

    /**
     * get the target.
     *
     * @returns {Node}
     */
    getTarget: function () {
        return this.target;
    },

    /**
     * The action will modify the target properties.
     *
     * @param target - */
    setTarget: function (target: any) {
        this.target = target;
    },

    /**
     * get the original target.
     *
     * @returns {Node}
     */
    getOriginalTarget: function () {
        return this.originalTarget;
    },

    /**
     * Set the original target, since target can be nil. <br/>
     * Is the target that were used to run the action.  <br/>
     * Unless you are doing something complex, like ActionManager, you should NOT call this method. <br/>
     * The target is 'assigned', it is not 'retained'. <br/>
     * @param originalTarget - */
    setOriginalTarget: function (originalTarget: any) {
        this.originalTarget = originalTarget;
    },

    /**
     * get tag number.
     * @returns {Number}
     */
    getTag: function () {
        return this.tag;
    },

    /**
     * set tag number.
     * @param tag - */
    setTag: function (tag: any) {
        this.tag = tag;
    },

    /**
     * Currently JavaScript Bindings (JSB), in some cases, needs to use retain and release. This is a bug in JSB, <br/>
     * and the ugly workaround is to use retain/release. So, these 2 methods were added to be compatible with JSB. <br/>
     * This is a hack, and should be removed once JSB fixes the retain/release bug.
     */
    retain: function () {
    },

    /**
     * Currently JavaScript Bindings (JSB), in some cases, needs to use retain and release. This is a bug in JSB, <br/>
     * and the ugly workaround is to use retain/release. So, these 2 methods were added to be compatible with JSB. <br/>
     * This is a hack, and should be removed once JSB fixes the retain/release bug.
     */
    release: function () {
    }
});

/**
 * Allocates and initializes the action.
 *
 * @function action
 * @static
 * @returns {Action}
 *
 * @example
 * // return {Action}
 * var action = action();
 */
action = function () {
    return new Action();
};

/**
 * Please use action instead. <br/>
 * Allocates and initializes the action.
 *
 * @deprecated since v3.0 please use action() instead.
 * @static
 * @returns {Action}
 */
Action.create = action;


/**
 * Base class actions that do have a finite time duration. <br/>
 * Possible actions: <br/>
 * - An action with a duration of 0 seconds. <br/>
 * - An action with a duration of 35.5 seconds.
 *
 * Infinite time actions are valid
 * @class * @extends Action
 */
FiniteTimeAction = Action.extend(/** @lends FiniteTimeAction# */{
    // duration in seconds
    _duration: 0,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     */
    ctor: function () {
        Action.prototype.ctor.call(this);
        this._duration = 0;
    },

    /**
     * get duration of the action. (seconds)
     *
     * @returns {Number}
     */
    getDuration: function () {
        return this._duration * (this._timesForRepeat || 1);
    },

    /**
     * set duration of the action. (seconds)
     *
     * @param duration - */
    setDuration: function (duration: any) {
        this._duration = duration;
    },

    /**
     * Returns a reversed action. <br />
     * For example: <br />
     * - The action will be x coordinates of 0 move to 100. <br />
     * - The reversed action will be x of 100 move to 0.
     * - Will be rewritten
     *
     * @returns {?Action}
     */
    reverse: function () {
        log("ucoco: FiniteTimeAction#reverse: Implement me");
        return null;
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {FiniteTimeAction}
     */
    clone: function () {
        return new FiniteTimeAction();
    }
});

/**
 * Changes the speed of an action, making it take longer (speed > 1)
 * or less (speed < 1) time. <br/>
 * Useful to simulate 'slow motion' or 'fast forward' effect.
 *
 * @warning This action can't be Sequenceable because it is not an IntervalAction
 * @class * @extends Action
 * @param action - * @param speed - */
Speed = Action.extend(/** @lends Speed# */{
    _speed: 0.0,
    _innerAction: null,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param action - * @param speed - */
    ctor: function (action: any, speed: any) {
        Action.prototype.ctor.call(this);
        this._speed = 0;
        this._innerAction = null;

        action && this.initWithAction(action, speed);
    },

    /**
     * Gets the current running speed. <br />
     * Will get a percentage number, compared to the original speed.
     *
     * @returns {Number}
     */
    getSpeed: function () {
        return this._speed;
    },

    /**
     * alter the speed of the inner function in runtime.
     *
     * @param speed - */
    setSpeed: function (speed: any) {
        this._speed = speed;
    },

    /**
     * initializes the action.
     *
     * @param action - * @param speed - * @returns {Boolean}
     */
    initWithAction: function (action: any, speed: any) {
        if (!action)
            throw new Error("Speed.initWithAction(): action must be non nil");

        this._innerAction = action;
        this._speed = speed;
        return true;
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {Speed}
     */
    clone: function () {
        var action = new Speed();
        action.initWithAction(this._innerAction.clone(), this._speed);
        return action;
    },

    /**
     * called before the action start. It will also set the target.
     *
     * @param target - */
    startWithTarget: function (target: any) {
        Action.prototype.startWithTarget.call(this, target);
        this._innerAction.startWithTarget(target);
    },

    /**
     *  Stop the action.
     */
    stop: function () {
        this._innerAction.stop();
        Action.prototype.stop.call(this);
    },

    /**
     * called every frame with it's delta time. <br />
     * DON'T override unless you know what you are doing.
     *
     * @param dt - */
    step: function (dt: any) {
        this._innerAction.step(dt * this._speed);
    },

    /**
     * return true if the action has finished.
     *
     * @returns {Boolean}
     */
    isDone: function () {
        return this._innerAction.isDone();
    },

    /**
     * returns a reversed action. <br />
     * For example: <br />
     * - The action will be x coordinates of 0 move to 100. <br />
     * - The reversed action will be x of 100 move to 0.
     * - Will be rewritten
     *
     * @returns {Speed}
     */
    reverse: function () {
        return new Speed(this._innerAction.reverse(), this._speed);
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
     *
     * @returns {ActionInterval}
     */
    getInnerAction: function () {
        return this._innerAction;
    }
});

/**
 * creates the speed action.
 *
 * @function speed
 * @param action - * @param speed - * @returns {Speed}
 */
speed = function (action: any, speed: any) {
    return new Speed(action, speed);
};

/**
 * Please use speed instead.
 * creates the action.
 *
 * @param action - * @param speed - * @returns {Speed}
 * @static
 * @deprecated since v3.0 please use speed() instead.
 */
Speed.create = speed;

/**
 * Follow is an action that "follows" a node.
 *
 * @example
 * //example
 * //Instead of using Camera as a "follower", use this action instead.
 * layer.runAction(follow(hero));
 *
 * @property leftBoundary - - world leftBoundary.
 * @property rightBoundary - - world rightBoundary.
 * @property topBoundary - - world topBoundary.
 * @property bottomBoundary - - world bottomBoundary.
 *
 * @param followedNode - * @param rect - * @example
 * // creates the action with a set boundary
 * var sprite = new Sprite("spriteFileName");
 * var followAction = new Follow(sprite, rect(0, 0, s.width * 2 - 100, s.height));
 * this.runAction(followAction);
 *
 * // creates the action with no boundary set
 * var sprite = new Sprite("spriteFileName");
 * var followAction = new Follow(sprite);
 * this.runAction(followAction);
 *
 * @class * @extends Action
 */
Follow = Action.extend(/** @lends Follow# */{
    // node to follow
    _followedNode: null,
    // whether camera should be limited to certain area
    _boundarySet: false,
    // if screen size is bigger than the boundary - update not needed
    _boundaryFullyCovered: false,
    // fast access to the screen dimensions
    _halfScreenSize: null,
    _fullScreenSize: null,
    _worldRect: null,

    leftBoundary: 0.0,
    rightBoundary: 0.0,
    topBoundary: 0.0,
    bottomBoundary: 0.0,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
     * creates the action with a set boundary. <br/>
     * creates the action with no boundary set.
     * @param followedNode - * @param rect - */
    ctor: function (followedNode: any, rect: any) {
        Action.prototype.ctor.call(this);
        this._followedNode = null;
        this._boundarySet = false;

        this._boundaryFullyCovered = false;
        this._halfScreenSize = null;
        this._fullScreenSize = null;

        this.leftBoundary = 0.0;
        this.rightBoundary = 0.0;
        this.topBoundary = 0.0;
        this.bottomBoundary = 0.0;
        this._worldRect = rect(0, 0, 0, 0);

        if (followedNode)
            rect ? this.initWithTarget(followedNode, rect)
                : this.initWithTarget(followedNode);
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {Follow}
     */
    clone: function () {
        var action = new Follow();
        var locRect = this._worldRect;
        var rect = new Rect(locRect.x, locRect.y, locRect.width, locRect.height);
        action.initWithTarget(this._followedNode, rect);
        return action;
    },

    /**
     * Get whether camera should be limited to certain area.
     *
     * @returns {Boolean}
     */
    isBoundarySet: function () {
        return this._boundarySet;
    },

    /**
     * alter behavior - turn on/off boundary.
     *
     * @param value - */
    setBoudarySet: function (value: any) {
        this._boundarySet = value;
    },

    /**
     * initializes the action with a set boundary.
     *
     * @param followedNode - * @param {Rect} [rect=]
     * @returns {Boolean}
     */
    initWithTarget: function (followedNode: any, rect: any) {
        if (!followedNode)
            throw new Error("Follow.initWithAction(): followedNode must be non nil");

        var _this = this;
        rect = rect || rect(0, 0, 0, 0);
        _this._followedNode = followedNode;
        _this._worldRect = rect;

        _this._boundarySet = !_rectEqualToZero(rect);

        _this._boundaryFullyCovered = false;

        var winSize = director.getWinSize();
        _this._fullScreenSize = p(winSize.width, winSize.height);
        _this._halfScreenSize = pMult(_this._fullScreenSize, 0.5);

        if (_this._boundarySet) {
            _this.leftBoundary = -((rect.x + rect.width) - _this._fullScreenSize.x);
            _this.rightBoundary = -rect.x;
            _this.topBoundary = -rect.y;
            _this.bottomBoundary = -((rect.y + rect.height) - _this._fullScreenSize.y);

            if (_this.rightBoundary < _this.leftBoundary) {
                // screen width is larger than world's boundary width
                //set both in the middle of the world
                _this.rightBoundary = _this.leftBoundary = (_this.leftBoundary + _this.rightBoundary) / 2;
            }
            if (_this.topBoundary < _this.bottomBoundary) {
                // screen width is larger than world's boundary width
                //set both in the middle of the world
                _this.topBoundary = _this.bottomBoundary = (_this.topBoundary + _this.bottomBoundary) / 2;
            }

            if ((_this.topBoundary === _this.bottomBoundary) && (_this.leftBoundary === _this.rightBoundary))
                _this._boundaryFullyCovered = true;
        }
        return true;
    },

    /**
     * called every frame with it's delta time. <br />
     * DON'T override unless you know what you are doing.
     *
     * @param dt - */
    step: function (dt: any) {
        var tempPosX = this._followedNode.x;
        var tempPosY = this._followedNode.y;
        tempPosX = this._halfScreenSize.x - tempPosX;
        tempPosY = this._halfScreenSize.y - tempPosY;

        //TODO Temporary treatment - The dirtyFlag symbol error
        this.target._renderCmd._dirtyFlag = 0;

        if (this._boundarySet) {
            // whole map fits inside a single screen, no need to modify the position - unless map boundaries are increased
            if (this._boundaryFullyCovered)
                return;

            this.target.setPosition(clampf(tempPosX, this.leftBoundary, this.rightBoundary), clampf(tempPosY, this.bottomBoundary, this.topBoundary));
        } else {
            this.target.setPosition(tempPosX, tempPosY);
        }
    },

    /**
     * Return true if the action has finished.
     *
     * @returns {Boolean}
     */
    isDone: function () {
        return ( !this._followedNode.running );
    },

    /**
     * Stop the action.
     */
    stop: function () {
        this.target = null;
        Action.prototype.stop.call(this);
    }
});

/**
 * creates the action with a set boundary. <br/>
 * creates the action with no boundary set.
 *
 * @function
 * @param followedNode - * @param rect - * @returns {Follow|Null} returns the Follow object on success
 * @example
 * // example
 * // creates the action with a set boundary
 * var sprite = new Sprite("spriteFileName");
 * var followAction = follow(sprite, rect(0, 0, s.width * 2 - 100, s.height));
 * this.runAction(followAction);
 *
 * // creates the action with no boundary set
 * var sprite = new Sprite("spriteFileName");
 * var followAction = follow(sprite);
 * this.runAction(followAction);
 */
follow = function (followedNode: any, rect: any) {
    return new Follow(followedNode, rect);
};

/**
 * Please use follow instead.
 * creates the action with a set boundary. <br/>
 * creates the action with no boundary set.
 * @param followedNode - * @param rect - * @returns {Follow|Null} returns the Follow object on success
 * @static
 * @deprecated since v3.0 please follow() instead.
 */
Follow.create = follow;
