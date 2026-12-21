export let EventAcceleration: any
export let EventKeyboard: any
export let _EventListenerAcceleration: any
export let _EventListenerKeyboard: any
import { Event } from './uEvent.js'
import { EventListener } from './uEventListener.js'
import { assert } from '../../RuntimeState.js'
import { _LogInfos } from '../../components/uDebugger.js'
import { log } from '../../components/uDebugger.js'
/**
 * The acceleration event
 * @class * @extends Event
 */
EventAcceleration = Event.extend(/** @lends EventAcceleration# */{
    _acc: null,
    ctor: function (acc: any) {
        Event.prototype.ctor.call(this, Event.ACCELERATION);
        this._acc = acc;
    }
});

/**
 * The keyboard event
 * @class * @extends Event
 */
EventKeyboard = Event.extend(/** @lends EventKeyboard# */{
    _keyCode: 0,
    _isPressed: false,
    ctor: function (keyCode: any, isPressed: any) {
        Event.prototype.ctor.call(this, Event.KEYBOARD);
        this._keyCode = keyCode;
        this._isPressed = isPressed;
    }
});


//Acceleration
_EventListenerAcceleration = EventListener.extend({
    _onAccelerationEvent: null,

    ctor: function (callback: any) {
        this._onAccelerationEvent = callback;
        var selfPointer = this;
        var listener = function (event: any) {
            selfPointer._onAccelerationEvent(event._acc, event);
        };
        EventListener.prototype.ctor.call(this, EventListener.ACCELERATION, _EventListenerAcceleration.LISTENER_ID, listener);
    },

    checkAvailable: function () {

        assert(this._onAccelerationEvent, _LogInfos._EventListenerAcceleration_checkAvailable);

        return true;
    },

    clone: function () {
        return new _EventListenerAcceleration(this._onAccelerationEvent);
    }
});

_EventListenerAcceleration.LISTENER_ID = "__cc_acceleration";

_EventListenerAcceleration.create = function (callback: any) {
    return new _EventListenerAcceleration(callback);
};


//Keyboard
_EventListenerKeyboard = EventListener.extend({
    onKeyPressed: null,
    onKeyReleased: null,

    ctor: function () {
        var selfPointer = this;
        var listener = function (event: any) {
            if (event._isPressed) {
                if (selfPointer.onKeyPressed)
                    selfPointer.onKeyPressed(event._keyCode, event);
            } else {
                if (selfPointer.onKeyReleased)
                    selfPointer.onKeyReleased(event._keyCode, event);
            }
        };
        EventListener.prototype.ctor.call(this, EventListener.KEYBOARD, _EventListenerKeyboard.LISTENER_ID, listener);
    },

    clone: function () {
        var eventListener = new _EventListenerKeyboard();
        eventListener.onKeyPressed = this.onKeyPressed;
        eventListener.onKeyReleased = this.onKeyReleased;
        return eventListener;
    },

    checkAvailable: function () {
        if (this.onKeyPressed === null && this.onKeyReleased === null) {
            log(_LogInfos._EventListenerKeyboard_checkAvailable);
            return false;
        }
        return true;
    }
});

_EventListenerKeyboard.LISTENER_ID = "__cc_keyboard";

_EventListenerKeyboard.create = function () {
    return new _EventListenerKeyboard();
};