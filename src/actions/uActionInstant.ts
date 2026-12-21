export let ActionInstant: any
export let Show: any
export let show: any
export let Hide: any
export let hide: any
export let ToggleVisibility: any
export let toggleVisibility: any
export let RemoveSelf: any
export let removeSelf: any
export let FlipX: any
export let flipX: any
export let FlipY: any
export let flipY: any
export let Place: any
export let place: any
export let CallFunc: any
export let callFunc: any
import { FiniteTimeAction } from './uAction.js'
/**
 * Instant actions are immediate actions. They don't have a duration like.
 * the CCIntervalAction actions.
 * @class * @extends FiniteTimeAction
 */
ActionInstant = FiniteTimeAction.extend(/** @lends ActionInstant# */{
    /**
     * return true if the action has finished.
     * @returns {Boolean}
     */
    isDone:function () {
        return true;
    },

    /**
     * called every frame with it's delta time. <br />
     * DON'T override unless you know what you are doing.
     * @param dt - */
    step:function (dt: any) {
        this.update(1);
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        //nothing
    },

    /**
     * returns a reversed action. <br />
     * For example: <br />
     * - The action will be x coordinates of 0 move to 100. <br />
     * - The reversed action will be x of 100 move to 0.
     * - Will be rewritten
     * @returns {Action}
     */
    reverse:function(){
        return this.clone();
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {FiniteTimeAction}
     */
    clone:function(){
        return new ActionInstant();
    }
});

/**
 * Show the node.
 * @class * @extends ActionInstant
 */
Show = ActionInstant.extend(/** @lends Show# */{

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        this.target.visible = true;
    },

    /**
     * returns a reversed action. <br />
     * For example: <br />
     * - The action will be x coordinates of 0 move to 100. <br />
     * - The reversed action will be x of 100 move to 0.
     * - Will be rewritten
     * @returns {Hide}
     */
    reverse:function () {
        return new Hide();
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {FiniteTimeAction}
     */
    clone:function(){
        return new Show();
    }
});

/**
 * Show the Node.
 * @function
 * @returns {Show}
 * @example
 * // example
 * var showAction = show();
 */
show = function () {
    return new Show();
};

/**
 * Show the Node. Please use show instead.
 * @static
 * @deprecated since v3.0 <br /> Please use show instead.
 * @returns {Show}
 */
Show.create = show;

/**
 * Hide the node.
 * @class * @extends ActionInstant
 */
Hide = ActionInstant.extend(/** @lends Hide# */{

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        this.target.visible = false;
    },

    /**
     * returns a reversed action. <br />
     * For example: <br />
     * - The action will be x coordinates of 0 move to 100. <br />
     * - The reversed action will be x of 100 move to 0.
     * - Will be rewritten
     * @returns {Show}
     */
    reverse:function () {
        return new Show();
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {Hide}
     */
    clone:function(){
        return new Hide();
    }
});

/**
 * Hide the node.
 * @function
 * @returns {Hide}
 * @example
 * // example
 * var hideAction = hide();
 */
hide = function () {
    return new Hide();
};

/**
 * Hide the node. Please use hide instead.
 * @static
 * @deprecated since v3.0 <br /> Please use hide instead.
 * @returns {Hide}
 * @example
 * // example
 * var hideAction = hide();
 */
Hide.create = hide;

/**
 * Toggles the visibility of a node.
 * @class * @extends ActionInstant
 */
ToggleVisibility = ActionInstant.extend(/** @lends ToggleVisibility# */{

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        this.target.visible = !this.target.visible;
    },

    /**
     * returns a reversed action.
     * @returns {ToggleVisibility}
     */
    reverse:function () {
        return new ToggleVisibility();
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {ToggleVisibility}
     */
    clone:function(){
        return new ToggleVisibility();
    }
});

/**
 * Toggles the visibility of a node.
 * @function
 * @returns {ToggleVisibility}
 * @example
 * // example
 * var toggleVisibilityAction = toggleVisibility();
 */
toggleVisibility = function () {
    return new ToggleVisibility();
};

/**
 * Toggles the visibility of a node. Please use toggleVisibility instead.
 * @static
 * @deprecated since v3.0 <br /> Please use toggleVisibility instead.
 * @returns {ToggleVisibility}
 */
ToggleVisibility.create = toggleVisibility;

/**
 * Delete self in the next frame.
 * @class * @extends ActionInstant
 * @param {Boolean} [isNeedCleanUp=true]
 *
 * @example
 * // example
 * var removeSelfAction = new RemoveSelf(false);
 */
RemoveSelf = ActionInstant.extend({
     _isNeedCleanUp: true,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * Create a RemoveSelf object with a flag indicate whether the target should be cleaned up while removing.
	 * @param {Boolean} [isNeedCleanUp=true]
	 */
    ctor:function(isNeedCleanUp: any){
        FiniteTimeAction.prototype.ctor.call(this);

	    isNeedCleanUp !== undefined && this.init(isNeedCleanUp);
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function(dt: any){
        this.target.removeFromParent(this._isNeedCleanUp);
    },

    /**
     * Initialization of the node, please do not call this function by yourself, you should pass the parameters to constructor to initialize it .
     * @param isNeedCleanUp
     * @returns {boolean}
     */
    init:function(isNeedCleanUp: any){
        this._isNeedCleanUp = isNeedCleanUp;
        return true;
    },

    /**
     * returns a reversed action.
     */
    reverse:function(){
        return new RemoveSelf(this._isNeedCleanUp);
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {RemoveSelf}
     */
    clone:function(){
        return new RemoveSelf(this._isNeedCleanUp);
    }
});

/**
 * Create a RemoveSelf object with a flag indicate whether the target should be cleaned up while removing.
 *
 * @function
 * @param {Boolean} [isNeedCleanUp=true]
 * @returns {RemoveSelf}
 *
 * @example
 * // example
 * var removeSelfAction = removeSelf();
 */
removeSelf = function(isNeedCleanUp: any){
    return new RemoveSelf(isNeedCleanUp);
};

/**
 * Please use removeSelf instead.
 * Create a RemoveSelf object with a flag indicate whether the target should be cleaned up while removing.
 *
 * @static
 * @deprecated since v3.0 <br /> Please use removeSelf instead.
 * @param {Boolean} [isNeedCleanUp=true]
 * @returns {RemoveSelf}
 */
RemoveSelf.create = removeSelf;

/**
 * Flips the sprite horizontally.
 * @class * @extends ActionInstant
 * @param flip - Indicate whether the target should be flipped or not
 *
 * @example
 * var flipXAction = new FlipX(true);
 */
FlipX = ActionInstant.extend(/** @lends FlipX# */{
    _flippedX:false,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * Create a FlipX action to flip or unflip the target.
	 * @param flip - Indicate whether the target should be flipped or not
	 */
    ctor:function(flip: any){
        FiniteTimeAction.prototype.ctor.call(this);
        this._flippedX = false;
		flip !== undefined && this.initWithFlipX(flip);
    },

    /**
     * initializes the action with a set flipX.
     * @param flip - * @returns {Boolean}
     */
    initWithFlipX:function (flip: any) {
        this._flippedX = flip;
        return true;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        this.target.flippedX = this._flippedX;
    },

    /**
     * returns a reversed action.
     * @returns {FlipX}
     */
    reverse:function () {
        return new FlipX(!this._flippedX);
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {FiniteTimeAction}
     */
    clone:function(){
        var action = new FlipX();
        action.initWithFlipX(this._flippedX);
        return action;
    }
});

/**
 * Create a FlipX action to flip or unflip the target.
 *
 * @function
 * @param flip - Indicate whether the target should be flipped or not
 * @returns {FlipX}
 * @example
 * var flipXAction = flipX(true);
 */
flipX = function (flip: any) {
    return new FlipX(flip);
};

/**
 * Plese use flipX instead.
 * Create a FlipX action to flip or unflip the target
 *
 * @static
 * @deprecated since v3.0 <br /> Plese use flipX instead.
 * @param flip - Indicate whether the target should be flipped or not
 * @returns {FlipX}
 */
FlipX.create = flipX;

/**
 * Flips the sprite vertically
 * @class * @extends ActionInstant
 * @param flip - * @example
 * var flipYAction = new FlipY(true);
 */
FlipY = ActionInstant.extend(/** @lends FlipY# */{
    _flippedY:false,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * Create a FlipY action to flip or unflip the target.
	 *
	 * @param flip - */
    ctor: function(flip: any){
        FiniteTimeAction.prototype.ctor.call(this);
        this._flippedY = false;

		flip !== undefined && this.initWithFlipY(flip);
    },

    /**
     * initializes the action with a set flipY.
     * @param flip - * @returns {Boolean}
     */
    initWithFlipY:function (flip: any) {
        this._flippedY = flip;
        return true;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        this.target.flippedY = this._flippedY;
    },

    /**
     * returns a reversed action.
     * @returns {FlipY}
     */
    reverse:function () {
        return new FlipY(!this._flippedY);
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {FlipY}
     */
    clone:function(){
        var action = new FlipY();
        action.initWithFlipY(this._flippedY);
        return action;
    }
});

/**
 * Create a FlipY action to flip or unflip the target.
 *
 * @function
 * @param flip - * @returns {FlipY}
 * @example
 * var flipYAction = flipY(true);
 */
flipY = function (flip: any) {
    return new FlipY(flip);
};

/**
 * Please use flipY instead
 * Create a FlipY action to flip or unflip the target
 *
 * @static
 * @deprecated since v3.0 <br /> Please use flipY instead.
 * @param flip - * @returns {FlipY}
 */
FlipY.create = flipY;

/**
 * Places the node in a certain position
 * @class * @extends ActionInstant
 * @param pos - * @param {Number} [y]
 * @example
 * var placeAction = new Place(p(200, 200));
 * var placeAction = new Place(200, 200);
 */
Place = ActionInstant.extend(/** @lends Place# */{
    _x: 0,
	_y: 0,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * Creates a Place action with a position.
	 * @param pos - * @param {Number} [y]
	 */
    ctor:function(pos: any, y: any){
        FiniteTimeAction.prototype.ctor.call(this);
        this._x = 0;
	    this._y = 0;

		if (pos !== undefined) {
			if (pos.x !== undefined) {
				y = pos.y;
				pos = pos.x;
			}
			this.initWithPosition(pos, y);
		}
    },

    /**
     * Initializes a Place action with a position
     * @param x - * @param y - * @returns {Boolean}
     */
    initWithPosition: function (x: any, y: any) {
        this._x = x;
        this._y = y;
        return true;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        this.target.setPosition(this._x, this._y);
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {Place}
     */
    clone:function(){
        var action = new Place();
        action.initWithPosition(this._x, this._y);
        return action;
    }
});

/**
 * Creates a Place action with a position.
 * @function
 * @param pos - * @param {Number} [y]
 * @returns {Place}
 * @example
 * // example
 * var placeAction = place(p(200, 200));
 * var placeAction = place(200, 200);
 */
place = function (pos: any, y: any) {
    return new Place(pos, y);
};

/**
 * Please use place instead.
 * Creates a Place action with a position.
 * @static
 * @deprecated since v3.0 <br /> Please use place instead.
 * @param pos - * @param {Number} [y]
 * @returns {Place}
 */
Place.create = place;


/**
 * Calls a 'callback'.
 * @class * @extends ActionInstant
 * @param selector - * @param {object|null} [selectorTarget]
 * @param {*|null} [data] data for function, it accepts all data types.
 * @example
 * // example
 * // CallFunc without data
 * var finish = new CallFunc(this.removeSprite, this);
 *
 * // CallFunc with data
 * var finish = new CallFunc(this.removeFromParentAndCleanup, this,  true);
 */
CallFunc = ActionInstant.extend(/** @lends CallFunc# */{
    _selectorTarget:null,
    _function:null,
    _data:null,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * Creates a CallFunc action with the callback.
	 * @param selector - * @param {object|null} [selectorTarget]
	 * @param {*|null} [data] data for function, it accepts all data types.
	 */
    ctor:function(selector: any, selectorTarget: any, data: any){
        FiniteTimeAction.prototype.ctor.call(this);

        this.initWithFunction(selector, selectorTarget, data);
    },

    /**
     * Initializes the action with a function or function and its target
     * @param selector - * @param selectorTarget - * @param {*|Null} [data] data for function, it accepts all data types.
     * @returns {Boolean}
     */
    initWithFunction:function (selector: any, selectorTarget: any, data: any) {
        if (selector) {
            this._function = selector;
        }
        if (selectorTarget) {
            this._selectorTarget = selectorTarget;
        }
        if (data !== undefined) {
            this._data = data;
        }
        return true;
    },

    /**
     * execute the function.
     */
    execute:function () {
        if (this._function) {
            this._function.call(this._selectorTarget, this.target, this._data);
        }
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        this.execute();
    },

    /**
     * Get selectorTarget.
     * @returns {object}
     */
    getTargetCallback:function () {
        return this._selectorTarget;
    },

    /**
     * Set selectorTarget.
     * @param sel - */
    setTargetCallback:function (sel: any) {
        if (sel !== this._selectorTarget) {
            if (this._selectorTarget)
                this._selectorTarget = null;
            this._selectorTarget = sel;
        }
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {CallFunc}
     */
    clone:function(){
        var action = new CallFunc();
        action.initWithFunction(this._function, this._selectorTarget, this._data);
        return action;
    }
});

/**
 * Creates the action with the callback
 * @function
 * @param selector - * @param {object|null} [selectorTarget]
 * @param {*|null} [data] data for function, it accepts all data types.
 * @returns {CallFunc}
 * @example
 * // example
 * // CallFunc without data
 * var finish = callFunc(this.removeSprite, this);
 *
 * // CallFunc with data
 * var finish = callFunc(this.removeFromParentAndCleanup, this._grossini,  true);
 */
callFunc = function (selector: any, selectorTarget: any, data: any) {
    return new CallFunc(selector, selectorTarget, data);
};

/**
 * Please use callFunc instead.
 * Creates the action with the callback.
 * @static
 * @deprecated since v3.0 <br /> Please use callFunc instead.
 * @param selector - * @param {object|null} [selectorTarget]
 * @param {*|null} [data] data for function, it accepts all data types.
 * @returns {CallFunc}
 */
CallFunc.create = callFunc;
