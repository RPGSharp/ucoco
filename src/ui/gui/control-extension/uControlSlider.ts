export let SLIDER_MARGIN_H: any
export let SLIDER_MARGIN_V: any
export let ControlSlider: any
import { Control } from './uControl.js'
import { Sprite } from '../../../core/sprites/uSprite.js'
import { CONTROL_EVENT_VALUECHANGED } from './uControl.js'
import { rectContainsPoint } from '../../../core/cocoa/uGeometry.js'
import { ControlUtils } from './uControlUtils.js'
import { color } from '../../../core/platform/uTypes.js'
import { p } from '../../../core/cocoa/uGeometry.js'
import { defineGetterSetter } from '../../../core/platform/uClass.js'
import { rect } from '../../../core/cocoa/uGeometry.js'
/**
 * @ignore
 */
SLIDER_MARGIN_H = 24;
SLIDER_MARGIN_V = 8;

/**
 * ControlSlider: Slider ui component.
 * @class * @extends Control
 *
 * @property value - - The value of the slider
 * @property minValue - - The minimum value of the slider
 * @property maxValue - - The maximum value of the slider
 * @property minAllowedValue - - The minimum allowed value of the slider
 * @property maxAllowedValue - - The maximum allowed value of the slider
 * @property thumbSprite - - <@readonly> Brightness value of the picker
 * @property progressSprite - - <@readonly> The background sprite
 * @property backgroundSprite - - <@readonly> The overlay sprite
 */
ControlSlider = Control.extend(/** @lends ControlSlider# */{
    _value:0,
    _minimumValue:0,
    _maximumValue:0,
    _minimumAllowedValue:0,
    _maximumAllowedValue:0,

    _thumbSprite:null,
    _progressSprite:null,
    _backgroundSprite:null,
    _className:"ControlSlider",

    ctor:function (bgFile: any, progressFile: any, thumbFile: any) {
        Control.prototype.ctor.call(this);
        if (thumbFile != undefined) {
            // Prepare background for slider
            var bgSprite = new Sprite(bgFile);

            // Prepare progress for slider
            var progressSprite = new Sprite(progressFile);

            // Prepare thumb (menuItem) for slider
            var thumbSprite = new Sprite(thumbFile);

            this.initWithSprites(bgSprite, progressSprite, thumbSprite);
        }
    },

    getValue:function () {
        return this._value;
    },
    setValue:function (value: any) {
        //clamp between the two bounds
        value = Math.max(value, this._minimumValue);
        value = Math.min(value, this._maximumValue);
        this._value = value;
        this.needsLayout();
        this.sendActionsForControlEvents(CONTROL_EVENT_VALUECHANGED);
    },

    getMinimumValue:function () {
        return this._minimumValue;
    },
    setMinimumValue:function (minimumValue: any) {
        this._minimumValue = minimumValue;
        this._minimumAllowedValue = minimumValue;
        if (this._minimumValue >= this._maximumValue)
            this._maximumValue = this._minimumValue + 1.0;
        this.setValue(this._value);
    },

    getMaximumValue:function () {
        return this._maximumValue;
    },
    setMaximumValue:function (maximumValue: any) {
        this._maximumValue = maximumValue;
        this._maximumAllowedValue = maximumValue;
        if (this._maximumValue <= this._minimumValue)
            this._minimumValue = this._maximumValue - 1.0;
        this.setValue(this._value);
    },
    isTouchInside:function (touch: any) {
        var touchLocation = touch.getLocation();
        touchLocation = this.getParent().convertToNodeSpace(touchLocation);

        var rect = this.getBoundingBox();
        rect.width += this._thumbSprite.getContentSize().width;
        rect.x -= this._thumbSprite.getContentSize().width / 2;

        return rectContainsPoint(rect, touchLocation);
    },
    locationFromTouch:function (touch: any) {
        var touchLocation = touch.getLocation();                      // Get the touch position
        touchLocation = this.convertToNodeSpace(touchLocation);                  // Convert to the node space of this class

        if (touchLocation.x < 0) {
            touchLocation.x = 0;
        } else if (touchLocation.x > this._backgroundSprite.getContentSize().width) {
            touchLocation.x = this._backgroundSprite.getContentSize().width;
        }

        return touchLocation;
    },
    getMinimumAllowedValue:function () {
        return this._minimumAllowedValue;
    },
    setMinimumAllowedValue:function (val: any) {
        this._minimumAllowedValue = val;
    },

    getMaximumAllowedValue:function () {
        return this._maximumAllowedValue;
    },

    setMaximumAllowedValue:function (val: any) {
        this._maximumAllowedValue = val;
    },

    getThumbSprite:function () {
        return this._thumbSprite;
    },
    getProgressSprite:function () {
        return this._progressSprite;
    },
    getBackgroundSprite:function () {
        return this._backgroundSprite;
    },

    /**
     * Initializes a slider with a background sprite, a progress bar and a thumb
     * item.
     *
     * @param backgroundSprite - CCSprite, that is used as a background.
     * @param progressSprite - CCSprite, that is used as a progress bar.
     * @param thumbSprite - CCMenuItem, that is used as a thumb.
     */
    initWithSprites:function (backgroundSprite: any, progressSprite: any, thumbSprite: any) {
        if (Control.prototype.init.call(this)) {
            this.ignoreAnchorPointForPosition(false);

            this._backgroundSprite = backgroundSprite;
            this._progressSprite = progressSprite;
            this._thumbSprite = thumbSprite;

            // Defines the content size
            var maxRect = ControlUtils.CCRectUnion(backgroundSprite.getBoundingBox(), thumbSprite.getBoundingBox());
            this.setContentSize(maxRect.width, maxRect.height);

            // Add the slider background
            this._backgroundSprite.setAnchorPoint(0.5, 0.5);
            this._backgroundSprite.setPosition(maxRect.width / 2, maxRect.height / 2);
            this.addChild(this._backgroundSprite);

            // Add the progress bar
            this._progressSprite.setAnchorPoint(0.0, 0.5);
            this._progressSprite.setPosition(0, maxRect.height / 2);
            this.addChild(this._progressSprite);

            // Add the slider thumb
            this._thumbSprite.setPosition(0, maxRect.height / 2);
            this.addChild(this._thumbSprite);

            // Init default values
            this._minimumValue = 0.0;
            this._maximumValue = 1.0;
            this.setValue(this._minimumValue);
            return true;
        } else
            return false;
    },

    setEnabled:function (enabled: any) {
        Control.prototype.setEnabled.call(this, enabled);
        if (this._thumbSprite) {
            this._thumbSprite.setOpacity(enabled ? 255 : 128);
        }
    },

    sliderBegan:function (location: any) {
        this.setSelected(true);
        this._thumbSprite.setColor(color.GRAY);
        this.setValue(this.valueForLocation(location));
    },
    sliderMoved:function (location: any) {
        this.setValue(this.valueForLocation(location));
    },
    sliderEnded:function (location: any) {
        if (this.isSelected()) {
            this.setValue(this.valueForLocation(this._thumbSprite.getPosition()));
        }
        this._thumbSprite.setColor(color.WHITE);
        this.setSelected(false);
    },

    getTouchLocationInControl:function (touch: any) {
        var touchLocation = touch.getLocation();                      // Get the touch position
        touchLocation = this.convertToNodeSpace(touchLocation);         // Convert to the node space of this class

        if (touchLocation.x < 0) {
            touchLocation.x = 0;
        } else if (touchLocation.x > this._backgroundSprite.getContentSize().width + SLIDER_MARGIN_H) {
            touchLocation.x = this._backgroundSprite.getContentSize().width + SLIDER_MARGIN_H;
        }
        return touchLocation;
    },

    onTouchBegan:function (touch: any, event: any) {
        if (!this.isTouchInside(touch)|| !this.isEnabled() || !this.isVisible())
            return false;

        var location = this.locationFromTouch(touch);
        this.sliderBegan(location);
        return true;
    },
    onTouchMoved:function (touch: any, event: any) {
        var location = this.locationFromTouch(touch);
        this.sliderMoved(location);
    },
    onTouchEnded:function (touch: any, event: any) {
        this.sliderEnded(p(0,0));
    },
    needsLayout:function(){
        var percent = (this._value - this._minimumValue) / (this._maximumValue - this._minimumValue);
        this._thumbSprite.setPositionX(percent * this._backgroundSprite.getContentSize().width);

        // Stretches content proportional to newLevel
        var textureRect = this._progressSprite.getTextureRect();
        textureRect = rect(textureRect.x, textureRect.y, this._thumbSprite.getPositionX(), textureRect.height);
        this._progressSprite.setTextureRect(textureRect, this._progressSprite.isTextureRectRotated());
        this._thumbSprite._renderCmd.transform(this._renderCmd);
    },
    /** Returns the value for the given location. */
    valueForLocation:function (location: any) {
        var percent = location.x / this._backgroundSprite.getContentSize().width;
        return Math.max(Math.min(this._minimumValue + percent * (this._maximumValue - this._minimumValue), this._maximumAllowedValue), this._minimumAllowedValue);
    }
});

var _p = ControlSlider.prototype;

// Extended properties
/** @expose */
_p.value;
defineGetterSetter(_p, "value", _p.getValue, _p.setValue);
/** @expose */
_p.minValue;
defineGetterSetter(_p, "minValue", _p.getMinimumValue, _p.setMinimumValue);
/** @expose */
_p.maxValue;
defineGetterSetter(_p, "maxValue", _p.getMaximumValue, _p.setMaximumValue);
/** @expose */
_p.minAllowedValue;
defineGetterSetter(_p, "minAllowedValue", _p.getMinimumAllowedValue, _p.setMinimumAllowedValue);
/** @expose */
_p.maxAllowedValue;
defineGetterSetter(_p, "maxAllowedValue", _p.getMaximumAllowedValue, _p.setMaximumAllowedValue);
/** @expose */
_p.thumbSprite;
defineGetterSetter(_p, "thumbSprite", _p.getThumbSprite);
/** @expose */
_p.progressSprite;
defineGetterSetter(_p, "progressSprite", _p.getProgressSprite);
/** @expose */
_p.backgroundSprite;
defineGetterSetter(_p, "backgroundSprite", _p.getBackgroundSprite);

_p = null;

/**
 * Creates a slider with a given background sprite and a progress bar and a
 * thumb item.
 * @deprecated
 * @see ControlSlider
 */
ControlSlider.create = function (bgFile: any, progressFile: any, thumbFile: any) {
    return new ControlSlider(bgFile, progressFile, thumbFile);
};