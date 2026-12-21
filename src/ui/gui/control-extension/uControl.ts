export let CONTROL_EVENT_TOTAL_NUMBER: any
export let CONTROL_EVENT_TOUCH_DOWN: any
export let CONTROL_EVENT_TOUCH_DRAG_INSIDE: any
export let CONTROL_EVENT_TOUCH_DRAG_OUTSIDE: any
export let CONTROL_EVENT_TOUCH_DRAG_ENTER: any
export let CONTROL_EVENT_TOUCH_DRAG_EXIT: any
export let CONTROL_EVENT_TOUCH_UP_INSIDE: any
export let CONTROL_EVENT_TOUCH_UP_OUTSIDE: any
export let CONTROL_EVENT_TOUCH_CANCEL: any
export let CONTROL_EVENT_VALUECHANGED: any
export let CONTROL_STATE_NORMAL: any
export let CONTROL_STATE_HIGHLIGHTED: any
export let CONTROL_STATE_DISABLED: any
export let CONTROL_STATE_SELECTED: any
export let CONTROL_STATE_INITIAL: any
export let Control: any
import { Layer } from '../../../core/layers/uLayer.js'
import { color } from '../../../core/platform/uTypes.js'
import { EventListener } from '../../../core/event-manager/uEventListener.js'
import { eventManager } from '../../../core/event-manager/uEventManager.js'
import { Node } from '../../../core/base-nodes/uNode.js'
import { rectContainsPoint } from '../../../core/cocoa/uGeometry.js'
import { Invocation } from './uInvocation.js'
import { arrayRemoveObject } from '../../../core/platform/uMacro.js'
import { defineGetterSetter } from '../../../core/platform/uClass.js'
/** Number of kinds of control event. */
CONTROL_EVENT_TOTAL_NUMBER = 9;

/** Kinds of possible events for the control objects. */
CONTROL_EVENT_TOUCH_DOWN = 1 << 0;    // A touch-down event in the control.
CONTROL_EVENT_TOUCH_DRAG_INSIDE = 1 << 1;    // An event where a finger is dragged inside the bounds of the control.
CONTROL_EVENT_TOUCH_DRAG_OUTSIDE = 1 << 2;    // An event where a finger is dragged just outside the bounds of the control.
CONTROL_EVENT_TOUCH_DRAG_ENTER = 1 << 3;    // An event where a finger is dragged into the bounds of the control.
CONTROL_EVENT_TOUCH_DRAG_EXIT = 1 << 4;    // An event where a finger is dragged from within a control to outside its bounds.
CONTROL_EVENT_TOUCH_UP_INSIDE = 1 << 5;    // A touch-up event in the control where the finger is inside the bounds of the control.
CONTROL_EVENT_TOUCH_UP_OUTSIDE = 1 << 6;    // A touch-up event in the control where the finger is outside the bounds of the control.
CONTROL_EVENT_TOUCH_CANCEL = 1 << 7;    // A system event canceling the current touches for the control.
CONTROL_EVENT_VALUECHANGED = 1 << 8;    // A touch dragging or otherwise manipulating a control; causing it to emit a series of different values.

/** The possible state for a control.  */
CONTROL_STATE_NORMAL = 1 << 0; // The normal; or default state of a control that is; enabled but neither selected nor highlighted.
CONTROL_STATE_HIGHLIGHTED = 1 << 1; // Highlighted state of a control. A control enters this state when a touch down; drag inside or drag enter is performed. You can retrieve and set this value through the highlighted property.
CONTROL_STATE_DISABLED = 1 << 2; // Disabled state of a control. This state indicates that the control is currently disabled. You can retrieve and set this value through the enabled property.
CONTROL_STATE_SELECTED = 1 << 3;  // Selected state of a control. This state indicates that the control is currently selected. You can retrieve and set this value through the selected property.
CONTROL_STATE_INITIAL = 1 << 3;

/**
 * CCControl is inspired by the UIControl API class from the UIKit library of
 * CocoaTouch. It provides a base class for control CCSprites such as CCButton
 * or CCSlider that convey user intent to the application.
 * The goal of CCControl is to define an interface and base implementation for
 * preparing action messages and initially dispatching them to their targets when
 * certain events occur.
 * To use the CCControl you have to subclass it.
 * @class * @extends Layer
 *
 * @property state - - <@readonly> The current control state: CONTROL_STATE_NORMAL | CONTROL_STATE_HIGHLIGHTED | CONTROL_STATE_DISABLED | CONTROL_STATE_SELECTED | CONTROL_STATE_INITIAL
 * @property enabled - - Indicate whether the control node is enbaled
 * @property selected - - Indicate whether the control node is selected
 * @property highlighted - - Indicate whether the control node is highlighted
 */
Control = Layer.extend(/** @lends Control# */{
    _isOpacityModifyRGB: false,
    _hasVisibleParents: false,
    _touchListener: null,
    _className: "Control",

    isOpacityModifyRGB: function () {
        return this._isOpacityModifyRGB;
    },
    setOpacityModifyRGB: function (opacityModifyRGB: any) {
        this._isOpacityModifyRGB = opacityModifyRGB;

        var children = this.getChildren();
        for (var i = 0, len = children.length; i < len; i++) {
            var selNode = children[i];
            if (selNode)
                selNode.setOpacityModifyRGB(opacityModifyRGB);
        }
    },

    /** The current control state constant. */
    _state: CONTROL_STATE_NORMAL,
    getState: function () {
        return this._state;
    },

    _enabled: false,
    _selected: false,
    _highlighted: false,

    _dispatchTable: null,

    /**
     * Tells whether the control is enabled
     * @param enabled - */
    setEnabled: function (enabled: any) {
        this._enabled = enabled;
        this._state = enabled ? CONTROL_STATE_NORMAL : CONTROL_STATE_DISABLED;

        this.needsLayout();
    },
    isEnabled: function () {
        return this._enabled;
    },

    /**
     * A Boolean value that determines the control selected state.
     * @param selected - */
    setSelected: function (selected: any) {
        this._selected = selected;
        this.needsLayout();
    },
    isSelected: function () {
        return this._selected;
    },

    /**
     *  A Boolean value that determines whether the control is highlighted.
     * @param highlighted - */
    setHighlighted: function (highlighted: any) {
        this._highlighted = highlighted;
        this.needsLayout();
    },
    isHighlighted: function () {
        return this._highlighted;
    },

    hasVisibleParents: function () {
        var parent = this.getParent();
        for (var c = parent; c != null; c = c.getParent()) {
            if (!c.isVisible())
                return false;
        }
        return true;
    },

    ctor: function () {
        Layer.prototype.ctor.call(this);
        this._dispatchTable = {};
        this._color = color.WHITE;
    },

    init: function () {
        // Initialise instance variables
        this._state = CONTROL_STATE_NORMAL;
        this._enabled = true;
        this._selected = false;
        this._highlighted = false;

        var listener = EventListener.create({
            event: EventListener.TOUCH_ONE_BY_ONE,
            swallowTouches: true
        });
        if (this.onTouchBegan)
            listener.onTouchBegan = this.onTouchBegan.bind(this);
        if (this.onTouchMoved)
            listener.onTouchMoved = this.onTouchMoved.bind(this);
        if (this.onTouchEnded)
            listener.onTouchEnded = this.onTouchEnded.bind(this);
        if (this.onTouchCancelled)
            listener.onTouchCancelled = this.onTouchCancelled.bind(this);
        this._touchListener = listener;
        return true;
    },

    onEnter: function () {
        var locListener = this._touchListener;
        if (!locListener._isRegistered())
            eventManager.addListener(locListener, this);
        Node.prototype.onEnter.call(this);
    },

    /**
     * Sends action messages for the given control events.
     * which action messages are sent. See "CCControlEvent" for bitmask constants.
     * @param controlEvents - A bitmask whose set flags specify the control events for
     */
    sendActionsForControlEvents: function (controlEvents: any) {
        // For each control events
        for (var i = 0, len = CONTROL_EVENT_TOTAL_NUMBER; i < len; i++) {
            // If the given controlEvents bitmask contains the curent event
            if ((controlEvents & (1 << i))) {
                // Call invocations
                // <CCInvocation*>
                var invocationList = this._dispatchListforControlEvent(1 << i);
                for (var j = 0, inLen = invocationList.length; j < inLen; j++) {
                    invocationList[j].invoke(this);
                }
            }
        }
    },

    /**
     * <p>
     * Adds a target and action for a particular event (or events) to an internal                         <br/>
     * dispatch table.                                                                                    <br/>
     * The action message may optionally include the sender and the event as                              <br/>
     * parameters, in that order.                                                                         <br/>
     * When you call this method, target is not retained.
     * </p>
     * @param target - The target object that is, the object to which the action message is sent. It cannot be nil. The target is not retained.
     * @param action - A selector identifying an action message. It cannot be NULL.
     * @param controlEvents - A bitmask specifying the control events for which the action message is sent. See "CCControlEvent" for bitmask constants.
     */
    addTargetWithActionForControlEvents: function (target: any, action: any, controlEvents: any) {
        // For each control events
        for (var i = 0, len = CONTROL_EVENT_TOTAL_NUMBER; i < len; i++) {
            // If the given controlEvents bit mask contains the current event
            if ((controlEvents & (1 << i)))
                this._addTargetWithActionForControlEvent(target, action, 1 << i);
        }
    },

    /**
     * Removes a target and action for a particular event (or events) from an internal dispatch table.
     *
     * @param target - The target object that is, the object to which the action message is sent. Pass nil to remove all targets paired with action and the specified control events.
     * @param action - A selector identifying an action message. Pass NULL to remove all action messages paired with target.
     * @param controlEvents - A bitmask specifying the control events associated with target and action. See "CCControlEvent" for bitmask constants.
     */
    removeTargetWithActionForControlEvents: function (target: any, action: any, controlEvents: any) {
        // For each control events
        for (var i = 0, len = CONTROL_EVENT_TOTAL_NUMBER; i < len; i++) {
            // If the given controlEvents bitmask contains the current event
            if ((controlEvents & (1 << i)))
                this._removeTargetWithActionForControlEvent(target, action, 1 << i);
        }
    },

    /**
     * Returns a point corresponding to the touh location converted into the
     * control space coordinates.
     * @param touch - A CCTouch object that represents a touch.
     */
    getTouchLocation: function (touch: any) {
        var touchLocation = touch.getLocation();                      // Get the touch position
        return this.convertToNodeSpace(touchLocation);  // Convert to the node space of this class
    },

    /**
     * Returns a boolean value that indicates whether a touch is inside the bounds of the receiver. The given touch must be relative to the world.
     *
     * @param touch - A Touch object that represents a touch.
     * @returns {Boolean} YES whether a touch is inside the receiver's rect.
     */
    isTouchInside: function (touch: any) {
        var touchLocation = touch.getLocation(); // Get the touch position
        touchLocation = this.getParent().convertToNodeSpace(touchLocation);
        return rectContainsPoint(this.getBoundingBox(), touchLocation);
    },

    /**
     * <p>
     * Returns an Invocation object able to construct messages using a given                             <br/>
     * target-action pair. (The invocation may optionally include the sender and                            <br/>
     * the event as parameters, in that order)
     * </p>
     * @param target - The target object.
     * @param action - A selector identifying an action message.
     * @param controlEvent - A control events for which the action message is sent. See "CCControlEvent" for constants.
     *
     * @returns {Invocation} an CCInvocation object able to construct messages using a given target-action pair.
     */
    _invocationWithTargetAndActionForControlEvent: function (target: any, action: any, controlEvent: any) {
        return null;
    },

    /**
     * Returns the Invocation list for the given control event. If the list does not exist, it'll create an empty array before returning it.
     *
     * @param controlEvent - A control events for which the action message is sent. See "CCControlEvent" for constants.
     * @returns {Invocation} the Invocation list for the given control event.
     */
    _dispatchListforControlEvent: function (controlEvent: any) {
        controlEvent = controlEvent.toString();
        // If the invocation list does not exist for the  dispatch table, we create it
        if (!this._dispatchTable[controlEvent])
            this._dispatchTable[controlEvent] = [];
        return this._dispatchTable[controlEvent];
    },

    /**
     * Adds a target and action for a particular event to an internal dispatch
     * table.
     * The action message may optionally include the sender and the event as
     * parameters, in that order.
     * When you call this method, target is not retained.
     *
     * @param target The target object that is, the object to which the action
     * message is sent. It cannot be nil. The target is not retained.
     * @param action A selector identifying an action message. It cannot be NULL.
     * @param controlEvent A control event for which the action message is sent.
     * See "CCControlEvent" for constants.
     */
    _addTargetWithActionForControlEvent: function (target: any, action: any, controlEvent: any) {
        // Create the invocation object
        var invocation = new Invocation(target, action, controlEvent);

        // Add the invocation into the dispatch list for the given control event
        var eventInvocationList = this._dispatchListforControlEvent(controlEvent);
        eventInvocationList.push(invocation);
    },

    /**
     * Removes a target and action for a particular event from an internal dispatch table.
     *
     * @param target - The target object that is, the object to which the action message is sent. Pass nil to remove all targets paired with action and the specified control events.
     * @param action - A selector identifying an action message. Pass NULL to remove all action messages paired with target.
     * @param controlEvent - A control event for which the action message is sent. See "CCControlEvent" for constants.
     */
    _removeTargetWithActionForControlEvent: function (target: any, action: any, controlEvent: any) {
        // Retrieve all invocations for the given control event
        //<CCInvocation*>
        var eventInvocationList = this._dispatchListforControlEvent(controlEvent);

        //remove all invocations if the target and action are null
        //TODO: should the invocations be deleted, or just removed from the array? Won't that cause issues if you add a single invocation for multiple events?
        var bDeleteObjects = true;
        if (!target && !action) {
            //remove objects
            eventInvocationList.length = 0;
        } else {
            //normally we would use a predicate, but this won't work here. Have to do it manually
            for (var i = 0; i < eventInvocationList.length;) {
                var invocation = eventInvocationList[i];
                var shouldBeRemoved = true;
                if (target)
                    shouldBeRemoved = (target === invocation.getTarget());
                if (action)
                    shouldBeRemoved = (shouldBeRemoved && (action === invocation.getAction()));
                // Remove the corresponding invocation object
                if (shouldBeRemoved)
                    arrayRemoveObject(eventInvocationList, invocation);
                else
                    i++;
            }
        }
    },

    /**
     * Updates the control layout using its current internal state.
     */
    needsLayout: function () {
    }
});

var _p = Control.prototype;

// Extended properties
/** @expose */
_p.state;
defineGetterSetter(_p, "state", _p.getState);
/** @expose */
_p.enabled;
defineGetterSetter(_p, "enabled", _p.isEnabled, _p.setEnabled);
/** @expose */
_p.selected;
defineGetterSetter(_p, "selected", _p.isSelected, _p.setSelected);
/** @expose */
_p.highlighted;
defineGetterSetter(_p, "highlighted", _p.isHighlighted, _p.setHighlighted);

_p = null;

Control.create = function () {
    var retControl = new Control();
    if (retControl && retControl.init())
        return retControl;
    return null;
};

