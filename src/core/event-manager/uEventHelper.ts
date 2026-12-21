export let EventHelper: any
import { setGamePreparer } from '../../RuntimeState.js'
// The event helper
EventHelper = function () {
};

EventHelper.prototype = {
    constructor: EventHelper,

    apply: function (object: any) {
        object.addEventListener = EventHelper.prototype.addEventListener;
        object.hasEventListener = EventHelper.prototype.hasEventListener;
        object.removeEventListener = EventHelper.prototype.removeEventListener;
        object.dispatchEvent = EventHelper.prototype.dispatchEvent;
    },

    addEventListener: function (type: any, listener: any, target: any) {
        //check 'type' status, if the status is ready, dispatch event next frame
        if (type === "load" && this._textureLoaded) {            //only load event checked.
            setTimeout(function () {
                listener.call(target);
            }, 0);
            return;
        }

        if (this._listeners === undefined)
            this._listeners = {};

        var listeners = this._listeners;
        if (listeners[type] === undefined)
            listeners[type] = [];

        if (!this.hasEventListener(type, listener, target))
            listeners[type].push({callback: listener, eventTarget: target});
    },

    hasEventListener: function (type: any, listener: any, target: any) {
        if (this._listeners === undefined)
            return false;

        var listeners = this._listeners;
        if (listeners[type] !== undefined) {
            for (var i = 0, len = listeners.length; i < len; i++) {
                var selListener = listeners[i];
                if (selListener.callback === listener && selListener.eventTarget === target)
                    return true;
            }
        }
        return false;
    },

    removeEventListener: function (type: any, listener: any, target: any) {
        if (this._listeners === undefined)
            return;

        var listeners = this._listeners;
        var listenerArray = listeners[type];

        if (listenerArray !== undefined) {
            for (var i = 0; i < listenerArray.length;) {
                var selListener = listenerArray[i];
                if (selListener.eventTarget === target && selListener.callback === listener)
                    listenerArray.splice(i, 1);
                else
                    i++
            }
        }
    },

    removeEventTarget: function (type: any, listener: any, target: any) {
        if (this._listeners === undefined)
            return;

        var listeners = this._listeners;
        var listenerArray = listeners[type];

        if (listenerArray !== undefined) {
            for (var i = 0; i < listenerArray.length;) {
                var selListener = listenerArray[i];
                if (selListener.eventTarget === target)
                    listenerArray.splice(i, 1);
                else
                    i++
            }
        }
    },

    dispatchEvent: function (event: any, clearAfterDispatch: any) {
        if (this._listeners === undefined)
            return;

        if (clearAfterDispatch == null)
            clearAfterDispatch = true;
        var listeners = this._listeners;
        var listenerArray = listeners[event];

        if (listenerArray !== undefined) {
            var array: any = [];
            var length = listenerArray.length;

            for (var i = 0; i < length; i++) {
                array[i] = listenerArray[i];
            }

            for (i = 0; i < length; i++) {
                array[i].callback.call(array[i].eventTarget, this);
            }

            if (clearAfterDispatch)
                listenerArray.length = 0;
        }
    }
};

setGamePreparer(function (game: any) {
    EventHelper.prototype.apply(game);
});
