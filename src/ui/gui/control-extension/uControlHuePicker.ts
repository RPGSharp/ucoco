export let ControlHuePicker: any
import { Control } from './uControl.js'
import { degreesToRadians } from '../../../core/platform/uMacro.js'
import { ControlUtils } from './uControlUtils.js'
import { p } from '../../../core/cocoa/uGeometry.js'
import { radiansToDegrees } from '../../../core/platform/uMacro.js'
import { CONTROL_EVENT_VALUECHANGED } from './uControl.js'
import { defineGetterSetter } from '../../../core/platform/uClass.js'
/**
 * ControlHuePicker: HUE picker ui component.
 * @class * @extends Control
 *
 * @property hue - - The hue value
 * @property huePercent - - The hue value in percentage
 * @property background - - <@readonly> The background sprite
 * @property slider - - <@readonly> The slider sprite
 * @property startPos - - <@readonly> The start position of the picker
 */
ControlHuePicker = Control.extend(/** @lends ControlHuePicker# */{
    _hue:0,
    _huePercentage:0,
    _background:null,
    _slider:null,
    _startPos:null,
    _className:"ControlHuePicker",

    /**
     * The constructor of ControlHuePicker
     * @param target - * @param pos - position
     */
    ctor:function(target: any, pos: any) {
        Control.prototype.ctor.call(this);
        pos && this.initWithTargetAndPos(target, pos);
    },

    //maunally put in the setters
    getHue:function () {
        return this._hue;
    },
    setHue:function (hueValue: any) {
        this._hue = hueValue;
        this.setHuePercentage(this._hue / 360.0);
    },

    getHuePercentage:function () {
        return this._huePercentage;
    },
    setHuePercentage:function (hueValueInPercent: any) {
        this._huePercentage = hueValueInPercent;
        this._hue = this._huePercentage * 360.0;

        // Clamp the position of the icon within the circle
        var backgroundBox = this._background.getBoundingBox();

        // Get the center point of the background image
        var centerX = this._startPos.x + backgroundBox.width * 0.5;
        var centerY = this._startPos.y + backgroundBox.height * 0.5;

        // Work out the limit to the distance of the picker when moving around the hue bar
        var limit = backgroundBox.width * 0.5 - 15.0;

        // Update angle
        var angleDeg = this._huePercentage * 360.0 - 180.0;
        var angle = degreesToRadians(angleDeg);

        // Set new position of the slider
        var x = centerX + limit * Math.cos(angle);
        var y = centerY + limit * Math.sin(angle);
        this._slider.setPosition(x, y);
    },

    setEnabled:function (enabled: any) {
        Control.prototype.setEnabled.call(this, enabled);
        if (this._slider) {
            this._slider.setOpacity(enabled ? 255 : 128);
        }
    },

    getBackground:function () {
        return this._background;
    },
    getSlider:function () {
        return this._slider;
    },
    getStartPos:function () {
        return this._startPos;
    },

    initWithTargetAndPos:function (target: any, pos: any) {
        if (Control.prototype.init.call(this)) {
            // Add background and slider sprites
            this._background = ControlUtils.addSpriteToTargetWithPosAndAnchor("huePickerBackground.png", target, pos, p(0.0, 0.0));
            this._slider = ControlUtils.addSpriteToTargetWithPosAndAnchor("colourPicker.png", target, pos, p(0.5, 0.5));

            this._slider.setPosition(pos.x, pos.y + this._background.getBoundingBox().height * 0.5);
            this._startPos = pos;

            // Sets the default value
            this._hue = 0.0;
            this._huePercentage = 0.0;
            return true;
        } else
            return false;
    },

    _updateSliderPosition:function (location: any) {
        // Clamp the position of the icon within the circle
        var backgroundBox = this._background.getBoundingBox();

        // Get the center point of the background image
        var centerX = this._startPos.x + backgroundBox.width * 0.5;
        var centerY = this._startPos.y + backgroundBox.height * 0.5;

        // Work out the distance difference between the location and center
        var dx = location.x - centerX;
        var dy = location.y - centerY;

        // Update angle by using the direction of the location
        var angle = Math.atan2(dy, dx);
        var angleDeg = radiansToDegrees(angle) + 180.0;

        // use the position / slider width to determin the percentage the dragger is at
        this.setHue(angleDeg);

        // send CCControl callback
        this.sendActionsForControlEvents(CONTROL_EVENT_VALUECHANGED);
    },
    _checkSliderPosition:function (location: any) {
        // compute the distance between the current location and the center
        var distance = Math.sqrt(Math.pow(location.x + 10, 2) + Math.pow(location.y, 2));

        // check that the touch location is within the circle
        if (80 > distance && distance > 59)        {
            this._updateSliderPosition(location);
            return true;
        }
        return false;
    },

    onTouchBegan:function (touch: any, event: any) {
        if (!this.isEnabled() || !this.isVisible())        {
            return false;
        }
        var touchLocation = this.getTouchLocation(touch);

        // Check the touch position on the slider
        return this._checkSliderPosition(touchLocation);
    },
    onTouchMoved:function (touch: any, event: any) {
        // Get the touch location
        var touchLocation = this.getTouchLocation(touch);

        //small modification: this allows changing of the colour, even if the touch leaves the bounding area
        //this._updateSliderPosition(touchLocation);
        //this.sendActionsForControlEvents(CONTROL_EVENT_VALUECHANGED);
        // Check the touch position on the slider
        this._checkSliderPosition(touchLocation);
    }
});

var _p = ControlHuePicker.prototype;

// Extended properties
/** @expose */
_p.hue;
defineGetterSetter(_p, "hue", _p.getHue, _p.setHue);
/** @expose */
_p.huePercent;
defineGetterSetter(_p, "huePercent", _p.getHuePercentage, _p.setHuePercentage);
/** @expose */
_p.background;
defineGetterSetter(_p, "background", _p.getBackground);
/** @expose */
_p.slider;
defineGetterSetter(_p, "slider", _p.getSlider);
/** @expose */
_p.startPos;
defineGetterSetter(_p, "startPos", _p.getStartPos);

_p = null;

/**
 * @deprecated
 * @param target
 * @param pos
 * @returns {ControlHuePicker}
 */
ControlHuePicker.create = function (target: any, pos: any) {
    return new ControlHuePicker(target, pos);
};