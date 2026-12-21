import { ProtectedNode } from '../../base-classes/uProtectedNode.js'
import { p } from '../../../../core/cocoa/uGeometry.js'
import { defineGetterSetter } from '../../../../core/platform/uClass.js'
import { color } from '../../../../core/platform/uTypes.js'
import { uUI } from '../../system/CocosGUI.js'
/**
 * The ScrollViewBar control of Cocos UI <br/>
 * Scroll bar being attached to ScrollView layout container.
 * @class * @extends uUI.ProtectedNode
 *
 * @property opacity - - Opacity of the scroll view bar
 * @property autoHideEnabled - - Auto hide is enabled in the scroll view bar
 * @property autoHideTime - - Auto hide time of the scroll view bar
 */
uUI.ScrollViewBar = uUI.ProtectedNode.extend(/** @lends uUI.ScrollViewBar# */{
    _parentScroll: null,
    _direction: null,

    _upperHalfCircle: null,
    _lowerHalfCircle: null,
    _body: null,

    _opacity: 255,

    _marginFromBoundary: 0,
    _marginForLength: 0,

    _touching: false,

    _autoHideEnabled: true,
    autoHideTime: 0,
    _autoHideRemainingTime: 0,
    _className: "ScrollViewBar",

    /**
     * Allocates and initializes a UIScrollViewBar.
     * Constructor of uUI.ScrollViewBar. override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param parent - A parent of scroll bar.
     * @param direction - */
    ctor: function (parent: any, direction: any) {
        ProtectedNode.prototype.ctor.call(this);
        this._direction = direction;
        this._parentScroll = parent;

        this._marginFromBoundary = uUI.ScrollViewBar.DEFAULT_MARGIN;
        this._marginForLength = uUI.ScrollViewBar.DEFAULT_MARGIN;
        this.opacity = 255 * uUI.ScrollViewBar.DEFAULT_SCROLLBAR_OPACITY;
        this.autoHideTime = uUI.ScrollViewBar.DEFAULT_AUTO_HIDE_TIME;
        this._autoHideEnabled = true;

        uUI.ScrollViewBar.prototype.init.call(this);

        this.setCascadeColorEnabled(true);
        this.setCascadeOpacityEnabled(true);
    },

    /**
     * Initializes a uUI.ScrollViewBar. Please do not call this function by yourself, you should pass the parameters to constructor to initialize it.
     * @returns {boolean}
     */
    init: function () {
        this._upperHalfCircle = uUI.helper._createSpriteFromBase64(uUI.ScrollViewBar.HALF_CIRCLE_IMAGE, uUI.ScrollViewBar.HALF_CIRCLE_IMAGE_KEY);
        this._upperHalfCircle.setAnchorPoint(p(0.5, 0));

        this._lowerHalfCircle = uUI.helper._createSpriteFromBase64(uUI.ScrollViewBar.HALF_CIRCLE_IMAGE, uUI.ScrollViewBar.HALF_CIRCLE_IMAGE_KEY);
        this._lowerHalfCircle.setAnchorPoint(p(0.5, 0));
        this._lowerHalfCircle.setScaleY(-1);

        this.addProtectedChild(this._upperHalfCircle);
        this.addProtectedChild(this._lowerHalfCircle);

        this._body = uUI.helper._createSpriteFromBase64(uUI.ScrollViewBar.BODY_IMAGE_1_PIXEL_HEIGHT, uUI.ScrollViewBar.BODY_IMAGE_1_PIXEL_HEIGHT_KEY);
        this._body.setAnchorPoint(p(0.5, 0));
        this.addProtectedChild(this._body);

        this.setColor(uUI.ScrollViewBar.DEFAULT_COLOR);
        this.onScrolled(p(0, 0));
        ProtectedNode.prototype.setOpacity.call(this, 0);
        this._autoHideRemainingTime = 0;

        if (this._direction === uUI.ScrollView.DIR_HORIZONTAL) {
            this.setRotation(90);
        }
    },

    /**
     * Set the scroll bar position from the left-bottom corner (horizontal) or right-top corner (vertical).
     * @param positionFromCorner - The position from the left-bottom corner (horizontal) or right-top corner (vertical).
     */
    setPositionFromCorner: function (positionFromCorner: any) {
        if (this._direction === uUI.ScrollView.DIR_VERTICAL) {
            this._marginForLength = positionFromCorner.y;
            this._marginFromBoundary = positionFromCorner.x;
        }
        else {
            this._marginForLength = positionFromCorner.x;
            this._marginFromBoundary = positionFromCorner.y;
        }
    },

    onEnter: function () {
        ProtectedNode.prototype.onEnter.call(this);
        this.scheduleUpdate();
    },

    /**
     * Get the scroll bar position from the left-bottom corner (horizontal) or right-top corner (vertical).
     * @returns {Point}
     */
    getPositionFromCorner: function () {
        if (this._direction === uUI.ScrollView.DIR_VERTICAL) {
            return p(this._marginFromBoundary, this._marginForLength);
        }
        else {
            return p(this._marginForLength, this._marginFromBoundary);
        }
    },
    /**
     * Set the scroll bar's width
     * @param width - The scroll bar's width
     */
    setWidth: function (width: any) {
        var scale = width / this._body.width;
        this._body.setScaleX(scale);
        this._upperHalfCircle.setScale(scale);
        this._lowerHalfCircle.setScale(-scale);
    },

    /**
     * Get the scroll bar's width
     * @returns {number} the scroll bar's width
     */
    getWidth: function () {
        return this._body.getBoundingBox().width;
    },

    /**
     * Set scroll bar auto hide state
     * @param autoHideEnabled - scroll bar auto hide state
     */
    setAutoHideEnabled: function (autoHideEnabled: any) {
        this._autoHideEnabled = autoHideEnabled;

        if (!this._autoHideEnabled && !this._touching && this._autoHideRemainingTime <= 0)
            ProtectedNode.prototype.setOpacity.call(this, this.opacity);
        else
            ProtectedNode.prototype.setOpacity.call(this, 0);
    },
    /**
     * Query scroll bar auto hide state
     * @returns {boolean} True if scroll bar auto hide is enabled, false otherwise.
     */
    isAutoHideEnabled: function () {
        return this._autoHideEnabled;
    },

    /**
     * Set scroll bar opacity
     * @param opacity - scroll bar opacity
     */
    setOpacity: function (opacity: any) {
        this._opacity = opacity;
    },

    /**
     * Get scroll bar opacity
     * @returns {number}
     */
    getOpacity: function () {
        return this._opacity;
    },

    _updateLength: function (length: any) {
        var ratio = length / this._body.getTextureRect().height;
        this._body.setScaleY(ratio);
        this._upperHalfCircle.setPositionY(this._body.getPositionY() + length);
    },

    _processAutoHide: function (dt: any) {
        if (!this._autoHideEnabled || this._autoHideRemainingTime <= 0) {
            return;
        }
        else if (this._touching) {
            // If it is touching, don't auto hide.
            return;
        }

        this._autoHideRemainingTime -= dt;
        if (this._autoHideRemainingTime <= this.autoHideTime) {
            this._autoHideRemainingTime = Math.max(0, this._autoHideRemainingTime);
            ProtectedNode.prototype.setOpacity.call(this, this._opacity * (this._autoHideRemainingTime / this.autoHideTime));
        }
    },


    update: function (dt: any) {
        this._processAutoHide(dt);
    },

    /**
     * This is called by parent ScrollView when a touch is began. Don't call this directly.
     */
    onTouchBegan: function () {
        if (!this._autoHideEnabled) {
            return;
        }
        this._touching = true;
    },

    /**
     * This is called by parent ScrollView when a touch is ended. Don't call this directly.
     */
    onTouchEnded: function () {
        if (!this._autoHideEnabled) {
            return;
        }
        this._touching = false;

        if (this._autoHideRemainingTime <= 0) {
            // If the remaining time is 0, it means that it didn't moved after touch started so scroll bar is not showing.
            return;
        }
        this._autoHideRemainingTime = this.autoHideTime;
    },

    /**
     * @brief This is called by parent ScrollView when the parent is scrolled. Don't call this directly.
     *
     * @param outOfBoundary - amount how much the inner container of ScrollView is out of boundary
     */
    onScrolled: function (outOfBoundary: any) {
        if (this._autoHideEnabled) {
            this._autoHideRemainingTime = this.autoHideTime;
            ProtectedNode.prototype.setOpacity.call(this, this.opacity);
        }

        var innerContainer = this._parentScroll.getInnerContainer();

        var innerContainerMeasure = 0;
        var scrollViewMeasure = 0;
        var outOfBoundaryValue = 0;
        var innerContainerPosition = 0;

        if (this._direction === uUI.ScrollView.DIR_VERTICAL) {
            innerContainerMeasure = innerContainer.height;
            scrollViewMeasure = this._parentScroll.height;
            outOfBoundaryValue = outOfBoundary.y;
            innerContainerPosition = -innerContainer.getPositionY();
        }
        else if (this._direction === uUI.ScrollView.DIR_HORIZONTAL) {
            innerContainerMeasure = innerContainer.width;
            scrollViewMeasure = this._parentScroll.width;
            outOfBoundaryValue = outOfBoundary.x;
            innerContainerPosition = -innerContainer.getPositionX();
        }

        var length = this._calculateLength(innerContainerMeasure, scrollViewMeasure, outOfBoundaryValue);
        var position = this._calculatePosition(innerContainerMeasure, scrollViewMeasure, innerContainerPosition, outOfBoundaryValue, length);
        this._updateLength(length);
        this.setPosition(position);
    },

    _calculateLength: function (innerContainerMeasure: any, scrollViewMeasure: any, outOfBoundaryValue: any) {
        var denominatorValue = innerContainerMeasure;
        if (outOfBoundaryValue !== 0) {
            // If it is out of boundary, the length of scroll bar gets shorter quickly.
            var GETTING_SHORTER_FACTOR = 20;
            denominatorValue += (outOfBoundaryValue > 0 ? outOfBoundaryValue : -outOfBoundaryValue) * GETTING_SHORTER_FACTOR;
        }

        var lengthRatio = scrollViewMeasure / denominatorValue;
        return Math.abs(scrollViewMeasure - 2 * this._marginForLength) * lengthRatio;
    },

    _calculatePosition: function (innerContainerMeasure: any, scrollViewMeasure: any, innerContainerPosition: any, outOfBoundaryValue: any, length: any) {
        var denominatorValue = innerContainerMeasure - scrollViewMeasure;
        if (outOfBoundaryValue !== 0) {
            denominatorValue += Math.abs(outOfBoundaryValue);
        }

        var positionRatio = 0;

        if (denominatorValue !== 0) {
            positionRatio = innerContainerPosition / denominatorValue;
            positionRatio = Math.max(positionRatio, 0);
            positionRatio = Math.min(positionRatio, 1);
        }

        var position = (scrollViewMeasure - length - 2 * this._marginForLength) * positionRatio + this._marginForLength;

        if (this._direction === uUI.ScrollView.DIR_VERTICAL) {
            return p(this._parentScroll.width - this._marginFromBoundary, position);
        }
        else {
            return p(position, this._marginFromBoundary);
        }
    }

});

var _p = uUI.ScrollViewBar.prototype;

// Extended properties
/** @expose */
_p.opacity;
defineGetterSetter(_p, "opacity", _p.getOpacity, _p.setOpacity);
/** @expose */
_p.autoHideEnabled;
defineGetterSetter(_p, "autoHideEnabled", _p.isAutoHideEnabled, _p.setAutoHideEnabled);

/**
 * @ignore
 */
uUI.ScrollViewBar.DEFAULT_COLOR = color(52, 65, 87);
uUI.ScrollViewBar.DEFAULT_MARGIN = 20;
uUI.ScrollViewBar.DEFAULT_AUTO_HIDE_TIME = 0.2;
uUI.ScrollViewBar.DEFAULT_SCROLLBAR_OPACITY = 0.4;
uUI.ScrollViewBar.HALF_CIRCLE_IMAGE_KEY = "/__half_circle_image";
uUI.ScrollViewBar.HALF_CIRCLE_IMAGE = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAAGCAMAAADAMI+zAAAAJ1BMVEX///////////////////////////////////////////////////9Ruv0SAAAADHRSTlMABgcbbW7Hz9Dz+PmlcJP5AAAAMElEQVR4AUXHwQ2AQAhFwYcLH1H6r1djzDK3ASxUpTBeK/uTCyz7dx54b44m4p5cD1MwAooEJyk3AAAAAElFTkSuQmCC";
uUI.ScrollViewBar.BODY_IMAGE_1_PIXEL_HEIGHT_KEY = "/__body_image_height";
uUI.ScrollViewBar.BODY_IMAGE_1_PIXEL_HEIGHT = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAwAAAABCAMAAADdNb8LAAAAA1BMVEX///+nxBvIAAAACklEQVR4AWNABgAADQABYc2cpAAAAABJRU5ErkJggg==";
