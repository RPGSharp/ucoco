export let ControlColourPicker: any
import { Control } from './uControl.js'
import { ControlUtils } from './uControlUtils.js'
import { color } from '../../../core/platform/uTypes.js'
import { CONTROL_EVENT_VALUECHANGED } from './uControl.js'
import { RGBA } from './uControlUtils.js'
import { spriteFrameCache } from '../../../core/sprites/uSpriteFrameCache.js'
import { SpriteBatchNode } from '../../../core/sprites/uSpriteBatchNode.js'
import { HSV } from './uControlUtils.js'
import { p } from '../../../core/cocoa/uGeometry.js'
import { pSub } from '../../../core/support/uPointExtension.js'
import { ControlHuePicker } from './uControlHuePicker.js'
import { ControlSaturationBrightnessPicker } from './uControlSaturationBrightnessPicker.js'
import { defineGetterSetter } from '../../../core/platform/uClass.js'
/**
 * ControlColourPicker: color picker ui component.
 * @class * @extends Control
 *
 * @property background - - <@readonly> The background sprite
 */
ControlColourPicker = Control.extend(/** @lends ControlColourPicker# */{
    _hsv:null,
    _colourPicker:null,
    _huePicker:null,

    _background:null,
    _className:"ControlColourPicker",
    ctor:function () {
        Control.prototype.ctor.call(this);
        this.init();
    },
    hueSliderValueChanged:function (sender: any, controlEvent: any) {
        this._hsv.h = sender.getHue();

        // Update the value
        var rgb = ControlUtils.RGBfromHSV(this._hsv);
        Control.prototype.setColor.call(this,color(0 | (rgb.r * 255), 0 | (rgb.g * 255), 0 | (rgb.b * 255)));

        // Send CCControl callback
        this.sendActionsForControlEvents(CONTROL_EVENT_VALUECHANGED);
        this._updateControlPicker();
    },

    colourSliderValueChanged:function (sender: any, controlEvent: any) {
        this._hsv.s = sender.getSaturation();
        this._hsv.v = sender.getBrightness();


        // Update the value
        var rgb = ControlUtils.RGBfromHSV(this._hsv);
        Control.prototype.setColor.call(this,color(0 | (rgb.r * 255), 0 | (rgb.g * 255), 0 | (rgb.b * 255)));

        // Send CCControl callback
        this.sendActionsForControlEvents(CONTROL_EVENT_VALUECHANGED);
    },

    setColor:function (color: any) {
        Control.prototype.setColor.call(this,color);
        //this._colorValue = color;
        var rgba = new RGBA();
        rgba.r = color.r / 255.0;
        rgba.g = color.g / 255.0;
        rgba.b = color.b / 255.0;
        rgba.a = 1.0;

        this._hsv = ControlUtils.HSVfromRGB(rgba);
        this._updateHueAndControlPicker();
    },

    getBackground:function () {
        return this._background;
    },

    init:function () {
        if (Control.prototype.init.call(this)) {
            // Cache the sprites
            spriteFrameCache.addSpriteFrames(res.CCControlColourPickerSpriteSheet_plist);

            // Create the sprite batch node
            var spriteSheet = new SpriteBatchNode(res.CCControlColourPickerSpriteSheet_png);
            this.addChild(spriteSheet);

          /*// MIPMAP
            //TODO WebGL code
            var params = [gl.LINEAR_MIPMAP_NEAREST, gl.LINEAR, gl.REPEAT, gl.CLAMP_TO_EDGE];
            spriteSheet.getTexture().setAliasTexParameters();
            spriteSheet.getTexture().setTexParameters(params);
            spriteSheet.getTexture().generateMipmap();*/

            // Init default color
            this._hsv = new HSV(0, 0, 0);

            // Add image
            this._background = ControlUtils.addSpriteToTargetWithPosAndAnchor("menuColourPanelBackground.png", spriteSheet, p(0,0), p(0.5, 0.5));

            var backgroundPointZero = pSub(this._background.getPosition(),
                p(this._background.getContentSize().width / 2, this._background.getContentSize().height / 2));

            // Setup panels . currently hard-coded...
            var hueShift = 8;
            var colourShift = 28;

            this._huePicker = new ControlHuePicker(spriteSheet, p(backgroundPointZero.x + hueShift, backgroundPointZero.y + hueShift));
            this._colourPicker = new ControlSaturationBrightnessPicker(spriteSheet, p(backgroundPointZero.x + colourShift, backgroundPointZero.y + colourShift));

            // Setup events
            this._huePicker.addTargetWithActionForControlEvents(this, this.hueSliderValueChanged, CONTROL_EVENT_VALUECHANGED);
            this._colourPicker.addTargetWithActionForControlEvents(this, this.colourSliderValueChanged, CONTROL_EVENT_VALUECHANGED);

            // Set defaults
            this._updateHueAndControlPicker();
            this.addChild(this._huePicker);
            this.addChild(this._colourPicker);

            // Set content size
            this.setContentSize(this._background.getContentSize());
            return true;
        }
        else
            return false;
    },

    _updateControlPicker:function () {
        this._huePicker.setHue(this._hsv.h);
        this._colourPicker.updateWithHSV(this._hsv);
    },

    _updateHueAndControlPicker:function () {
        this._huePicker.setHue(this._hsv.h);
        this._colourPicker.updateWithHSV(this._hsv);
        this._colourPicker.updateDraggerWithHSV(this._hsv);
    },
    setEnabled:function (enabled: any) {
        Control.prototype.setEnabled.call(this, enabled);
        if (this._huePicker !== null) {
            this._huePicker.setEnabled(enabled);
        }
        if (this._colourPicker) {
            this._colourPicker.setEnabled(enabled);
        }
    },
    onTouchBegan:function () {
        //ignore all touches, handled by children
        return false;
    }
});

var _p = ControlColourPicker.prototype;

// Extended properties
/** @expose */
_p.background;
defineGetterSetter(_p, "background", _p.getBackground);

_p = null;

/**
 * @deprecated
 * @returns {ControlColourPicker}
 */
ControlColourPicker.create = function () {
    return new ControlColourPicker();
};

// compatible with NPM
var res: any = res || {};
res.CCControlColourPickerSpriteSheet_plist = res.CCControlColourPickerSpriteSheet_plist || "res/extensions/CCControlColourPickerSpriteSheet.plist";
res.CCControlColourPickerSpriteSheet_png = res.CCControlColourPickerSpriteSheet_png || "res/extensions/CCControlColourPickerSpriteSheet.png";