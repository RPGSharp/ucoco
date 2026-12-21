export let CONTROL_STEPPER_PARTMINUS: any
export let CONTROL_STEPPER_PARTPLUS: any
export let CONTROL_STEPPER_PARTNONE: any
export let CONTROL_STEPPER_LABELCOLOR_ENABLED: any
export let CONTROL_STEPPER_LABELCOLOR_DISABLED: any
export let CONTROL_STEPPER_LABELFONT: any
export let AUTOREPEAT_DELTATIME: any
export let AUTOREPEAT_INCREASETIME_INCREMENT: any
export let ControlStepper: any
import { color } from '../../../core/platform/uTypes.js'
import { Control } from './uControl.js'
import { LabelTTF } from '../../../core/labelttf/uLabelTTF.js'
import { size } from '../../../core/cocoa/uGeometry.js'
import { TEXT_ALIGNMENT_CENTER } from '../../../core/platform/uTypes.js'
import { VERTICAL_TEXT_ALIGNMENT_CENTER } from '../../../core/platform/uTypes.js'
import { ControlUtils } from './uControlUtils.js'
import { CONTROL_EVENT_VALUECHANGED } from './uControl.js'
import { REPEAT_FOREVER } from '../../../core/platform/uMacro.js'
import { defineGetterSetter } from '../../../core/platform/uClass.js'
/**
 * @ignore
 */
CONTROL_STEPPER_PARTMINUS = 0;
CONTROL_STEPPER_PARTPLUS = 1;
CONTROL_STEPPER_PARTNONE = 2;
CONTROL_STEPPER_LABELCOLOR_ENABLED = color(55, 55, 55);
CONTROL_STEPPER_LABELCOLOR_DISABLED = color(147, 147, 147);
CONTROL_STEPPER_LABELFONT = "CourierNewPSMT";
AUTOREPEAT_DELTATIME = 0.15;
AUTOREPEAT_INCREASETIME_INCREMENT = 12;

/**
 * ControlStepper: Stepper ui component.
 * @class * @extends Control
 *
 * @property wraps - - Indicate whether the stepper wraps
 * @property value - - The value of the stepper control
 * @property minValue - - The minimum value of the stepper control
 * @property maxValue - - The maximum value of the stepper control
 * @property stepValue - - The interval value for each step of the stepper control
 * @property continuous - - <@readonly> Indicate whether the stepper value is continuous
 * @property minusSprite - - The sprite for minus button of the stepper control
 * @property plusSprite - - The sprite for plus button of the stepper control
 * @property minusLabel - - The label for minus button of the stepper control
 * @property plusSLabel - - The label for plus button of the stepper control
 */
ControlStepper = Control.extend(/** @lends ControlStepper# */{
    _minusSprite:null,
    _plusSprite:null,
    _minusLabel:null,
    _plusLabel:null,
    _value:0,
    _continuous:false,
    _autorepeat:false,
    _wraps:false,
    _minimumValue:0,
    _maximumValue:0,
    _stepValue:0,
    _touchInsideFlag:false,
    _touchedPart:CONTROL_STEPPER_PARTNONE,
    _autorepeatCount:0,
    _className:"ControlStepper",
    ctor:function (minusSprite: any, plusSprite: any) {
        Control.prototype.ctor.call(this);
        this._minusSprite = null;
        this._plusSprite = null;
        this._minusLabel = null;
        this._plusLabel = null;
        this._value = 0;
        this._continuous = false;
        this._autorepeat = false;
        this._wraps = false;
        this._minimumValue = 0;
        this._maximumValue = 0;
        this._stepValue = 0;
        this._touchInsideFlag = false;
        this._touchedPart = CONTROL_STEPPER_PARTNONE;
        this._autorepeatCount = 0;

        plusSprite && this.initWithMinusSpriteAndPlusSprite(minusSprite, plusSprite);

    },

    initWithMinusSpriteAndPlusSprite:function (minusSprite: any, plusSprite: any) {
        if(!minusSprite)
            throw new Error("ControlStepper.initWithMinusSpriteAndPlusSprite(): Minus sprite should be non-null.");
        if(!plusSprite)
            throw new Error("ControlStepper.initWithMinusSpriteAndPlusSprite(): Plus sprite should be non-null.");

        if (this.init()) {
            // Set the default values
            this._autorepeat = true;
            this._continuous = true;
            this._minimumValue = 0;
            this._maximumValue = 100;
            this._value = 0;
            this._stepValue = 1;
            this._wraps = false;
            this.ignoreAnchorPointForPosition(false);

            // Add the minus components
            this.setMinusSprite(minusSprite);
            this._minusSprite.setPosition(minusSprite.getContentSize().width / 2, minusSprite.getContentSize().height / 2);
            this.addChild(this._minusSprite);

            this.setMinusLabel(new LabelTTF("-", CONTROL_STEPPER_LABELFONT, 40, size(40, 40), TEXT_ALIGNMENT_CENTER, VERTICAL_TEXT_ALIGNMENT_CENTER));
            this._minusLabel.setColor(CONTROL_STEPPER_LABELCOLOR_DISABLED);
            this._minusLabel.setPosition(this._minusSprite.getContentSize().width / 2, this._minusSprite.getContentSize().height / 2);
            this._minusSprite.addChild(this._minusLabel);

            // Add the plus components
            this.setPlusSprite(plusSprite);
            this._plusSprite.setPosition(minusSprite.getContentSize().width + plusSprite.getContentSize().width / 2,
                minusSprite.getContentSize().height / 2);
            this.addChild(this._plusSprite);

            this.setPlusLabel(new LabelTTF("+", CONTROL_STEPPER_LABELFONT, 40, size(40, 40), TEXT_ALIGNMENT_CENTER, VERTICAL_TEXT_ALIGNMENT_CENTER));
            this._plusLabel.setColor(CONTROL_STEPPER_LABELCOLOR_ENABLED);
            this._plusLabel.setPosition(this._plusSprite.getContentSize().width / 2, this._plusSprite.getContentSize().height / 2);
            this._plusSprite.addChild(this._plusLabel);

            // Defines the content size
            var maxRect = ControlUtils.CCRectUnion(this._minusSprite.getBoundingBox(), this._plusSprite.getBoundingBox());
            this.setContentSize(this._minusSprite.getContentSize().width + this._plusSprite.getContentSize().height, maxRect.height);
            return true;
        }
        return false;
    },

//#pragma mark Properties

    setWraps: function (wraps: any) {
        this._wraps = wraps;

        if (this._wraps) {
            this._minusLabel.setColor(CONTROL_STEPPER_LABELCOLOR_ENABLED);
            this._plusLabel.setColor(CONTROL_STEPPER_LABELCOLOR_ENABLED);
        }

        this.setValue(this._value);
    },

	getWraps: function () {
		return this._wraps;
	},

    setMinimumValue:function (minimumValue: any) {
        if (minimumValue >= this._maximumValue)
            throw new Error("ControlStepper.setMinimumValue(): minimumValue should be numerically less than maximumValue.");

        this._minimumValue = minimumValue;
        this.setValue(this._value);
    },
	getMinimumValue: function () {
		return this._minimumValue;
	},

    setMaximumValue:function (maximumValue: any) {
        if (maximumValue <= this._minimumValue)
            throw new Error("ControlStepper.setMaximumValue(): maximumValue should be numerically less than maximumValue.");

        this._maximumValue = maximumValue;
        this.setValue(this._value);
    },
	getMaximumValue: function () {
		return this._maximumValue;
	},

    setValue:function (value: any) {
        this.setValueWithSendingEvent(value, true);
    },

    getValue:function () {
        return this._value;
    },

    setStepValue:function (stepValue: any) {
        if (stepValue <= 0)
            throw new Error("ControlStepper.setMaximumValue(): stepValue should be numerically greater than 0.");
        this._stepValue = stepValue;
    },

	getStepValue:function () {
		return this._stepValue;
	},

    isContinuous:function () {
        return this._continuous;
    },

    setValueWithSendingEvent:function (value: any, send: any) {
        if (value < this._minimumValue) {
            value = this._wraps ? this._maximumValue : this._minimumValue;
        } else if (value > this._maximumValue) {
            value = this._wraps ? this._minimumValue : this._maximumValue;
        }

        this._value = value;

        if (!this._wraps) {
            this._minusLabel.setColor((value === this._minimumValue) ? CONTROL_STEPPER_LABELCOLOR_DISABLED : CONTROL_STEPPER_LABELCOLOR_ENABLED);
            this._plusLabel.setColor((value === this._maximumValue) ? CONTROL_STEPPER_LABELCOLOR_DISABLED : CONTROL_STEPPER_LABELCOLOR_ENABLED);
        }

        if (send) {
            this.sendActionsForControlEvents(CONTROL_EVENT_VALUECHANGED);
        }
    },

    startAutorepeat:function () {
        this._autorepeatCount = -1;
        this.schedule(this.update, AUTOREPEAT_DELTATIME, REPEAT_FOREVER, AUTOREPEAT_DELTATIME * 3);
    },

    /** Stop the autorepeat. */
    stopAutorepeat:function () {
        this.unschedule(this.update);
    },

    update:function (dt: any) {
        this._autorepeatCount++;

        if ((this._autorepeatCount < AUTOREPEAT_INCREASETIME_INCREMENT) && (this._autorepeatCount % 3) !== 0)
            return;

        if (this._touchedPart === CONTROL_STEPPER_PARTMINUS) {
            this.setValueWithSendingEvent(this._value - this._stepValue, this._continuous);
        } else if (this._touchedPart === CONTROL_STEPPER_PARTPLUS) {
            this.setValueWithSendingEvent(this._value + this._stepValue, this._continuous);
        }
    },

//#pragma mark CCControlStepper Private Methods

    updateLayoutUsingTouchLocation:function (location: any) {
        if (location.x < this._minusSprite.getContentSize().width
            && this._value > this._minimumValue) {
            this._touchedPart = CONTROL_STEPPER_PARTMINUS;
            this._minusSprite.setColor(color.GRAY);
            this._plusSprite.setColor(color.WHITE);

        } else if (location.x >= this._minusSprite.getContentSize().width
            && this._value < this._maximumValue) {
            this._touchedPart = CONTROL_STEPPER_PARTPLUS;
            this._minusSprite.setColor(color.WHITE);
            this._plusSprite.setColor(color.GRAY);

        } else {
            this._touchedPart = CONTROL_STEPPER_PARTNONE;
            this._minusSprite.setColor(color.WHITE);
            this._plusSprite.setColor(color.WHITE);
        }
    },


    onTouchBegan:function (touch: any, event: any) {
        if (!this.isTouchInside(touch) || !this.isEnabled() || !this.isVisible()) {
            return false;
        }

        var location = this.getTouchLocation(touch);
        this.updateLayoutUsingTouchLocation(location);
        this._touchInsideFlag = true;

        if (this._autorepeat) {
            this.startAutorepeat();
        }

        return true;
    },

    onTouchMoved:function (touch: any, event: any) {
        if (this.isTouchInside(touch)) {
            var location = this.getTouchLocation(touch);
            this.updateLayoutUsingTouchLocation(location);

            if (!this._touchInsideFlag) {
                this._touchInsideFlag = true;

                if (this._autorepeat) {
                    this.startAutorepeat();
                }
            }
        } else {
            this._touchInsideFlag = false;
            this._touchedPart = CONTROL_STEPPER_PARTNONE;
            this._minusSprite.setColor(color.WHITE);
            this._plusSprite.setColor(color.WHITE);
            if (this._autorepeat) {
                this.stopAutorepeat();
            }
        }
    },

    onTouchEnded:function (touch: any, event: any) {
        this._minusSprite.setColor(color.WHITE);
        this._plusSprite.setColor(color.WHITE);

        if (this._autorepeat) {
            this.stopAutorepeat();
        }

        if (this.isTouchInside(touch)) {
            var location = this.getTouchLocation(touch);
            this.setValue(this._value + ((location.x < this._minusSprite.getContentSize().width) ? (0.0 - this._stepValue) : this._stepValue));
        }
    },
    setMinusSprite:function (sprite: any) {
        this._minusSprite = sprite;
    },
    getMinusSprite:function () {
        return this._minusSprite;
    },
    setPlusSprite:function (sprite: any) {
        this._plusSprite = sprite;
    },
    getPlusSprite:function () {
        return this._plusSprite;
    },
    setMinusLabel:function (sprite: any) {
        this._minusLabel = sprite;
    },
    getMinusLabel:function () {
        return this._minusLabel;
    },
    setPlusLabel:function (sprite: any) {
        this._plusLabel = sprite;
    },
    getPlusLabel:function () {
        return this._plusLabel;
    }
});

var _p = ControlStepper.prototype;

// Extedned properties
/** @expose */
_p.wraps;
defineGetterSetter(_p, "wraps", _p.getWraps, _p.setWraps);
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
_p.stepValue;
defineGetterSetter(_p, "stepValue", _p.getStepValue, _p.setStepValue);
/** @expose */
_p.continuous;
defineGetterSetter(_p, "continuous", _p.isContinuous);
/** @expose */
_p.minusSprite;
defineGetterSetter(_p, "minusSprite", _p.getMinusSprite, _p.setMinusSprite);
/** @expose */
_p.plusSprite;
defineGetterSetter(_p, "plusSprite", _p.getPlusSprite, _p.setPlusSprite);
/** @expose */
_p.minusLabel;
defineGetterSetter(_p, "minusLabel", _p.getMinusLabel, _p.setMinusLabel);
/** @expose */
_p.plusLabel;
defineGetterSetter(_p, "plusLabel", _p.getPlusLabel, _p.setPlusLabel);

_p = null;

/**
 * Creates a ControlStepper
 * @param minusSprite - * @param plusSprite - * @returns {ControlStepper}
 */
ControlStepper.create = function (minusSprite: any, plusSprite: any) {
    return new ControlStepper(minusSprite, plusSprite);
};