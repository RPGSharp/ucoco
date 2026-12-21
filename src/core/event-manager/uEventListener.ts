export let EventListener: any
export let _EventListenerCustom: any
export let _EventListenerMouse: any
export let _EventListenerTouchOneByOne: any
export let _EventListenerTouchAllAtOnce: any
export let _EventListenerFocus: any
import { Class } from '../platform/uClass.js'
import { EventMouse } from './uEvent.js'
import { log } from '../../components/uDebugger.js'
import { _LogInfos } from '../../components/uDebugger.js'
import { assert } from '../../RuntimeState.js'
import { _EventListenerKeyboard } from './uEventExtension.js'
import { _EventListenerAcceleration } from './uEventExtension.js'
/**
 * <p>
 *     The base class of event listener.                                                                        <br/>
 *     If you need custom listener which with different callback, you need to inherit this class.               <br/>
 *     For instance, you could refer to EventListenerAcceleration, EventListenerKeyboard,                       <br/>
 *      EventListenerTouchOneByOne, EventListenerCustom.
 * </p>
 * @class * @extends Class
 */
EventListener = Class.extend(/** @lends EventListener# */{
    _onEvent: null,                          // Event callback function
    _type: 0,                                 // Event listener type
    _listenerID: null,                       // Event listener ID
    _registered: false,                     // Whether the listener has been added to dispatcher.

    _fixedPriority: 0,                      // The higher the number, the higher the priority, 0 is for scene graph base priority.
    _node: null,                           // scene graph based priority
    _paused: true,                        // Whether the listener is paused
    _isEnabled: true,                      // Whether the listener is enabled

    /**
     * Initializes event with type and callback function
     * @param type - * @param listenerID - * @param callback - */
    ctor: function (type: any, listenerID: any, callback: any) {
        this._onEvent = callback;
        this._type = type || 0;
        this._listenerID = listenerID || "";
    },

    /**
     * <p>
     *     Sets paused state for the listener
     *     The paused state is only used for scene graph priority listeners.
     *     `EventDispatcher::resumeAllEventListenersForTarget(node)` will set the paused state to `true`,
     *     while `EventDispatcher::pauseAllEventListenersForTarget(node)` will set it to `false`.
     *     @note 1) Fixed priority listeners will never get paused. If a fixed priority doesn't want to receive events,
     *              call `setEnabled(false)` instead.
     *            2) In `Node`'s onEnter and onExit, the `paused state` of the listeners which associated with that node will be automatically updated.
     * </p>
     * @param paused - * @private
     */
    _setPaused: function (paused: any) {
        this._paused = paused;
    },

    /**
     * Checks whether the listener is paused
     * @returns {boolean}
     * @private
     */
    _isPaused: function () {
        return this._paused;
    },

    /**
     * Marks the listener was registered by EventDispatcher
     * @param registered - * @private
     */
    _setRegistered: function (registered: any) {
        this._registered = registered;
    },

    /**
     * Checks whether the listener was registered by EventDispatcher
     * @returns {boolean}
     * @private
     */
    _isRegistered: function () {
        return this._registered;
    },

    /**
     * Gets the type of this listener
     * @note It's different from `EventType`, e.g. TouchEvent has two kinds of event listeners - EventListenerOneByOne, EventListenerAllAtOnce
     * @returns {number}
     * @private
     */
    _getType: function () {
        return this._type;
    },

    /**
     *  Gets the listener ID of this listener
     *  When event is being dispatched, listener ID is used as key for searching listeners according to event type.
     * @returns {string}
     * @private
     */
    _getListenerID: function () {
        return this._listenerID;
    },

    /**
     * Sets the fixed priority for this listener
     *  @note This method is only used for `fixed priority listeners`, it needs to access a non-zero value. 0 is reserved for scene graph priority listeners
     * @param fixedPriority - * @private
     */
    _setFixedPriority: function (fixedPriority: any) {
        this._fixedPriority = fixedPriority;
    },

    /**
     * Gets the fixed priority of this listener
     * @returns {number} 0 if it's a scene graph priority listener, non-zero for fixed priority listener
     * @private
     */
    _getFixedPriority: function () {
        return this._fixedPriority;
    },

    /**
     * Sets scene graph priority for this listener
     * @param node - * @private
     */
    _setSceneGraphPriority: function (node: any) {
        this._node = node;
    },

    /**
     * Gets scene graph priority of this listener
     * @returns {Node} if it's a fixed priority listener, non-null for scene graph priority listener
     * @private
     */
    _getSceneGraphPriority: function () {
        return this._node;
    },

    /**
     * Checks whether the listener is available.
     * @returns {boolean}
     */
    checkAvailable: function () {
        return this._onEvent !== null;
    },

    /**
     * Clones the listener, its subclasses have to override this method.
     * @returns {EventListener}
     */
    clone: function () {
        return null;
    },

    /**
     *  Enables or disables the listener
     *  @note Only listeners with `enabled` state will be able to receive events.
     *          When an listener was initialized, it's enabled by default.
     *          An event listener can receive events when it is enabled and is not paused.
     *          paused state is always false when it is a fixed priority listener.
     * @param enabled - */
    setEnabled: function(enabled: any){
        this._isEnabled = enabled;
    },

    /**
     * Checks whether the listener is enabled
     * @returns {boolean}
     */
    isEnabled: function(){
        return this._isEnabled;
    },

    /**
     * <p>Currently JavaScript Bindings (JSB), in some cases, needs to use retain and release. This is a bug in JSB,
     * and the ugly workaround is to use retain/release. So, these 2 methods were added to be compatible with JSB.
     * This is a hack, and should be removed once JSB fixes the retain/release bug<br/>
     * You will need to retain an object if you created a listener and haven't added it any target node during the same frame.<br/>
     * when you want to use it later, a "Invalid Native Object" error will be raised.<br/>
     * The retain function can increase a reference count for the native object to avoid it being released,<br/>
     * you need to manually invoke release function when you think this object is no longer needed, otherwise, there will be memory learks.<br/>
     * retain and release function call should be paired in developer's game code.</p>
     * @function
     * @see EventListener#release
     */
    retain:function () {
    },
    /**
     * <p>Currently JavaScript Bindings (JSB), in some cases, needs to use retain and release. This is a bug in JSB,
     * and the ugly workaround is to use retain/release. So, these 2 methods were added to be compatible with JSB.
     * This is a hack, and should be removed once JSB fixes the retain/release bug<br/>
     * You will need to retain an object if you created a listener and haven't added it any target node during the same frame.<br/>
     * when you want to use it later, a "Invalid Native Object" error will be raised.<br/>
     * The retain function can increase a reference count for the native object to avoid it being released,<br/>
     * you need to manually invoke release function when you think this object is no longer needed, otherwise, there will be memory learks.<br/>
     * retain and release function call should be paired in developer's game code.</p>
     * @function
     * @see EventListener#retain
     */
    release:function () {
    }
});

// event listener type
/**
 * The type code of unknown event listener.
 * @constant
 * @type {number}
 */
EventListener.UNKNOWN = 0;
/**
 * The type code of one by one touch event listener.
 * @constant
 * @type {number}
 */
EventListener.TOUCH_ONE_BY_ONE = 1;
/**
 * The type code of all at once touch event listener.
 * @constant
 * @type {number}
 */
EventListener.TOUCH_ALL_AT_ONCE = 2;
/**
 * The type code of keyboard event listener.
 * @constant
 * @type {number}
 */
EventListener.KEYBOARD = 3;
/**
 * The type code of mouse event listener.
 * @constant
 * @type {number}
 */
EventListener.MOUSE = 4;
/**
 * The type code of acceleration event listener.
 * @constant
 * @type {number}
 */
EventListener.ACCELERATION = 6;
/**
 * The type code of Focus change event listener.
 * @constant
 * @type {number}
 */
EventListener.FOCUS = 7;
/**
 * The type code of custom event listener.
 * @constant
 * @type {number}
 */
EventListener.CUSTOM = 8;

_EventListenerCustom = EventListener.extend({
    _onCustomEvent: null,
    ctor: function (listenerId: any, callback: any, target: any) {
        this._onCustomEvent = callback;
        this._target = target;

        EventListener.prototype.ctor.call(this, EventListener.CUSTOM, listenerId, this._callback);
    },

    _callback: function (event: any) {
        if (this._onCustomEvent !== null)
            this._onCustomEvent.call(this._target, event);
    },

    checkAvailable: function () {
        return (EventListener.prototype.checkAvailable.call(this) && this._onCustomEvent !== null);
    },

    clone: function () {
        return new _EventListenerCustom(this._listenerID, this._onCustomEvent);
    }
});

_EventListenerCustom.create = function (eventName: any, callback: any) {
    return new _EventListenerCustom(eventName, callback);
};

_EventListenerMouse = EventListener.extend({
    onMouseDown: null,
    onMouseUp: null,
    onMouseMove: null,
    onMouseScroll: null,

    ctor: function () {
        EventListener.prototype.ctor.call(this, EventListener.MOUSE, _EventListenerMouse.LISTENER_ID, this._callback);
    },

    _callback: function (event: any) {
        var eventType = EventMouse;
        switch (event._eventType) {
            case eventType.DOWN:
                if (this.onMouseDown)
                    this.onMouseDown(event);
                break;
            case eventType.UP:
                if (this.onMouseUp)
                    this.onMouseUp(event);
                break;
            case eventType.MOVE:
                if (this.onMouseMove)
                    this.onMouseMove(event);
                break;
            case eventType.SCROLL:
                if (this.onMouseScroll)
                    this.onMouseScroll(event);
                break;
            default:
                break;
        }
    },

    clone: function () {
        var eventListener = new _EventListenerMouse();
        eventListener.onMouseDown = this.onMouseDown;
        eventListener.onMouseUp = this.onMouseUp;
        eventListener.onMouseMove = this.onMouseMove;
        eventListener.onMouseScroll = this.onMouseScroll;
        return eventListener;
    },

    checkAvailable: function () {
        return true;
    }
});

_EventListenerMouse.LISTENER_ID = "__cc_mouse";

_EventListenerMouse.create = function () {
    return new _EventListenerMouse();
};

_EventListenerTouchOneByOne = EventListener.extend({
    _claimedTouches: null,
    swallowTouches: false,
    onTouchBegan: null,
    onTouchMoved: null,
    onTouchEnded: null,
    onTouchCancelled: null,

    ctor: function () {
        EventListener.prototype.ctor.call(this, EventListener.TOUCH_ONE_BY_ONE, _EventListenerTouchOneByOne.LISTENER_ID, null);
        this._claimedTouches = [];
    },

    setSwallowTouches: function (needSwallow: any) {
        this.swallowTouches = needSwallow;
    },

    isSwallowTouches: function(){
        return this.swallowTouches;
    },

    clone: function () {
        var eventListener = new _EventListenerTouchOneByOne();
        eventListener.onTouchBegan = this.onTouchBegan;
        eventListener.onTouchMoved = this.onTouchMoved;
        eventListener.onTouchEnded = this.onTouchEnded;
        eventListener.onTouchCancelled = this.onTouchCancelled;
        eventListener.swallowTouches = this.swallowTouches;
        return eventListener;
    },

    checkAvailable: function () {
        if(!this.onTouchBegan){
            log(_LogInfos._EventListenerTouchOneByOne_checkAvailable);
            return false;
        }
        return true;
    }
});

_EventListenerTouchOneByOne.LISTENER_ID = "__cc_touch_one_by_one";

_EventListenerTouchOneByOne.create = function () {
    return new _EventListenerTouchOneByOne();
};

_EventListenerTouchAllAtOnce = EventListener.extend({
    onTouchesBegan: null,
    onTouchesMoved: null,
    onTouchesEnded: null,
    onTouchesCancelled: null,

    ctor: function(){
       EventListener.prototype.ctor.call(this, EventListener.TOUCH_ALL_AT_ONCE, _EventListenerTouchAllAtOnce.LISTENER_ID, null);
    },

    clone: function(){
        var eventListener = new _EventListenerTouchAllAtOnce();
        eventListener.onTouchesBegan = this.onTouchesBegan;
        eventListener.onTouchesMoved = this.onTouchesMoved;
        eventListener.onTouchesEnded = this.onTouchesEnded;
        eventListener.onTouchesCancelled = this.onTouchesCancelled;
        return eventListener;
    },

    checkAvailable: function(){
        if (this.onTouchesBegan === null && this.onTouchesMoved === null
            && this.onTouchesEnded === null && this.onTouchesCancelled === null) {
            log(_LogInfos._EventListenerTouchAllAtOnce_checkAvailable);
            return false;
        }
        return true;
    }
});

_EventListenerTouchAllAtOnce.LISTENER_ID = "__cc_touch_all_at_once";

_EventListenerTouchAllAtOnce.create = function(){
     return new _EventListenerTouchAllAtOnce();
};

/**
 * Create a EventListener object by json object
 * @function
 * @static
 * @param argObj - a json object
 * @returns {EventListener}
 * todo: It should be the direct use new
 * @example
 * EventListener.create({
 *       event: EventListener.TOUCH_ONE_BY_ONE,
 *       swallowTouches: true,
 *       onTouchBegan: function (touch, event) {
 *           //do something
 *           return true;
 *       }
 *    });
 */
EventListener.create = function(argObj: any){

    assert(argObj&&argObj.event, _LogInfos.EventListener_create);

    var listenerType = argObj.event;
    delete argObj.event;

    var listener: any = null;
    if(listenerType === EventListener.TOUCH_ONE_BY_ONE)
        listener = new _EventListenerTouchOneByOne();
    else if(listenerType === EventListener.TOUCH_ALL_AT_ONCE)
        listener = new _EventListenerTouchAllAtOnce();
    else if(listenerType === EventListener.MOUSE)
        listener = new _EventListenerMouse();
    else if(listenerType === EventListener.CUSTOM){
        listener = new _EventListenerCustom(argObj.eventName, argObj.callback);
        delete argObj.eventName;
        delete argObj.callback;
    } else if(listenerType === EventListener.KEYBOARD)
        listener = new _EventListenerKeyboard();
    else if(listenerType === EventListener.ACCELERATION){
        listener = new _EventListenerAcceleration(argObj.callback);
        delete argObj.callback;
    } else if(listenerType === EventListener.FOCUS)
        listener = new _EventListenerFocus();

    for(var key in argObj) {
        listener[key] = argObj[key];
    }

    return listener;
};

_EventListenerFocus = EventListener.extend({
    clone: function(){
        var listener = new _EventListenerFocus();
        listener.onFocusChanged = this.onFocusChanged;
        return listener;
    },
    checkAvailable: function(){
        if(!this.onFocusChanged){
            log("Invalid EventListenerFocus!");
            return false;
        }
        return true;
    },
    onFocusChanged: null,
    ctor: function(){
        EventListener.prototype.ctor.call(this, EventListener.FOCUS, _EventListenerFocus.LISTENER_ID, this._callback);
    },
    _callback: function (event: any) {
        if (this.onFocusChanged) {
            this.onFocusChanged(event._widgetLoseFocus, event._widgetGetFocus);
        }
    }
});

_EventListenerFocus.LISTENER_ID = "__cc_focus_event";