import { p } from '../../../core/cocoa/uGeometry.js'
import { renderer } from '../../../components/uBoot.js'
export let SCROLLVIEW_DIRECTION_NONE: any
export let SCROLLVIEW_DIRECTION_HORIZONTAL: any
export let SCROLLVIEW_DIRECTION_VERTICAL: any
export let SCROLLVIEW_DIRECTION_BOTH: any
export let convertDistanceFromPointToInch: any
export let ScrollViewDelegate: any
export let ScrollView: any
import { view } from '../../../components/uBoot.js'
import { Class } from '../../../core/platform/uClass.js'
import { Layer } from '../../../core/layers/uLayer.js'
import { Rect } from '../../../core/cocoa/uGeometry.js'
import { moveTo } from '../../../actions/uActionInterval.js'
import { callFunc } from '../../../actions/uActionInstant.js'
import { sequence } from '../../../actions/uActionInterval.js'
import { pSub } from '../../../core/support/uPointExtension.js'
import { pAdd } from '../../../core/support/uPointExtension.js'
import { actionTween } from '../../../actions/uActionTween.js'
import { rect } from '../../../core/cocoa/uGeometry.js'
import { rectIntersectsRect } from '../../../core/cocoa/uGeometry.js'
import { Node } from '../../../core/base-nodes/uNode.js'
import { rectContainsPoint } from '../../../core/cocoa/uGeometry.js'
import { pMidpoint } from '../../../core/support/uPointExtension.js'
import { pDistance } from '../../../core/support/uPointExtension.js'
import { eventManager } from '../../../core/event-manager/uEventManager.js'
import { EventListener } from '../../../core/event-manager/uEventListener.js'
import { _renderType } from '../../../components/uBoot.js'
import { game } from '../../../components/uBoot.js'
import { defineGetterSetter } from '../../../core/platform/uClass.js'
import { size } from '../../../core/cocoa/uGeometry.js'
/**
 * @ignore
 */
SCROLLVIEW_DIRECTION_NONE = -1;

SCROLLVIEW_DIRECTION_HORIZONTAL = 0;

SCROLLVIEW_DIRECTION_VERTICAL = 1;

SCROLLVIEW_DIRECTION_BOTH = 2;

var SCROLL_DEACCEL_RATE = 0.95;
var SCROLL_DEACCEL_DIST = 1.0;
var BOUNCE_DURATION = 0.15;
var INSET_RATIO = 0.2;
var MOVE_INCH = 7.0 / 160.0;
var BOUNCE_BACK_FACTOR = 0.35;

convertDistanceFromPointToInch = function (pointDis: any) {
    var eglViewer = view;
    var factor = (eglViewer.getScaleX() + eglViewer.getScaleY()) / 2;
    return (pointDis * factor) / 160;               // CCDevice::getDPI() default value
};

ScrollViewDelegate = Class.extend({
    scrollViewDidScroll: function (view: any) {
    },
    scrollViewDidZoom: function (view: any) {
    }
});

/**
 * ScrollView support for cocos2d -x.
 * It provides scroll view functionalities to cocos2d projects natively.
 * @class * @extends Layer
 *
 * @property minOffset - - <@readonly> The current container's minimum offset
 * @property maxOffset - - <@readonly> The current container's maximum offset
 * @property bounceable - - Indicate whether the scroll view is bounceable
 * @property viewSize - - The size of the scroll view
 * @property container - - The inside container of the scroll view
 * @property direction - - The direction allowed to scroll: SCROLLVIEW_DIRECTION_BOTH by default, or SCROLLVIEW_DIRECTION_NONE | SCROLLVIEW_DIRECTION_HORIZONTAL | SCROLLVIEW_DIRECTION_VERTICAL
 * @property delegate - - The inside container of the scroll view
 * @property clippingToBounds - - Indicate whether the scroll view clips its children
 */
ScrollView = Layer.extend(/** @lends ScrollView# */{
    _zoomScale: 0,
    _minZoomScale: 0,
    _maxZoomScale: 0,
    _delegate: null,
    _direction: SCROLLVIEW_DIRECTION_BOTH,
    _dragging: false,
    _contentOffset: null,
    _container: null,
    _touchMoved: false,
    _maxInset: null,
    _minInset: null,
    _bounceable: false,
    _clippingToBounds: false,
    _scrollDistance: null,
    _touchPoint: null,
    _touchLength: 0,
    _touches: null,
    _viewSize: null,
    _minScale: 0,
    _maxScale: 0,

    //scissor rect for parent, just for restoring GL_SCISSOR_BOX
    _parentScissorRect: null,
    _scissorRestored: false,

    // cache object
    _tmpViewRect: null,
    _touchListener: null,
    _className: "ScrollView",

    /**
     * @contructor
     * @param size
     * @param container
     * @returns {ScrollView}
     */
    ctor: function (size: any, container: any) {
        Layer.prototype.ctor.call(this);
        this._contentOffset = p(0, 0);
        this._maxInset = p(0, 0);
        this._minInset = p(0, 0);
        this._scrollDistance = p(0, 0);
        this._touchPoint = p(0, 0);
        this._touches = [];
        this._viewSize = size(0, 0);
        this._parentScissorRect = new Rect(0, 0, 0, 0);
        this._tmpViewRect = new Rect(0, 0, 0, 0);

        if (container != undefined)
            this.initWithViewSize(size, container);
        else
            this.initWithViewSize(size(200, 200), null);

    },

    init: function () {
        return this.initWithViewSize(size(200, 200), null);
    },

    /**
     * initialized whether success or fail
     * @param size - * @param container - * @returns {Boolean}
     */
    initWithViewSize: function (size: any, container: any) {
        var pZero = p(0, 0);
        if (Layer.prototype.init.call(this)) {
            if (!container && !this._container) {
                container = new Layer();
            }
            if (container) {
                this.setContainer(container);
            }
            this.setViewSize(size);

            this.setTouchEnabled(true);
            this._touches.length = 0;
            this._delegate = null;
            this._bounceable = true;
            this._clippingToBounds = true;

            //this._container.setContentSize(CCSizeZero);
            this._direction = SCROLLVIEW_DIRECTION_BOTH;
            this._container.setPosition(pZero);
            this._touchLength = 0.0;

            this._minScale = this._maxScale = 1.0;
            return true;
        }
        return false;
    },

    visit: function (parent: any) {
        var cmd = this._renderCmd, parentCmd = parent ? parent._renderCmd : null;

        // quick return if not visible
        if (!this._visible) {
            cmd._propagateFlagsDown(parentCmd);
            return;
        }
cmd.visit(parentCmd);

        if (this._clippingToBounds) {
            renderer.pushRenderCommand(cmd.startCmd);
        }

        var i: any, children = this._children, len = children.length;
        if (len > 0) {
            if (this._reorderChildDirty) {
                this.sortAllChildren();
            }
            for (i = 0; i < len; i++) {
                children[i].visit(this);
            }
        }

        if (this._clippingToBounds) {
            renderer.pushRenderCommand(cmd.endCmd);
        }
        cmd._dirtyFlag = 0;
    },

    /**
     * Sets a new content offset. It ignores max/min offset. It just sets what's given. (just like UIKit's UIScrollView)
     *
     * @param offset - new offset
     * @param {Number} [animated=] If true, the view will scroll to the new offset
     */
    setContentOffset: function (offset: any, animated: any) {
        if (animated) { //animate scrolling
            this.setContentOffsetInDuration(offset, BOUNCE_DURATION);
            return;
        }
        if (!this._bounceable) {
            var minOffset = this.minContainerOffset();
            var maxOffset = this.maxContainerOffset();

            offset.x = Math.max(minOffset.x, Math.min(maxOffset.x, offset.x));
            offset.y = Math.max(minOffset.y, Math.min(maxOffset.y, offset.y));
        }

        this._container.setPosition(offset);
        var locDelegate = this._delegate;
        if (locDelegate != null && locDelegate.scrollViewDidScroll) {
            locDelegate.scrollViewDidScroll(this);
        }

    },

    getContentOffset: function () {
        var locPos = this._container.getPosition();
        return p(locPos.x, locPos.y);
    },

    /**
     * <p>Sets a new content offset. It ignores max/min offset. It just sets what's given. (just like UIKit's UIScrollView) <br/>
     * You can override the animation duration with this method.
     * </p>
     * @param offset - new offset
     * @param dt - animation duration
     */
    setContentOffsetInDuration: function (offset: any, dt: any) {
        var scroll = moveTo(dt, offset);
        var expire = callFunc(this._stoppedAnimatedScroll, this);
        this._container.runAction(sequence(scroll, expire));
        this.schedule(this._performedAnimatedScroll);
    },

    /**
     * Sets a new scale and does that for a predefined duration.
     *
     * @param scale - a new scale vale
     * @param {Boolean} [animated=null] if YES, scaling is animated
     */
    setZoomScale: function (scale: any, animated: any) {
        if (animated) {
            this.setZoomScaleInDuration(scale, BOUNCE_DURATION);
            return;
        }

        var locContainer = this._container;
        if (locContainer.getScale() !== scale) {
            var oldCenter: any, newCenter: any;
            var center: any;

            if (this._touchLength === 0.0) {
                var locViewSize = this._viewSize;
                center = p(locViewSize.width * 0.5, locViewSize.height * 0.5);
                center = this.convertToWorldSpace(center);
            } else
                center = this._touchPoint;

            oldCenter = locContainer.convertToNodeSpace(center);
            locContainer.setScale(Math.max(this._minScale, Math.min(this._maxScale, scale)));
            newCenter = locContainer.convertToWorldSpace(oldCenter);

            var offset = pSub(center, newCenter);
            if (this._delegate && this._delegate.scrollViewDidZoom)
                this._delegate.scrollViewDidZoom(this);
            this.setContentOffset(pAdd(locContainer.getPosition(), offset));
        }
    },

    getZoomScale: function () {
        return this._container.getScale();
    },

    /**
     * Sets a new scale for container in a given duration.
     *
     * @param s - a new scale value
     * @param dt - animation duration
     */
    setZoomScaleInDuration: function (s: any, dt: any) {
        if (dt > 0) {
            var locScale = this._container.getScale();
            if (locScale !== s) {
                var scaleAction = actionTween(dt, "zoomScale", locScale, s);
                this.runAction(scaleAction);
            }
        } else {
            this.setZoomScale(s);
        }
    },

    /**
     * Returns the current container's minimum offset. You may want this while you animate scrolling by yourself
     * @returns {Point} Returns the current container's minimum offset.
     */
    minContainerOffset: function () {
        var locContainer = this._container;
        var locContentSize = locContainer.getContentSize(), locViewSize = this._viewSize;
        return p(locViewSize.width - locContentSize.width * locContainer.getScaleX(),
            locViewSize.height - locContentSize.height * locContainer.getScaleY());
    },

    /**
     * Returns the current container's maximum offset. You may want this while you animate scrolling by yourself
     * @returns {Point} Returns the current container's maximum offset.
     */
    maxContainerOffset: function () {
        return p(0.0, 0.0);
    },

    /**
     * Determines if a given node's bounding box is in visible bounds
     * @param node - * @returns {Boolean} YES if it is in visible bounds
     */
    isNodeVisible: function (node: any) {
        var offset = this.getContentOffset();
        var size = this.getViewSize();
        var scale = this.getZoomScale();

        var viewRect = rect(-offset.x / scale, -offset.y / scale, size.width / scale, size.height / scale);

        return rectIntersectsRect(viewRect, node.getBoundingBox());
    },

    /**
     * Provided to make scroll view compatible with SWLayer's pause method
     */
    pause: function (sender: any) {
        this._container.pause();
        var selChildren = this._container.getChildren();
        for (var i = 0; i < selChildren.length; i++) {
            selChildren[i].pause();
        }
        this._super();
    },

    /**
     * Provided to make scroll view compatible with SWLayer's resume method
     */
    resume: function (sender: any) {
        var selChildren = this._container.getChildren();
        for (var i = 0, len = selChildren.length; i < len; i++) {
            selChildren[i].resume();
        }
        this._container.resume();
        this._super();
    },

    isDragging: function () {
        return this._dragging;
    },
    isTouchMoved: function () {
        return this._touchMoved;
    },
    isBounceable: function () {
        return this._bounceable;
    },
    setBounceable: function (bounceable: any) {
        this._bounceable = bounceable;
    },

    /**
     * <p>
     * size to clip. CCNode boundingBox uses contentSize directly.                   <br/>
     * It's semantically different what it actually means to common scroll views.    <br/>
     * Hence, this scroll view will use a separate size property.
     * </p>
     */
    getViewSize: function () {
        return this._viewSize;
    },

    setViewSize: function (size: any) {
        this._viewSize = size;
        Node.prototype.setContentSize.call(this, size);
    },

    getContainer: function () {
        return this._container;
    },

    setContainer: function (container: any) {
        // Make sure that 'm_pContainer' has a non-NULL value since there are
        // lots of logic that use 'm_pContainer'.
        if (!container)
            return;

        this.removeAllChildren(true);

        this._container = container;
        container.ignoreAnchorPointForPosition(false);
        container.setAnchorPoint(0, 0);

        this.addChild(container);
        this.setViewSize(this._viewSize);
    },

    /**
     * direction allowed to scroll. CCScrollViewDirectionBoth by default.
     */
    getDirection: function () {
        return this._direction;
    },
    setDirection: function (direction: any) {
        this._direction = direction;
    },

    getDelegate: function () {
        return this._delegate;
    },
    setDelegate: function (delegate: any) {
        this._delegate = delegate;
    },

    /** override functions */
    // optional
    onTouchBegan: function (touch: any, event: any) {
        for (var c = this; c != null; c = c.parent) {
            if (!c.isVisible())
                return false;
        }
        //var frameOriginal = this.getParent().convertToWorldSpace(this.getPosition());
        //var frame = rect(frameOriginal.x, frameOriginal.y, this._viewSize.width, this._viewSize.height);
        var frame = this._getViewRect();

        //dispatcher does not know about clipping. reject touches outside visible bounds.
        var locContainer = this._container;
        var locPoint = locContainer.convertToWorldSpace(locContainer.convertTouchToNodeSpace(touch));
        var locTouches = this._touches;
        if (locTouches.length > 2 || this._touchMoved || !rectContainsPoint(frame, locPoint))
            return false;

        locTouches.push(touch);
        //}

        if (locTouches.length === 1) { // scrolling
            this._touchPoint = this.convertTouchToNodeSpace(touch);
            this._touchMoved = false;
            this._dragging = true; //dragging started
            this._scrollDistance.x = 0;
            this._scrollDistance.y = 0;
            this._touchLength = 0.0;
        } else if (locTouches.length === 2) {
            this._touchPoint = pMidpoint(this.convertTouchToNodeSpace(locTouches[0]),
                this.convertTouchToNodeSpace(locTouches[1]));
            this._touchLength = pDistance(locContainer.convertTouchToNodeSpace(locTouches[0]),
                locContainer.convertTouchToNodeSpace(locTouches[1]));
            this._dragging = false;
        }
        return true;
    },

    onTouchMoved: function (touch: any, event: any) {
        if (!this.isVisible())
            return;

        this.setNodeDirty();

        if (this._touches.length === 1 && this._dragging) { // scrolling
            this._touchMoved = true;
            //var frameOriginal = this.getParent().convertToWorldSpace(this.getPosition());
            //var frame = rect(frameOriginal.x, frameOriginal.y, this._viewSize.width, this._viewSize.height);
            var frame = this._getViewRect();

            //var newPoint = this.convertTouchToNodeSpace(this._touches[0]);
            var newPoint = this.convertTouchToNodeSpace(touch);
            var moveDistance = pSub(newPoint, this._touchPoint);

            var dis = 0.0, locDirection = this._direction, pos: any;
            if (locDirection === SCROLLVIEW_DIRECTION_VERTICAL) {
                dis = moveDistance.y;
                pos = this._container.getPositionY();
                if (!(this.minContainerOffset().y <= pos && pos <= this.maxContainerOffset().y))
                    moveDistance.y *= BOUNCE_BACK_FACTOR;
            } else if (locDirection === SCROLLVIEW_DIRECTION_HORIZONTAL) {
                dis = moveDistance.x;
                pos = this._container.getPositionX();
                if (!(this.minContainerOffset().x <= pos && pos <= this.maxContainerOffset().x))
                    moveDistance.x *= BOUNCE_BACK_FACTOR;
            } else {
                dis = Math.sqrt(moveDistance.x * moveDistance.x + moveDistance.y * moveDistance.y);

                pos = this._container.getPositionY();
                var _minOffset = this.minContainerOffset(), _maxOffset = this.maxContainerOffset();
                if (!(_minOffset.y <= pos && pos <= _maxOffset.y))
                    moveDistance.y *= BOUNCE_BACK_FACTOR;

                pos = this._container.getPositionX();
                if (!(_minOffset.x <= pos && pos <= _maxOffset.x))
                    moveDistance.x *= BOUNCE_BACK_FACTOR;
            }

            if (!this._touchMoved && Math.abs(convertDistanceFromPointToInch(dis)) < MOVE_INCH) {
                //CCLOG("Invalid movement, distance = [%f, %f], disInch = %f", moveDistance.x, moveDistance.y);
                return;
            }

            if (!this._touchMoved) {
                moveDistance.x = 0;
                moveDistance.y = 0;
            }

            this._touchPoint = newPoint;
            this._touchMoved = true;

            if (this._dragging) {
                switch (locDirection) {
                    case SCROLLVIEW_DIRECTION_VERTICAL:
                        moveDistance.x = 0.0;
                        break;
                    case SCROLLVIEW_DIRECTION_HORIZONTAL:
                        moveDistance.y = 0.0;
                        break;
                    default:
                        break;
                }

                var locPosition = this._container.getPosition();
                var newX = locPosition.x + moveDistance.x;
                var newY = locPosition.y + moveDistance.y;

                this._scrollDistance = moveDistance;
                this.setContentOffset(p(newX, newY));
            }
        } else if (this._touches.length === 2 && !this._dragging) {
            var len = pDistance(this._container.convertTouchToNodeSpace(this._touches[0]),
                this._container.convertTouchToNodeSpace(this._touches[1]));
            this.setZoomScale(this.getZoomScale() * len / this._touchLength);
        }
    },

    onTouchEnded: function (touch: any, event: any) {
        if (!this.isVisible())
            return;

        if (this._touches.length === 1 && this._touchMoved)
            this.schedule(this._deaccelerateScrolling);

        this._touches.length = 0;
        this._dragging = false;
        this._touchMoved = false;
    },

    onTouchCancelled: function (touch: any, event: any) {
        if (!this.isVisible())
            return;

        this._touches.length = 0;
        this._dragging = false;
        this._touchMoved = false;
    },

    setContentSize: function (size: any, height: any) {
        if (this.getContainer() !== null) {
            if (height === undefined)
                this.getContainer().setContentSize(size);
            else
                this.getContainer().setContentSize(size, height);
            this.updateInset();
        }
    },
    _setWidth: function (value: any) {
        var container = this.getContainer();
        if (container !== null) {
            container._setWidth(value);
            this.updateInset();
        }
    },
    _setHeight: function (value: any) {
        var container = this.getContainer();
        if (container !== null) {
            container._setHeight(value);
            this.updateInset();
        }
    },

    getContentSize: function () {
        return this._container.getContentSize();
    },

    updateInset: function () {
        if (this.getContainer() !== null) {
            var locViewSize = this._viewSize;
            var tempOffset = this.maxContainerOffset();
            this._maxInset.x = tempOffset.x + locViewSize.width * INSET_RATIO;
            this._maxInset.y = tempOffset.y + locViewSize.height * INSET_RATIO;
            tempOffset = this.minContainerOffset();
            this._minInset.x = tempOffset.x - locViewSize.width * INSET_RATIO;
            this._minInset.y = tempOffset.y - locViewSize.height * INSET_RATIO;
        }
    },

    /**
     * Determines whether it clips its children or not.
     */
    isClippingToBounds: function () {
        return this._clippingToBounds;
    },

    setClippingToBounds: function (clippingToBounds: any) {
        this._clippingToBounds = clippingToBounds;
    },

    addChild: function (child: any, zOrder: any, tag: any) {
        if (!child)
            throw new Error("child must not nil!");

        zOrder = zOrder || child.getLocalZOrder();
        tag = tag || child.getTag();

        //child.ignoreAnchorPointForPosition(false);
        //child.setAnchorPoint(0, 0);
        if (this._container !== child) {
            this._container.addChild(child, zOrder, tag);
        } else {
            Layer.prototype.addChild.call(this, child, zOrder, tag);
        }
    },

    isTouchEnabled: function () {
        return this._touchListener !== null;
    },

    setTouchEnabled: function (e: any) {
        if (this._touchListener)
            eventManager.removeListener(this._touchListener);
        this._touchListener = null;
        if (!e) {
            this._dragging = false;
            this._touchMoved = false;
            this._touches.length = 0;
        } else {
            var listener = EventListener.create({
                event: EventListener.TOUCH_ONE_BY_ONE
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
            eventManager.addListener(listener, this);
        }
    },

    /**
     * Init this object with a given size to clip its content.
     *
     * @param size view size
     * @returns initialized scroll view object
     */
    _initWithViewSize: function (size: any) {
        return null;
    },

    /**
     * Relocates the container at the proper offset, in bounds of max/min offsets.
     *
     * @param animated If YES, relocation is animated
     */
    _relocateContainer: function (animated: any) {
        var min = this.minContainerOffset();
        var max = this.maxContainerOffset();
        var locDirection = this._direction;

        var oldPoint = this._container.getPosition();
        var newX = oldPoint.x;
        var newY = oldPoint.y;
        if (locDirection === SCROLLVIEW_DIRECTION_BOTH || locDirection === SCROLLVIEW_DIRECTION_HORIZONTAL) {
            newX = Math.max(newX, min.x);
            newX = Math.min(newX, max.x);
        }

        if (locDirection === SCROLLVIEW_DIRECTION_BOTH || locDirection === SCROLLVIEW_DIRECTION_VERTICAL) {
            newY = Math.min(newY, max.y);
            newY = Math.max(newY, min.y);
        }

        if (newY !== oldPoint.y || newX !== oldPoint.x) {
            this.setContentOffset(p(newX, newY), animated);
        }
    },
    /**
     * implements auto-scrolling behavior. change SCROLL_DEACCEL_RATE as needed to choose    <br/>
     * deacceleration speed. it must be less than 1.0.
     *
     * @param dt - delta
     */
    _deaccelerateScrolling: function (dt: any) {
        if (this._dragging) {
            this.unschedule(this._deaccelerateScrolling);
            return;
        }

        var maxInset: any, minInset: any;
        var oldPosition = this._container.getPosition();
        var locScrollDistance = this._scrollDistance;
        this._container.setPosition(oldPosition.x + locScrollDistance.x, oldPosition.y + locScrollDistance.y);
        if (this._bounceable) {
            maxInset = this._maxInset;
            minInset = this._minInset;
        } else {
            maxInset = this.maxContainerOffset();
            minInset = this.minContainerOffset();
        }

        //check to see if offset lies within the inset bounds
        var newX = this._container.getPositionX();
        var newY = this._container.getPositionY();
        
        locScrollDistance.x = locScrollDistance.x * SCROLL_DEACCEL_RATE;
        locScrollDistance.y = locScrollDistance.y * SCROLL_DEACCEL_RATE;

        this.setContentOffset(p(newX, newY));

        if ((Math.abs(locScrollDistance.x) <= SCROLL_DEACCEL_DIST &&
            Math.abs(locScrollDistance.y) <= SCROLL_DEACCEL_DIST) ||
            newY > maxInset.y || newY < minInset.y ||
            newX > maxInset.x || newX < minInset.x ||
            newX === maxInset.x || newX === minInset.x ||
            newY === maxInset.y || newY === minInset.y) {
            this.unschedule(this._deaccelerateScrolling);
            this._relocateContainer(true);
        }
    },
    /**
     * This method makes sure auto scrolling causes delegate to invoke its method
     */
    _performedAnimatedScroll: function (dt: any) {
        if (this._dragging) {
            this.unschedule(this._performedAnimatedScroll);
            return;
        }

        if (this._delegate && this._delegate.scrollViewDidScroll)
            this._delegate.scrollViewDidScroll(this);
    },
    /**
     * Expire animated scroll delegate calls
     */
    _stoppedAnimatedScroll: function (node: any) {
        this.unschedule(this._performedAnimatedScroll);
        // After the animation stopped, "scrollViewDidScroll" should be invoked, this could fix the bug of lack of tableview cells.
        if (this._delegate && this._delegate.scrollViewDidScroll) {
            this._delegate.scrollViewDidScroll(this);
        }
    },

    /**
     * Zoom handling
     */
    _handleZoom: function () {
    },

    _getViewRect: function () {
        var screenPos = this.convertToWorldSpace(p(0, 0));
        var locViewSize = this._viewSize;

        var scaleX = this.getScaleX();
        var scaleY = this.getScaleY();

        for (var p = this._parent; p != null; p = p.getParent()) {
            scaleX *= p.getScaleX();
            scaleY *= p.getScaleY();
        }

        // Support negative scaling. Not doing so causes intersectsRect calls
        // (eg: to check if the touch was within the bounds) to return false.
        // Note, CCNode::getScale will assert if X and Y scales are different.
        if (scaleX < 0) {
            screenPos.x += locViewSize.width * scaleX;
            scaleX = -scaleX;
        }
        if (scaleY < 0) {
            screenPos.y += locViewSize.height * scaleY;
            scaleY = -scaleY;
        }

        var locViewRect = this._tmpViewRect;
        locViewRect.x = screenPos.x;
        locViewRect.y = screenPos.y;
        locViewRect.width = locViewSize.width * scaleX;
        locViewRect.height = locViewSize.height * scaleY;
        return locViewRect;
    },

    _createRenderCmd: function () {
        if (_renderType === game.RENDER_TYPE_CANVAS) {
            return new ScrollView.CanvasRenderCmd(this);
        } else {
            return new ScrollView.WebGLRenderCmd(this);
        }
    }
});

var _p = ScrollView.prototype;

// Extended properties
/** @expose */
_p.minOffset;
defineGetterSetter(_p, "minOffset", _p.minContainerOffset);
/** @expose */
_p.maxOffset;
defineGetterSetter(_p, "maxOffset", _p.maxContainerOffset);
/** @expose */
_p.bounceable;
defineGetterSetter(_p, "bounceable", _p.isBounceable, _p.setBounceable);
/** @expose */
_p.viewSize;
defineGetterSetter(_p, "viewSize", _p.getViewSize, _p.setViewSize);
/** @expose */
_p.container;
defineGetterSetter(_p, "container", _p.getContainer, _p.setContainer);
/** @expose */
_p.direction;
defineGetterSetter(_p, "direction", _p.getDirection, _p.setDirection);
/** @expose */
_p.delegate;
defineGetterSetter(_p, "delegate", _p.getDelegate, _p.setDelegate);
/** @expose */
_p.clippingToBounds;
defineGetterSetter(_p, "clippingToBounds", _p.isClippingToBounds, _p.setClippingToBounds);

_p = null;

/**
 * Returns an autoreleased scroll view object.
 * @deprecated
 * @param size - view size
 * @param container - parent object
 * @returns {ScrollView} scroll view object
 */
ScrollView.create = function (size: any, container: any) {
    return new ScrollView(size, container);
};
