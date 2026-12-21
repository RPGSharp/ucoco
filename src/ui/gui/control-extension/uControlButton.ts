export let CONTROL_ZOOM_ACTION_TAG: any
export let ControlButton: any
import { Control } from './uControl.js'
import { size } from '../../../core/cocoa/uGeometry.js'
import { p } from '../../../core/cocoa/uGeometry.js'
import { color } from '../../../core/platform/uTypes.js'
import { LabelTTF } from '../../../core/labelttf/uLabelTTF.js'
import { Scale9Sprite } from '../../bases/base-classes/UIScale9Sprite.js'
import { rect } from '../../../core/cocoa/uGeometry.js'
import { rectUnion } from '../../../core/cocoa/uGeometry.js'
import { CONTROL_STATE_NORMAL } from './uControl.js'
import { CONTROL_STATE_HIGHLIGHTED } from './uControl.js'
import { scaleTo } from '../../../actions/uActionInterval.js'
import { CONTROL_EVENT_TOUCH_DOWN } from './uControl.js'
import { CONTROL_EVENT_TOUCH_DRAG_ENTER } from './uControl.js'
import { CONTROL_EVENT_TOUCH_DRAG_INSIDE } from './uControl.js'
import { CONTROL_EVENT_TOUCH_DRAG_EXIT } from './uControl.js'
import { CONTROL_EVENT_TOUCH_DRAG_OUTSIDE } from './uControl.js'
import { CONTROL_EVENT_TOUCH_UP_INSIDE } from './uControl.js'
import { CONTROL_EVENT_TOUCH_UP_OUTSIDE } from './uControl.js'
import { CONTROL_EVENT_TOUCH_CANCEL } from './uControl.js'
import { LabelBMFont } from '../../../labels/uLabelBMFont.js'
import { defineGetterSetter } from '../../../core/platform/uClass.js'
/**
 * @ignore
 */
CONTROL_ZOOM_ACTION_TAG = 0xCCCB0001;

/**
 * CCControlButton: Button control for Cocos2D.
 * @class * @extends Control
 *
 * @property adjustBackgroundImage - - Indicate whether the background image will be adjusted
 * @property zoomOnTouchDown - - Indicate whether the button will be zoomed while touch down
 * @property preferredSize - - The preferred size of the control button
 * @property labelAnchor - - The anchor point for the label of the control button
 */
ControlButton = Control.extend(/** @lends ControlButton# */{
    _doesAdjustBackgroundImage: false,
    zoomOnTouchDown: false,
    _preferredSize: null,
    _labelAnchorPoint: null,
    _currentTitle: null,
    _currentTitleColor: null,
    _titleLabel: null,
    _backgroundSprite: null,
    _opacity: 0,
    _isPushed: false,
    _titleDispatchTable: null,
    _titleColorDispatchTable: null,
    _titleLabelDispatchTable: null,
    _backgroundSpriteDispatchTable: null,
    _parentInited: false,

    _marginV: 0,
    _marginH: 0,
    _className: "ControlButton",

    ctor: function (label: any, backgroundSprite: any, fontSize: any) {
        Control.prototype.ctor.call(this);
        this._preferredSize = size(0, 0);
        this._labelAnchorPoint = p(0, 0);
        this._currentTitle = "";
        this._currentTitleColor = color.WHITE;
        this._titleDispatchTable = {};
        this._titleColorDispatchTable = {};
        this._titleLabelDispatchTable = {};
        this._backgroundSpriteDispatchTable = {};

        if(fontSize != undefined)
            this.initWithTitleAndFontNameAndFontSize(label, backgroundSprite, fontSize);
        else if(backgroundSprite != undefined)
            this.initWithLabelAndBackgroundSprite(label, backgroundSprite);
        else if(label != undefined)
            this.initWithBackgroundSprite(label);
        else
            this.init();
    },

    init: function () {
        return this.initWithLabelAndBackgroundSprite(new LabelTTF("", "Arial", 12), new Scale9Sprite());
    },

    needsLayout: function () {
        if (!this._parentInited) {
            return;
        }
        // Hide the background and the label
        if (this._titleLabel)
            this._titleLabel.setVisible(false);
        if (this._backgroundSprite)
            this._backgroundSprite.setVisible(false);

        // Update anchor of all labels
        this.setLabelAnchorPoint(this._labelAnchorPoint);

        // Update the label to match with the current state
        //CC_SAFE_RELEASE(this._currentTitle)
        var locState = this._state;

        this._currentTitle = this.getTitleForState(locState);
        this._currentTitleColor = this.getTitleColorForState(locState);
        this._titleLabel = this.getTitleLabelForState(locState);

        var label = this._titleLabel;
        if (label && label.setString)
            label.setString(this._currentTitle);
        if (label)
            label.setColor(this._currentTitleColor);

        var locContentSize = this.getContentSize();
        if (label)
            label.setPosition(locContentSize.width / 2, locContentSize.height / 2);

        // Update the background sprite
        this._backgroundSprite = this.getBackgroundSpriteForState(locState);
        var locBackgroundSprite = this._backgroundSprite;
        if (locBackgroundSprite)
            locBackgroundSprite.setPosition(locContentSize.width / 2, locContentSize.height / 2);

        // Get the title label size
        var titleLabelSize = size(0, 0);
        if (label) {
            var boundingBox = label.getBoundingBox();
            titleLabelSize.width = boundingBox.width;
            titleLabelSize.height = boundingBox.height;
        }
        // Adjust the background image if necessary
        if (this._doesAdjustBackgroundImage) {
            // Add the margins
            if (locBackgroundSprite)
                locBackgroundSprite.setContentSize(titleLabelSize.width + this._marginH * 2, titleLabelSize.height + this._marginV * 2);
        } else {
            //TODO: should this also have margins if one of the preferred sizes is relaxed?
            if (locBackgroundSprite) {
                var preferredSize = locBackgroundSprite.getPreferredSize();
                preferredSize = size(preferredSize.width, preferredSize.height);
                if (preferredSize.width <= 0)
                    preferredSize.width = titleLabelSize.width;
                if (preferredSize.height <= 0)
                    preferredSize.height = titleLabelSize.height;

                locBackgroundSprite.setContentSize(preferredSize);
            }
        }

        // Set the content size
        var rectTitle = label ? label.getBoundingBox() : rect(0, 0, 0, 0);
        var rectBackground = locBackgroundSprite ? locBackgroundSprite.getBoundingBox() : rect(0, 0, 0, 0);
        var maxRect = rectUnion(rectTitle, rectBackground);
        this.setContentSize(maxRect.width, maxRect.height);
        locContentSize = this.getContentSize();
        if (label) {
            label.setPosition(locContentSize.width / 2, locContentSize.height / 2);
            label.setVisible(true);
        }
        if (locBackgroundSprite) {
            locBackgroundSprite.setPosition(locContentSize.width / 2, locContentSize.height / 2);
            locBackgroundSprite.setVisible(true);
        }
    },

    initWithLabelAndBackgroundSprite: function (label: any, backgroundSprite: any) {
        if (!label)
            throw new Error("ControlButton.initWithLabelAndBackgroundSprite(): label should be non-null");
        if (!backgroundSprite)
            throw new Error("ControlButton.initWithLabelAndBackgroundSprite(): backgroundSprite should be non-null");
        if (Control.prototype.init.call(this, true)) {
            this._parentInited = true;

            // Initialize the button state tables
            this._titleDispatchTable = {};
            this._titleColorDispatchTable = {};
            this._titleLabelDispatchTable = {};
            this._backgroundSpriteDispatchTable = {};

            this._isPushed = false;
            this.zoomOnTouchDown = true;

            this._currentTitle = null;

            // Adjust the background image by default
            this.setAdjustBackgroundImage(true);
            this.setPreferredSize(size(0, 0));

            // Zooming button by default
            this.zoomOnTouchDown = true;

            // Set the default anchor point
            this.ignoreAnchorPointForPosition(false);
            this.setAnchorPoint(0.5, 0.5);

            // Set the nodes
            this._titleLabel = label;
            this._backgroundSprite = backgroundSprite;

            // Set the default color and opacity
            this.setOpacity(255);
            this.setOpacityModifyRGB(true);

            // Initialize the dispatch table
            var tempString = label.getString();
            //tempString.autorelease();
            this.setTitleForState(tempString, CONTROL_STATE_NORMAL);
            this.setTitleColorForState(label.getColor(), CONTROL_STATE_NORMAL);
            this.setTitleLabelForState(label, CONTROL_STATE_NORMAL);
            this.setBackgroundSpriteForState(backgroundSprite, CONTROL_STATE_NORMAL);

            this._state = CONTROL_STATE_NORMAL;

            //default margins
            this._marginH = 24;
            this._marginV = 12;

            this._labelAnchorPoint = p(0.5, 0.5);

            this.setPreferredSize(size(0, 0));

            // Layout update
            this.needsLayout();
            return true;
        }//couldn't init the CCControl
        else
            return false;
    },

    initWithTitleAndFontNameAndFontSize: function (title: any, fontName: any, fontSize: any) {
        var label = new LabelTTF(title, fontName, fontSize);
        return this.initWithLabelAndBackgroundSprite(label, new Scale9Sprite());
    },

    initWithBackgroundSprite: function (sprite: any) {
        var label = new LabelTTF("", "Arial", 30);//
        return this.initWithLabelAndBackgroundSprite(label, sprite);
    },

    /**
     * Adjust the background image. YES by default. If the property is set to NO, the background will use the preferred size of the background image.
     * @returns {Boolean}
     */
    doesAdjustBackgroundImage: function () {
        return this._doesAdjustBackgroundImage;
    },

    setAdjustBackgroundImage: function (adjustBackgroundImage: any) {
        this._doesAdjustBackgroundImage = adjustBackgroundImage;
        this.needsLayout();
    },

    /** Adjust the button zooming on touchdown. Default value is YES. */
    getZoomOnTouchDown: function () {
        return this.zoomOnTouchDown;
    },

    setZoomOnTouchDown: function (zoomOnTouchDown: any) {
        return this.zoomOnTouchDown = zoomOnTouchDown;
    },

    /** The preferred size of the button, if label is larger it will be expanded. */
    getPreferredSize: function () {
        return this._preferredSize;
    },

    setPreferredSize: function (size: any) {
        if (size.width === 0 && size.height === 0) {
            this._doesAdjustBackgroundImage = true;
        } else {
            this._doesAdjustBackgroundImage = false;
            var locTable = this._backgroundSpriteDispatchTable;
            for (var itemKey in locTable)
                locTable[itemKey].setPreferredSize(size);
        }
        this._preferredSize = size;
        this.needsLayout();
    },

    getLabelAnchorPoint: function () {
        return this._labelAnchorPoint;
    },
    setLabelAnchorPoint: function (labelAnchorPoint: any) {
        this._labelAnchorPoint = labelAnchorPoint;
        if (this._titleLabel)
            this._titleLabel.setAnchorPoint(labelAnchorPoint);
    },

    /**
     * The current title that is displayed on the button.
     * @returns {string}
     */
    _getCurrentTitle: function () {
        return this._currentTitle;
    },

    /** The current color used to display the title. */
    _getCurrentTitleColor: function () {
        return this._currentTitleColor;
    },

    /* Override setter to affect a background sprite too */
    getOpacity: function () {
        return this._opacity;
    },

    setOpacity: function (opacity: any) {
        // XXX fixed me if not correct
        Control.prototype.setOpacity.call(this, opacity);
        /*this._opacity = opacity;
         var controlChildren = this.getChildren();
         for (var i = 0; i < controlChildren.length; i++) {
         var selChild = controlChildren[i];
         if (selChild)
         selChild.setOpacity(opacity);
         }*/
        var locTable = this._backgroundSpriteDispatchTable;
        for (var itemKey in locTable)
            locTable[itemKey].setOpacity(opacity);
    },

    setColor: function (color: any) {
        Control.prototype.setColor.call(this, color);
        var locTable = this._backgroundSpriteDispatchTable;
        for (var key in locTable)
            locTable[key].setColor(color);
    },

    getColor: function () {
        var locRealColor = this._realColor;
        return color(locRealColor.r, locRealColor.g, locRealColor.b, locRealColor.a);
    },


    /** Flag to know if the button is currently pushed.  */
    isPushed: function () {
        return this._isPushed;
    },

    /* Define the button margin for Top/Bottom edge */
    _getVerticalMargin: function () {
        return this._marginV;
    },
    /* Define the button margin for Left/Right edge */
    _getHorizontalOrigin: function () {
        return this._marginH;
    },

    /**
     * set the margins at once (so we only have to do one call of needsLayout)
     * @param marginH - * @param marginV - */
    setMargins: function (marginH: any, marginV: any) {
        this._marginV = marginV;
        this._marginH = marginH;
        this.needsLayout();
    },

    setEnabled: function (enabled: any) {
        Control.prototype.setEnabled.call(this, enabled);
        this.needsLayout();
    },
    setSelected: function (enabled: any) {
        Control.prototype.setSelected.call(this, enabled);
        this.needsLayout();
    },

    setHighlighted: function (enabled: any) {
        this._state = enabled ? CONTROL_STATE_HIGHLIGHTED : CONTROL_STATE_NORMAL;

        Control.prototype.setHighlighted.call(this, enabled);
        var action = this.getActionByTag(CONTROL_ZOOM_ACTION_TAG);
        if (action)
            this.stopAction(action);

        //this.needsLayout();// needn't
        if (this.zoomOnTouchDown) {
            var scaleValue = (this.isHighlighted() && this.isEnabled() && !this.isSelected()) ? 1.1 : 1.0;
            var zoomAction = scaleTo(0.05, scaleValue);
            zoomAction.setTag(CONTROL_ZOOM_ACTION_TAG);
            this.runAction(zoomAction);
        }
    },

    onTouchBegan: function (touch: any, event: any) {
        if (!this.isTouchInside(touch) || !this.isEnabled() || !this.isVisible() || !this.hasVisibleParents())
            return false;

        this._isPushed = true;
        this.setHighlighted(true);
        this.sendActionsForControlEvents(CONTROL_EVENT_TOUCH_DOWN);
        return true;
    },

    onTouchMoved: function (touch: any, event: any) {
        if (!this._enabled || !this._isPushed || this._selected) {
            if (this._highlighted)
                this.setHighlighted(false);
            return;
        }

        var isTouchMoveInside = this.isTouchInside(touch);
        if (isTouchMoveInside && !this._highlighted) {
            this.setHighlighted(true);
            this.sendActionsForControlEvents(CONTROL_EVENT_TOUCH_DRAG_ENTER);
        } else if (isTouchMoveInside && this._highlighted) {
            this.sendActionsForControlEvents(CONTROL_EVENT_TOUCH_DRAG_INSIDE);
        } else if (!isTouchMoveInside && this._highlighted) {
            this.setHighlighted(false);
            this.sendActionsForControlEvents(CONTROL_EVENT_TOUCH_DRAG_EXIT);
        } else if (!isTouchMoveInside && !this._highlighted) {
            this.sendActionsForControlEvents(CONTROL_EVENT_TOUCH_DRAG_OUTSIDE);
        }
    },
    onTouchEnded: function (touch: any, event: any) {
        this._isPushed = false;
        this.setHighlighted(false);

        if (this.isTouchInside(touch)) {
            this.sendActionsForControlEvents(CONTROL_EVENT_TOUCH_UP_INSIDE);
        } else {
            this.sendActionsForControlEvents(CONTROL_EVENT_TOUCH_UP_OUTSIDE);
        }
    },

    onTouchCancelled: function (touch: any, event: any) {
        this._isPushed = false;
        this.setHighlighted(false);
        this.sendActionsForControlEvents(CONTROL_EVENT_TOUCH_CANCEL);
    },

    /**
     * Returns the title used for a state.
     *
     * @param state - The state that uses the title. Possible values are described in "CCControlState".
     * @returns {string} The title for the specified state.
     */
    getTitleForState: function (state: any) {
        var locTable = this._titleDispatchTable;
        if (locTable) {
            if (locTable[state])
                return locTable[state];
            return locTable[CONTROL_STATE_NORMAL];
        }
        return "";
    },

    /**
     * <p>
     * Sets the title string to use for the specified state.                                                  <br/>
     * If a property is not specified for a state, the default is to use the CCButtonStateNormal value.
     * </p>
     * @param title - The title string to use for the specified state.
     * @param state - The state that uses the specified title. The values are described in "CCControlState".
     */
    setTitleForState: function (title: any, state: any) {
        this._titleDispatchTable[state] = title || "";

        // If the current state if equal to the given state we update the layout
        if (this.getState() === state)
            this.needsLayout();
    },

    /**
     * Returns the title color used for a state.
     *
     * @param state - The state that uses the specified color. The values are described in "CCControlState".
     * @returns {Color} The color of the title for the specified state.
     */
    getTitleColorForState: function (state: any) {
        var colorObject = this._titleColorDispatchTable[state];
        if (colorObject)
            return colorObject;
        colorObject = this._titleColorDispatchTable[CONTROL_STATE_NORMAL];
        if (colorObject)
            return colorObject;
        return color.WHITE;
    },

    /**
     * Sets the color of the title to use for the specified state.
     *
     * @param color - The color of the title to use for the specified state.
     * @param state - The state that uses the specified color. The values are described in "CCControlState".
     */
    setTitleColorForState: function (color: any, state: any) {
        //ccColor3B* colorValue=&color;
        this._titleColorDispatchTable[state] = color;

        // If the current state if equal to the given state we update the layout
        if (this.getState() === state)
            this.needsLayout();
    },

    /**
     * Returns the title label used for a state.
     *
     * @param state The state that uses the title label. Possible values are described in "CCControlState".
     * @returns {Node} the title label used for a state.
     */
    getTitleLabelForState: function (state: any) {
        var locTable = this._titleLabelDispatchTable;
        if (locTable[state])
            return locTable[state];

        return locTable[CONTROL_STATE_NORMAL];
    },

    /**
     * <p>Sets the title label to use for the specified state.                                          <br/>
     * If a property is not specified for a state, the default is to use the CCButtonStateNormal value. </p>
     *
     * @param titleLabel - The title label to use for the specified state.
     * @param state - The state that uses the specified title. The values are described in "CCControlState".
     */
    setTitleLabelForState: function (titleLabel: any, state: any) {
        var locTable = this._titleLabelDispatchTable;
        if (locTable[state]) {
            var previousLabel = locTable[state];
            if (previousLabel)
                this.removeChild(previousLabel, true);
        }

        locTable[state] = titleLabel;
        titleLabel.setVisible(false);
        titleLabel.setAnchorPoint(0.5, 0.5);
        this.addChild(titleLabel, 1);

        // If the current state if equal to the given state we update the layout
        if (this.getState() === state)
            this.needsLayout();
    },

    /**
     * Sets the title TTF filename to use for the specified state.
     * @param fntFile - * @param state - */
    setTitleTTFForState: function (fntFile: any, state: any) {
        var title = this.getTitleForState(state);
        if (!title)
            title = "";
        this.setTitleLabelForState(new LabelTTF(title, fntFile, 12), state);
    },

    /**
     * return the title TTF filename to use for the specified state.
     * @param state - * @returns {string}
     */
    getTitleTTFForState: function (state: any) {
        var labelTTF = this.getTitleLabelForState(state);
        if ((labelTTF != null) && (labelTTF instanceof  LabelTTF)) {
            return labelTTF.getFontName();
        } else {
            return "";
        }
    },

    /**
     * @param size - * @param state - */
    setTitleTTFSizeForState: function (size: any, state: any) {
        var labelTTF = this.getTitleLabelForState(state);
        if ((labelTTF != null) && (labelTTF instanceof  LabelTTF)) {
            labelTTF.setFontSize(size);
        }
    },

    /**
     * return the font size of LabelTTF to use for the specified state
     * @param state - * @returns {Number}
     */
    getTitleTTFSizeForState: function (state: any) {
        var labelTTF = this.getTitleLabelForState(state);
        if ((labelTTF != null) && (labelTTF instanceof  LabelTTF)) {
            return labelTTF.getFontSize();
        }
        return 0;
    },

    /**
     * Sets the font of the label, changes the label to a CCLabelBMFont if necessary.
     * @param fntFile - The name of the font to change to
     * @param state - The state that uses the specified fntFile. The values are described in "CCControlState".
     */
    setTitleBMFontForState: function (fntFile: any, state: any) {
        var title = this.getTitleForState(state);
        if (!title)
            title = "";
        this.setTitleLabelForState(new LabelBMFont(title, fntFile), state);
    },

    getTitleBMFontForState: function (state: any) {
        var labelBMFont = this.getTitleLabelForState(state);
        if ((labelBMFont != null) && (labelBMFont instanceof  LabelBMFont)) {
            return labelBMFont.getFntFile();
        }
        return "";
    },

    /**
     * Returns the background sprite used for a state.
     *
     * @param state - The state that uses the background sprite. Possible values are described in "CCControlState".
     */
    getBackgroundSpriteForState: function (state: any) {
        var locTable = this._backgroundSpriteDispatchTable;
        if (locTable[state]) {
            return locTable[state];
        }
        return locTable[CONTROL_STATE_NORMAL];
    },

    /**
     * Sets the background sprite to use for the specified button state.
     *
     * @param sprite - The background sprite to use for the specified state.
     * @param state - The state that uses the specified image. The values are described in "CCControlState".
     */
    setBackgroundSpriteForState: function (sprite: any, state: any) {
        var locTable = this._backgroundSpriteDispatchTable;
        if (locTable[state]) {
            var previousSprite = locTable[state];
            if (previousSprite)
                this.removeChild(previousSprite, true);
        }

        locTable[state] = sprite;
        sprite.setVisible(false);
        sprite.setAnchorPoint(0.5, 0.5);
        this.addChild(sprite);

        var locPreferredSize = this._preferredSize;
        if (locPreferredSize.width !== 0 || locPreferredSize.height !== 0) {
            sprite.setPreferredSize(locPreferredSize);
        }

        // If the current state if equal to the given state we update the layout
        if (this._state === state)
            this.needsLayout();
    },

    /**
     * Sets the background spriteFrame to use for the specified button state.
     *
     * @param spriteFrame - The background spriteFrame to use for the specified state.
     * @param state - The state that uses the specified image. The values are described in "CCControlState".
     */
    setBackgroundSpriteFrameForState: function (spriteFrame: any, state: any) {
        var sprite = Scale9Sprite.createWithSpriteFrame(spriteFrame);
        this.setBackgroundSpriteForState(sprite, state);
    }
});

var _p = ControlButton.prototype;

// Extended properties
/** @expose */
_p.adjustBackground;
defineGetterSetter(_p, "adjustBackground", _p.getAdjustBackgroundImage, _p.setAdjustBackgroundImage);
/** @expose */
_p.preferredSize;
defineGetterSetter(_p, "preferredSize", _p.getPreferredSize, _p.setPreferredSize);
/** @expose */
_p.labelAnchor;
defineGetterSetter(_p, "labelAnchor", _p.getLabelAnchorPoint, _p.setLabelAnchorPoint);

_p = null;

/**
 * @deprecated
 * @param label
 * @param backgroundSprite
 * @param fontSize
 * @returns {ControlButton}
 */
ControlButton.create = function (label: any, backgroundSprite: any, fontSize: any) {
    return new ControlButton(label, backgroundSprite, fontSize);
};


