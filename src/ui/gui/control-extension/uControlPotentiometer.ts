export let ControlPotentiometer: any
import { Control } from './uControl.js'
import { Sprite } from '../../../core/sprites/uSprite.js'
import { ProgressTimer } from '../../../progress-timer/uProgressTimer.js'
import { CONTROL_EVENT_VALUECHANGED } from './uControl.js'
import { p } from '../../../core/cocoa/uGeometry.js'
import { color } from '../../../core/platform/uTypes.js'
import { defineGetterSetter } from '../../../core/platform/uClass.js'
/**
 * CCControlPotentiometer: Potentiometer control for Cocos2D.
 * @class * @extends Control
 *
 * @property value - - The current value of the potentionmeter
 * @property minValue - - The minimum value of the potentionmeter
 * @property maxValue - - The maximum value of the potentionmeter
 * @property progressTimer - - The progress timer of the potentionmeter
 * @property thumbSprite - - The thumb sprite of the potentionmeter
 * @property prevLocation - - The previous location of the potentionmeter
 */
ControlPotentiometer = Control.extend(/** @lends ControlPotentiometer# */{
    _thumbSprite:null,
    _progressTimer:null,
    _previousLocation:null,
    /** Contains the receiver’s current value. */
    _value:0,
    /** Contains the minimum value of the receiver.
     * The default value of this property is 0.0. */
    _minimumValue:0,
    /** Contains the maximum value of the receiver.
     * The default value of this property is 1.0. */
    _maximumValue:1,
    _className:"ControlPotentiometer",

    ctor:function (backgroundFile: any, progressFile: any, thumbFile: any) {
        Control.prototype.ctor.call(this);
        if (thumbFile != undefined) {
            // Prepare track for potentiometer
            var backgroundSprite = new Sprite(backgroundFile);

            // Prepare thumb for potentiometer
            var thumbSprite = new Sprite(thumbFile);

            // Prepare progress for potentiometer
            var progressTimer = new ProgressTimer(new Sprite(progressFile));
            this.initWithTrackSprite_ProgressTimer_ThumbSprite(backgroundSprite, progressTimer, thumbSprite);
        }
    },

    /**
     *
     * @param trackSprite - * @param progressTimer - * @param thumbSprite - * @returns {Boolean}
     */
    initWithTrackSprite_ProgressTimer_ThumbSprite:function (trackSprite: any, progressTimer: any, thumbSprite: any) {
        if (this.init()) {
            this.setProgressTimer(progressTimer);
            this.setThumbSprite(thumbSprite);
            this._thumbSprite.setPosition(progressTimer.getPosition());

            this.addChild(thumbSprite, 2);
            this.addChild(progressTimer, 1);
            this.addChild(trackSprite);

            this.setContentSize(trackSprite.getContentSize());

            // Init default values
            this._minimumValue = 0.0;
            this._maximumValue = 1.0;
            this.setValue(this._minimumValue);
            return true;
        }
        return false;
    },

    setEnabled:function (enabled: any) {
        this.setEnabled(enabled);
        if (this._thumbSprite !== null) {
            this._thumbSprite.setOpacity((enabled) ? 255 : 128);
        }
    },

    setValue:function (value: any) {
        // set new value with sentinel
        if (value < this._minimumValue) {
            value = this._minimumValue;
        }

        if (value > this._maximumValue) {
            value = this._maximumValue;
        }

        this._value = value;

        // Update thumb and progress position for new value
        var percent = (value - this._minimumValue) / (this._maximumValue - this._minimumValue);
        this._progressTimer.setPercentage(percent * 100.0);
        this._thumbSprite.setRotation(percent * 360.0);

        this.sendActionsForControlEvents(CONTROL_EVENT_VALUECHANGED);
    },

    getValue:function () {
        return this._value;
    },

    setMinimumValue:function (minimumValue: any) {
        this._minimumValue = minimumValue;

        if (this._minimumValue >= this._maximumValue) {
            this._maximumValue = this._minimumValue + 1.0;
        }

        this.setValue(this._maximumValue);
    },

    getMinimumValue:function () {
        return this._minimumValue;
    },

    setMaximumValue:function (maximumValue: any) {
        this._maximumValue = maximumValue;

        if (this._maximumValue <= this._minimumValue) {
            this._minimumValue = this._maximumValue - 1.0;
        }

        this.setValue(this._minimumValue);
    },

    getMaximumValue:function () {
        return this._maximumValue;
    },

    isTouchInside:function (touch: any) {
        var touchLocation = this.getTouchLocation(touch);

        var distance = this.distanceBetweenPointAndPoint(this._progressTimer.getPosition(), touchLocation);

        return distance < Math.min(this.getContentSize().width / 2, this.getContentSize().height / 2);
    },

    onTouchBegan:function (touch: any, event: any) {
        if (!this.isTouchInside(touch) || !this.isEnabled() || !this.isVisible()) {
            return false;
        }

        this._previousLocation = this.getTouchLocation(touch);

        this.potentiometerBegan(this._previousLocation);

        return true;
    },

    onTouchMoved:function (touch: any, event: any) {
        var location = this.getTouchLocation(touch);

        this.potentiometerMoved(location);
    },

    onTouchEnded:function (touch: any, event: any) {
        this.potentiometerEnded(p(0, 0));
    },

    /**
     * the distance between the point1 and point2
     * @param point1 - * @param point2 - * @returns {Number}
     */
    distanceBetweenPointAndPoint:function (point1: any, point2: any) {
        var dx = point1.x - point2.x;
        var dy = point1.y - point2.y;
        return Math.sqrt(dx * dx + dy * dy);
    },

    /**
     * the angle in degree between line1 and line2.
     * @param beginLineA - * @param endLineA - * @param beginLineB - * @param endLineB - * @returns {Number}
     */
    angleInDegreesBetweenLineFromPoint_toPoint_toLineFromPoint_toPoint:function (beginLineA: any, endLineA: any, beginLineB: any, endLineB: any) {
        var a = endLineA.x - beginLineA.x;
        var b = endLineA.y - beginLineA.y;
        var c = endLineB.x - beginLineB.x;
        var d = endLineB.y - beginLineB.y;

        var atanA = Math.atan2(a, b);
        var atanB = Math.atan2(c, d);

        // convert radiants to degrees
        return (atanA - atanB) * 180 / Math.PI;
    },

    potentiometerBegan:function (location: any) {
        this.setSelected(true);
        this.getThumbSprite().setColor(color.GRAY);
    },

    potentiometerMoved:function (location: any) {
        var angle = this.angleInDegreesBetweenLineFromPoint_toPoint_toLineFromPoint_toPoint(this._progressTimer.getPosition(), location, this._progressTimer.getPosition(), this._previousLocation);

        // fix value, if the 12 o'clock position is between location and previousLocation
        if (angle > 180) {
            angle -= 360;
        }
        else if (angle < -180) {
            angle += 360;
        }

        this.setValue(this._value + angle / 360.0 * (this._maximumValue - this._minimumValue));

        this._previousLocation = location;
    },

    potentiometerEnded:function (location: any) {
        this.getThumbSprite().setColor(color.WHITE);
        this.setSelected(false);
    },
    setThumbSprite:function (sprite: any) {
        this._thumbSprite = sprite;
    },
    getThumbSprite:function () {
        return this._thumbSprite;
    },
    setProgressTimer:function (sprite: any) {
        this._progressTimer = sprite;
    },
    getProgressTimer:function () {
        return this._progressTimer;
    },
    setPreviousLocation:function (point: any) {
        this._previousLocation = point;
    },
    getPreviousLocation:function () {
        return this._previousLocation;
    }
});

var _p = ControlPotentiometer.prototype;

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
_p.progressTimer;
defineGetterSetter(_p, "progressTimer", _p.getProgressTimer, _p.setProgressTimer);
/** @expose */
_p.thumbSprite;
defineGetterSetter(_p, "thumbSprite", _p.getThumbSprite, _p.setThumbSprite);
/** @expose */
_p.prevLocation;
defineGetterSetter(_p, "prevLocation", _p.getPreviousLocation, _p.setPreviousLocation);

_p = null;

/**
 * @deprecated
 * @param backgroundFile
 * @param progressFile
 * @param thumbFile
 * @returns {ControlPotentiometer}
 */
ControlPotentiometer.create = function (backgroundFile: any, progressFile: any, thumbFile: any) {
    return new ControlPotentiometer(backgroundFile, progressFile, thumbFile);
};