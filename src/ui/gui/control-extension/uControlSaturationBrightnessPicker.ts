export let ControlSaturationBrightnessPicker: any
import { Control } from './uControl.js'
import { ControlUtils } from './uControlUtils.js'
import { p } from '../../../core/cocoa/uGeometry.js'
import { HSV } from './uControlUtils.js'
import { color } from '../../../core/platform/uTypes.js'
import { CONTROL_EVENT_VALUECHANGED } from './uControl.js'
import { defineGetterSetter } from '../../../core/platform/uClass.js'
/**
 * ControlSaturationBrightnessPicker: Saturation brightness picker ui component.
 * @class * @extends Control
 *
 * @property saturation - - <@readonly> Saturation value of the picker
 * @property brightness - - <@readonly> Brightness value of the picker
 * @property background - - <@readonly> The background sprite
 * @property overlay - - <@readonly> The overlay sprite
 * @property shadow - - <@readonly> The shadow sprite
 * @property slider - - <@readonly> The slider sprite
 * @property startPos - - <@readonly> The start position of the picker
 */
ControlSaturationBrightnessPicker = Control.extend(/** @lends ControlSaturationBrightnessPicker# */{
    _saturation:0,
    _brightness:0,

    _background:null,
    _overlay:null,
    _shadow:null,
    _slider:null,
    _startPos:null,

    _boxPos:0,
    _boxSize:0,
    _className:"ControlSaturationBrightnessPicker",

    /**
     * The constructor of ControlSaturationBrightnessPicker
     * @param target - * @param pos - position
     */
    ctor:function (target: any, pos: any) {
        Control.prototype.ctor.call(this);
        pos && this.initWithTargetAndPos(target, pos);
    },
    getSaturation:function () {
        return this._saturation;
    },
    getBrightness:function () {
        return this._brightness;
    },

    //not sure if these need to be there actually. I suppose someone might want to access the sprite?
    getBackground:function () {
        return this._background;
    },
    getOverlay:function () {
        return this._brightness;
    },
    getShadow:function () {
        return this._shadow;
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
            this._background = ControlUtils.addSpriteToTargetWithPosAndAnchor("colourPickerBackground.png", target, pos, p(0.0, 0.0));
            this._overlay = ControlUtils.addSpriteToTargetWithPosAndAnchor("colourPickerOverlay.png", target, pos, p(0.0, 0.0));
            this._shadow = ControlUtils.addSpriteToTargetWithPosAndAnchor("colourPickerShadow.png", target, pos, p(0.0, 0.0));
            this._slider = ControlUtils.addSpriteToTargetWithPosAndAnchor("colourPicker.png", target, pos, p(0.5, 0.5));

            this._startPos = pos; // starting position of the colour picker
            this._boxPos = 35;    // starting position of the virtual box area for picking a colour
            this._boxSize = this._background.getContentSize().width / 2;    // the size (width and height) of the virtual box for picking a colour from
            return true;
        } else
            return false;
    },

    setEnabled:function (enabled: any) {
        Control.prototype.setEnabled.call(this, enabled);
        if (this._slider) {
            this._slider.setOpacity(enabled ? 255 : 128);
        }
    },

    updateWithHSV:function (hsv: any) {
        var hsvTemp = new HSV();
        hsvTemp.s = 1;
        hsvTemp.h = hsv.h;
        hsvTemp.v = 1;

        var rgb = ControlUtils.RGBfromHSV(hsvTemp);
        this._background.setColor(color(0 | (rgb.r * 255), 0 | (rgb.g * 255), 0 | (rgb.b * 255)));
    },
    updateDraggerWithHSV:function (hsv: any) {
        // Set the position of the slider to the correct saturation and brightness
        var pos = p(this._startPos.x + this._boxPos + (this._boxSize * (1 - hsv.s)),
            this._startPos.y + this._boxPos + (this._boxSize * hsv.v));

        // update
        this._updateSliderPosition(pos);
    },

    _updateSliderPosition:function (sliderPosition: any) {
        // Clamp the position of the icon within the circle

        // Get the center point of the bkgd image
        var centerX = this._startPos.x + this._background.getBoundingBox().width * 0.5;
        var centerY = this._startPos.y + this._background.getBoundingBox().height * 0.5;

        // Work out the distance difference between the location and center
        var dx = sliderPosition.x - centerX;
        var dy = sliderPosition.y - centerY;
        var dist = Math.sqrt(dx * dx + dy * dy);

        // Update angle by using the direction of the location
        var angle = Math.atan2(dy, dx);

        // Set the limit to the slider movement within the colour picker
        var limit = this._background.getBoundingBox().width * 0.5;

        // Check distance doesn't exceed the bounds of the circle
        if (dist > limit) {
            sliderPosition.x = centerX + limit * Math.cos(angle);
            sliderPosition.y = centerY + limit * Math.sin(angle);
        }

        // Set the position of the dragger
        this._slider.setPosition(sliderPosition);


        // Clamp the position within the virtual box for colour selection
        if (sliderPosition.x < this._startPos.x + this._boxPos)
            sliderPosition.x = this._startPos.x + this._boxPos;
        else if (sliderPosition.x > this._startPos.x + this._boxPos + this._boxSize - 1)
            sliderPosition.x = this._startPos.x + this._boxPos + this._boxSize - 1;
        if (sliderPosition.y < this._startPos.y + this._boxPos)
            sliderPosition.y = this._startPos.y + this._boxPos;
        else if (sliderPosition.y > this._startPos.y + this._boxPos + this._boxSize)
            sliderPosition.y = this._startPos.y + this._boxPos + this._boxSize;

        // Use the position / slider width to determin the percentage the dragger is at
        this._saturation = 1.0 - Math.abs((this._startPos.x + this._boxPos - sliderPosition.x) / this._boxSize);
        this._brightness = Math.abs((this._startPos.y + this._boxPos - sliderPosition.y) / this._boxSize);
    },

    _checkSliderPosition:function (location: any) {
        // Clamp the position of the icon within the circle
        // get the center point of the bkgd image
        var centerX = this._startPos.x + this._background.getBoundingBox().width * 0.5;
        var centerY = this._startPos.y + this._background.getBoundingBox().height * 0.5;

        // work out the distance difference between the location and center
        var dx = location.x - centerX;
        var dy = location.y - centerY;
        var dist = Math.sqrt(dx * dx + dy * dy);

        // check that the touch location is within the bounding rectangle before sending updates
        if (dist <= this._background.getBoundingBox().width * 0.5) {
            this._updateSliderPosition(location);
            this.sendActionsForControlEvents(CONTROL_EVENT_VALUECHANGED);
            return true;
        }
        return false;
    },

    onTouchBegan:function (touch: any, event: any) {
        if (!this.isEnabled() || !this.isVisible())        {
            return false;
        }
        // Get the touch location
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

var _p = ControlSaturationBrightnessPicker.prototype;

// Extended properties
/** @expose */
_p.saturation;
defineGetterSetter(_p, "saturation", _p.getSaturation);
/** @expose */
_p.brightness;
defineGetterSetter(_p, "brightness", _p.getBrightness);
/** @expose */
_p.background;
defineGetterSetter(_p, "background", _p.getBackground);
/** @expose */
_p.overlay;
defineGetterSetter(_p, "overlay", _p.getOverlay);
/** @expose */
_p.shadow;
defineGetterSetter(_p, "shadow", _p.getShadow);
/** @expose */
_p.slider;
defineGetterSetter(_p, "slider", _p.getSlider);
/** @expose */
_p.startPos;
defineGetterSetter(_p, "startPos", _p.getStartPos);

_p = null;

/**
 * Creates a ControlSaturationBrightnessPicker
 * @param target - * @param pos - position
 * @returns {ControlSaturationBrightnessPicker}
 */
ControlSaturationBrightnessPicker.create = function (target: any, pos: any) {
    return new ControlSaturationBrightnessPicker(target, pos);
};