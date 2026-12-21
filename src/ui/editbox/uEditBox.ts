import '../../core/base-nodes/uNodeCanvasRenderCmd.js'
import '../../core/base-nodes/uNodeWebGLRenderCmd.js'
import { view } from '../../components/uBoot.js'
export let KEYBOARD_RETURNTYPE_DEFAULT: any
export let KEYBOARD_RETURNTYPE_DONE: any
export let KEYBOARD_RETURNTYPE_SEND: any
export let KEYBOARD_RETURNTYPE_SEARCH: any
export let KEYBOARD_RETURNTYPE_GO: any
export let EDITBOX_INPUT_MODE_ANY: any
export let EDITBOX_INPUT_MODE_EMAILADDR: any
export let EDITBOX_INPUT_MODE_NUMERIC: any
export let EDITBOX_INPUT_MODE_PHONENUMBER: any
export let EDITBOX_INPUT_MODE_URL: any
export let EDITBOX_INPUT_MODE_DECIMAL: any
export let EDITBOX_INPUT_MODE_SINGLELINE: any
export let EDITBOX_INPUT_FLAG_PASSWORD: any
export let EDITBOX_INPUT_FLAG_SENSITIVE: any
export let EDITBOX_INPUT_FLAG_INITIAL_CAPS_WORD: any
export let EDITBOX_INPUT_FLAG_INITIAL_CAPS_SENTENCE: any
export let EDITBOX_INPUT_FLAG_INITIAL_CAPS_ALL_CHARACTERS: any
export let EditBoxDelegate: any
export let EditBox: any
import { Class } from '../../core/platform/uClass.js'
import { Node } from '../../core/base-nodes/uNode.js'
import { p } from '../../core/cocoa/uGeometry.js'
import { color } from '../../core/platform/uTypes.js'
import { EventListener } from '../../core/event-manager/uEventListener.js'
import { eventManager } from '../../core/event-manager/uEventManager.js'
import { _renderType } from '../../components/uBoot.js'
import { game } from '../../components/uBoot.js'
import { warn } from '../../components/uDebugger.js'
import { rect } from '../../core/cocoa/uGeometry.js'
import { rectContainsPoint } from '../../core/cocoa/uGeometry.js'
import { LabelTTF } from '../../core/labelttf/uLabelTTF.js'
import { colorToHex } from '../../core/platform/uTypes.js'
import { defineGetterSetter } from '../../core/platform/uClass.js'
import { sys } from '../../components/uBoot.js'
import { visibleRect } from '../../core/platform/uVisibleRect.js'
import { screen } from '../../core/platform/uScreen.js'
import { KEY } from '../../core/platform/uCommon.js'
import { _canvas } from '../../components/uBoot.js'
import { size } from '../../core/cocoa/uGeometry.js'
import { VERTICAL_TEXT_ALIGNMENT_TOP } from '../../core/platform/uTypes.js'
import { VERTICAL_TEXT_ALIGNMENT_CENTER } from '../../core/platform/uTypes.js'
import { inject } from '../../core/platform/uClass.js'
/**
 * @constant
 * @type Number
 */
KEYBOARD_RETURNTYPE_DEFAULT = 0;

/**
 * @constant
 * @type Number
 */
KEYBOARD_RETURNTYPE_DONE = 1;

/**
 * @constant
 * @type Number
 */
KEYBOARD_RETURNTYPE_SEND = 2;

/**
 * @constant
 * @type Number
 */
KEYBOARD_RETURNTYPE_SEARCH = 3;

/**
 * @constant
 * @type Number
 */
KEYBOARD_RETURNTYPE_GO = 4;

/**
 * The EditBoxInputMode defines the type of text that the user is allowed * to enter.
 * @constant
 * @type Number
 */
EDITBOX_INPUT_MODE_ANY = 0;

/**
 * The user is allowed to enter an e-mail address.
 * @constant
 * @type Number
 */
EDITBOX_INPUT_MODE_EMAILADDR = 1;

/**
 * The user is allowed to enter an integer value.
 * @constant
 * @type Number
 */
EDITBOX_INPUT_MODE_NUMERIC = 2;

/**
 * The user is allowed to enter a phone number.
 * @constant
 * @type Number
 */
EDITBOX_INPUT_MODE_PHONENUMBER = 3;

/**
 * The user is allowed to enter a URL.
 * @constant
 * @type Number
 */
EDITBOX_INPUT_MODE_URL = 4;

/**
 * The user is allowed to enter a real number value.
 * This extends kEditBoxInputModeNumeric by allowing a decimal point.
 * @constant
 * @type Number
 */
EDITBOX_INPUT_MODE_DECIMAL = 5;

/**
 * The user is allowed to enter any text, except for line breaks.
 * @constant
 * @type Number
 */
EDITBOX_INPUT_MODE_SINGLELINE = 6;

/**
 * Indicates that the text entered is confidential data that should be
 * obscured whenever possible. This implies EDIT_BOX_INPUT_FLAG_SENSITIVE.
 * @constant
 * @type Number
 */
EDITBOX_INPUT_FLAG_PASSWORD = 0;

/**
 * Indicates that the text entered is sensitive data that the
 * implementation must never store into a dictionary or table for use
 * in predictive, auto-completing, or other accelerated input schemes.
 * A credit card number is an example of sensitive data.
 * @constant
 * @type Number
 */
EDITBOX_INPUT_FLAG_SENSITIVE = 1;

/**
 * This flag is a hint to the implementation that during text editing,
 * the initial letter of each word should be capitalized.
 * @constant
 * @type Number
 */
EDITBOX_INPUT_FLAG_INITIAL_CAPS_WORD = 2;

/**
 * This flag is a hint to the implementation that during text editing,
 * the initial letter of each sentence should be capitalized.
 * @constant
 * @type Number
 */
EDITBOX_INPUT_FLAG_INITIAL_CAPS_SENTENCE = 3;

/**
 * Capitalize all characters automatically.
 * @constant
 * @type Number
 */
EDITBOX_INPUT_FLAG_INITIAL_CAPS_ALL_CHARACTERS = 4;

/**
 * @class * @extends Class
 */
EditBoxDelegate = Class.extend({
    /**
     * This method is called when an edit box gains focus after keyboard is shown.
     * @param sender - */
    editBoxEditingDidBegin: function (sender: any) {
    },

    /**
     * This method is called when an edit box loses focus after keyboard is hidden.
     * @param sender - */
    editBoxEditingDidEnd: function (sender: any) {
    },

    /**
     * This method is called when the edit box text was changed.
     * @param sender - * @param text - */
    editBoxTextChanged: function (sender: any, text: any) {
    },

    /**
     * This method is called when the return button was pressed.
     * @param sender - */
    editBoxReturn: function (sender: any) {
    }
});


/**
 * <p>EditBox is a brief Class for edit box.<br/>
 * You can use this widget to gather small amounts of text from the user.</p>
 *
 * @class * @extends Node
 *
 * @property string - - Content string of edit box
 * @property maxLength - - Max length of the content string
 * @property font - - <@writeonly> Config font of edit box
 * @property fontName - - <@writeonly> Config font name of edit box
 * @property fontSize - - <@writeonly> Config font size of edit box
 * @property fontColor - - <@writeonly> Config font color of edit box
 * @property placeHolder - - Place holder of edit box
 * @property placeHolderFont - - <@writeonly> Config font of place holder
 * @property placeHolderFontName - - <@writeonly> Config font name of place holder
 * @property placeHolderFontSize - - <@writeonly> Config font size of place holder
 * @property placeHolderFontColor - - <@writeonly> Config font color of place holder
 * @property inputFlag - - <@writeonly> Input flag of edit box, one of the EditBoxInputFlag constants. e.g.EDITBOX_INPUT_FLAG_PASSWORD
 * @property delegate - - <@writeonly> Delegate of edit box
 * @property inputMode - - <@writeonly> Input mode of the edit box. Value should be one of the EditBoxInputMode constants.
 * @property returnType - - <@writeonly> Return type of edit box, value should be one of the KeyboardReturnType constants.
 *
 */
EditBox = Node.extend({
    _backgroundSprite: null,
    _delegate: null,
    _editBoxInputMode: EDITBOX_INPUT_MODE_ANY,
    _editBoxInputFlag: EDITBOX_INPUT_FLAG_SENSITIVE,
    _keyboardReturnType: KEYBOARD_RETURNTYPE_DEFAULT,
    _maxLength: 50,
    _text: '',
    _textColor: null,
    _placeholderText: '',
    _placeholderFontName: '',
    _placeholderFontSize: 14,
    _placeholderColor: null,
    _className: 'EditBox',
    _touchListener: null,
    _touchEnabled: true,

    /**
     * constructor of EditBox
     * @param size - * @param normal9SpriteBg - * @param press9SpriteBg - * @param disabled9SpriteBg - */
    ctor: function (size: any, normal9SpriteBg: any) {
        Node.prototype.ctor.call(this);

        this._anchorPoint = p(0.5, 0.5);
        this._textColor = color.WHITE;
        this._placeholderColor = color.GRAY;

        this._renderCmd._createLabels();
        this.createDomElementIfNeeded();
        this.initWithSizeAndBackgroundSprite(size, normal9SpriteBg);

        this._touchListener = EventListener.create({
            event: EventListener.TOUCH_ONE_BY_ONE,
            swallowTouches: true,
            onTouchBegan: this._onTouchBegan.bind(this),
            onTouchEnded: this._onTouchEnded.bind(this)
        });
        eventManager.addListener(this._touchListener, this);

        this.setInputFlag(this._editBoxInputFlag);
    },

    setTouchEnabled: function (enable: any) {
        if (this._touchEnabled === enable) {
            return;
        }
        this._touchEnabled = enable;
        if (this._touchEnabled) {
            eventManager.addListener(this._touchListener, this);
        } else {
            eventManager.removeListener(this._touchListener);
        }
    },

    _createRenderCmd: function () {
        if (_renderType === game.RENDER_TYPE_CANVAS) {
            return new EditBox.CanvasRenderCmd(this);
        } else {
            return new EditBox.WebGLRenderCmd(this);
        }
    },

    setContentSize: function (width: any, height: any) {
        if (width.width !== undefined && width.height !== undefined) {
            height = width.height;
            width = width.width;
        }
        Node.prototype.setContentSize.call(this, width, height);
        this._updateEditBoxSize(width, height);
    },

    setVisible: function (visible: any) {
        Node.prototype.setVisible.call(this, visible);
        this._renderCmd.updateVisibility();
    },

    createDomElementIfNeeded: function () {
        if (!this._renderCmd._edTxt) {
            this._renderCmd._createDomTextArea();
        }
    },

    setTabIndex: function (index: any) {
        if (this._renderCmd._edTxt) {
            this._renderCmd._edTxt.tabIndex = index;
        }
    },

    getTabIndex: function () {
        if (this._renderCmd._edTxt) {
            return this._renderCmd._edTxt.tabIndex;
        }
        warn('The dom control is not created!');
        return -1;
    },

    setFocus: function () {
        if (this._renderCmd._edTxt) {
            this._renderCmd._edTxt.focus();
        }
    },

    isFocused: function () {
        if (this._renderCmd._edTxt) {
            return document.activeElement === this._renderCmd._edTxt;
        }
        warn('The dom control is not created!');
        return false;
    },

    stayOnTop: function (flag: any) {
        if (this._alwaysOnTop === flag) return;

        this._alwaysOnTop = flag;
        this._renderCmd.stayOnTop(this._alwaysOnTop);
    },

    cleanup: function () {
        this._super();

        this._renderCmd._removeDomFromGameContainer();
    },

    _isAncestorsVisible: function (node: any) {
        if (null == node)
            return true;

        var parent = node.getParent();

        if (parent && !parent.isVisible())
            return false;
        return this._isAncestorsVisible(parent);
    },

    _onTouchBegan: function (touch: any) {
        if (!this.isVisible() || !this._isAncestorsVisible(this)) {
            return;
        }
        var touchPoint = touch.getLocation();
        var bb = rect(0, 0, this._contentSize.width, this._contentSize.height);
        var hitted = rectContainsPoint(bb, this.convertToNodeSpace(touchPoint));
        if (hitted) {
            return true;
        }
        else {
            this._renderCmd._endEditing();
            return false;
        }
    },

    _onTouchEnded: function () {
        if (!this.isVisible() || !this._isAncestorsVisible(this)) {
            return;
        }
        this._renderCmd._beginEditing();
    },

    _updateBackgroundSpriteSize: function (width: any, height: any) {
        if (this._backgroundSprite) {
            this._backgroundSprite.setContentSize(width, height);
        }
    },

    _updateEditBoxSize: function (size: any, height: any) {
        var newWidth = (typeof size.width === 'number') ? size.width : size;
        var newHeight = (typeof size.height === 'number') ? size.height : height;

        this._updateBackgroundSpriteSize(newWidth, newHeight);
        this._renderCmd.updateSize(newWidth, newHeight);
    },

    setLineHeight: function (lineHeight: any) {
        this._renderCmd.setLineHeight(lineHeight);
    },

    /**
     * Sets the font.
     * @param fontName - The font name.
     * @param fontSize - The font size.
     */
    setFont: function (fontName: any, fontSize: any) {
        this._renderCmd.setFont(fontName, fontSize);
    },

    _setFont: function (fontStyle: any) {
        this._renderCmd._setFont(fontStyle);
    },

    getBackgroundSprite: function () {
        return this._backgroundSprite;
    },

    /**
     * Sets fontName
     * @param fontName - */
    setFontName: function (fontName: any) {
        this._renderCmd.setFontName(fontName);
    },

    /**
     * Sets fontSize
     * @param fontSize - */
    setFontSize: function (fontSize: any) {
        this._renderCmd.setFontSize(fontSize);
    },

    /**
     * Sets the text entered in the edit box.
     * @param text - The given text.
     */
    setString: function (text: any) {
        if (text.length >= this._maxLength) {
            text = text.slice(0, this._maxLength);
        }
        this._text = text;
        this._renderCmd.setString(text);
    },

    /**
     * Sets the font color of the widget's text.
     * @param color - */
    setFontColor: function (color: any) {
        this._textColor = color;
        this._renderCmd.setFontColor(color);
    },

    /**
     * Sets the maximum input length of the edit box. <br/>
     * Setting this value enables multiline input mode by default.
     * @param maxLength - The maximum length.
     */
    setMaxLength: function (maxLength: any) {
        if (!isNaN(maxLength)) {
            if (maxLength < 0) {
                //we can't set Number.MAX_VALUE to input's maxLength property
                //so we use a magic number here, it should works at most use cases.
                maxLength = 65535;
            }
            this._maxLength = maxLength;
            this._renderCmd.setMaxLength(maxLength);
        }
    },

    /**
     * Gets the maximum input length of the edit box.
     * @returns {Number} Maximum input length.
     */
    getMaxLength: function () {
        return this._maxLength;
    },

    /**
     * Sets a text in the edit box that acts as a placeholder when an edit box is empty.
     * @param text - The given text.
     */
    setPlaceHolder: function (text: any) {
        if (text !== null) {
            this._renderCmd.setPlaceHolder(text);
            this._placeholderText = text;
        }
    },

    /**
     * Sets the placeholder's font.
     * @param fontName - * @param fontSize - */
    setPlaceholderFont: function (fontName: any, fontSize: any) {
        this._placeholderFontName = fontName;
        this._placeholderFontSize = fontSize;
        this._renderCmd._updateDOMPlaceholderFontStyle();
    },

    _setPlaceholderFont: function (fontStyle: any) {
        var res = LabelTTF._fontStyleRE.exec(fontStyle);
        if (res) {
            this._placeholderFontName = res[2];
            this._placeholderFontSize = parseInt(res[1]);
            this._renderCmd._updateDOMPlaceholderFontStyle();
        }
    },

    /**
     * Sets the placeholder's fontName.
     * @param fontName - */
    setPlaceholderFontName: function (fontName: any) {
        this._placeholderFontName = fontName;
        this._renderCmd._updateDOMPlaceholderFontStyle();
    },

    /**
     * Sets the placeholder's fontSize.
     * @param fontSize - */
    setPlaceholderFontSize: function (fontSize: any) {
        this._placeholderFontSize = fontSize;
        this._renderCmd._updateDOMPlaceholderFontStyle();
    },

    /**
     * Sets the font color of the placeholder text when the edit box is empty.
     * @param color - */
    setPlaceholderFontColor: function (color: any) {
        this._placeholderColor = color;
        this._renderCmd.setPlaceholderFontColor(color);
    },

    /**
     * Sets the input flags that are to be applied to the edit box.
     * @param inputFlag - One of the EditBoxInputFlag constants.
     * e.g.EDITBOX_INPUT_FLAG_PASSWORD
     */
    setInputFlag: function (inputFlag: any) {
        this._editBoxInputFlag = inputFlag;
        this._renderCmd.setInputFlag(inputFlag);
    },

    /**
     * Gets the input string of the edit box.
     * @returns {string}
     */
    getString: function () {
        return this._text;
    },

    /**
     * Init edit box with specified size.
     * @param size - * @param normal9SpriteBg - */
    initWithSizeAndBackgroundSprite: function (size: any, normal9SpriteBg: any) {
        if (this._backgroundSprite) {
            this._backgroundSprite.removeFromParent();
        }
        this._backgroundSprite = normal9SpriteBg;
        this.setContentSize(size);

        if (this._backgroundSprite && !this._backgroundSprite.parent) {
            this._backgroundSprite.setAnchorPoint(p(0, 0));
            this.addChild(this._backgroundSprite);

            this._updateBackgroundSpriteSize(size.width, size.height);
        }

        this.x = 0;
        this.y = 0;
        return true;
    },

    /**
     * Sets the delegate for edit box.
     * @param delegate - */
    setDelegate: function (delegate: any) {
        this._delegate = delegate;
    },

    /**
     * Gets the text in the edit box that acts as a placeholder when an
     * edit box is empty.
     * @returns {String}
     */
    getPlaceHolder: function () {
        return this._placeholderText;
    },

    /**
     * Sets the input mode of the edit box.
     * @param inputMode - One of the EditBoxInputMode constants.
     */
    setInputMode: function (inputMode: any) {
        if (this._editBoxInputMode === inputMode) return;

        var oldText = this.getString();
        this._editBoxInputMode = inputMode;

        this._renderCmd.setInputMode(inputMode);
        this._renderCmd.transform();

        this.setString(oldText);
        this._renderCmd._updateLabelPosition(this.getContentSize());
    },

    /**
     * Sets the return type that are to be applied to the edit box.
     * @param returnType - One of the CCKeyboardReturnType constants.
     */
    setReturnType: function (returnType: any) {
        this._keyboardReturnType = returnType;
        this._renderCmd._updateDomInputType();
    },

    /**
     * @warning HTML5 Only
     * @param size - * @param bgColor - */
    initWithBackgroundColor: function (size: any, bgColor: any) {
        this._edWidth = size.width;
        this.dom.style.width = this._edWidth.toString() + 'px';
        this._edHeight = size.height;
        this.dom.style.height = this._edHeight.toString() + 'px';
        this.dom.style.backgroundColor = colorToHex(bgColor);
    }
});

var _p = EditBox.prototype;

// Extended properties
/** @expose */
_p.font;
defineGetterSetter(_p, 'font', null as any, _p._setFont);
/** @expose */
_p.fontName;
defineGetterSetter(_p, 'fontName', null as any, _p.setFontName);
/** @expose */
_p.fontSize;
defineGetterSetter(_p, 'fontSize', null as any, _p.setFontSize);
/** @expose */
_p.fontColor;
defineGetterSetter(_p, 'fontColor', null as any, _p.setFontColor);
/** @expose */
_p.string;
defineGetterSetter(_p, 'string', _p.getString, _p.setString);
/** @expose */
_p.maxLength;
defineGetterSetter(_p, 'maxLength', _p.getMaxLength, _p.setMaxLength);
/** @expose */
_p.placeHolder;
defineGetterSetter(_p, 'placeholder', _p.getPlaceHolder, _p.setPlaceHolder);
/** @expose */
_p.placeHolderFont;
defineGetterSetter(_p, 'placeholderFont', null as any, _p._setPlaceholderFont);
/** @expose */
_p.placeHolderFontName;
defineGetterSetter(_p, 'placeholderFontName', null as any, _p.setPlaceholderFontName);
/** @expose */
_p.placeHolderFontSize;
defineGetterSetter(_p, 'placeholderFontSize', null as any, _p.setPlaceholderFontSize);
/** @expose */
_p.placeHolderFontColor;
defineGetterSetter(_p, 'placeholderFontColor', null as any, _p.setPlaceholderFontColor);
/** @expose */
_p.inputFlag;
defineGetterSetter(_p, 'inputFlag', null as any, _p.setInputFlag);
/** @expose */
_p.delegate;
defineGetterSetter(_p, 'delegate', null as any, _p.setDelegate);
/** @expose */
_p.inputMode;
defineGetterSetter(_p, 'inputMode', null as any, _p.setInputMode);
/** @expose */
_p.returnType;
defineGetterSetter(_p, 'returnType', null as any, _p.setReturnType);

_p = null;

/**
 * create a edit box with size and background-color or
 * @deprecated since v3.0, please use new EditBox(size, normal9SpriteBg, press9SpriteBg, disabled9SpriteBg) instead
 * @param size - * @param normal9SpriteBg - * @param {Scale9Sprite } [press9SpriteBg]
 * @param {Scale9Sprite } [disabled9SpriteBg]
 * @returns {EditBox}
 */
EditBox.create = function (size: any, normal9SpriteBg: any, press9SpriteBg: any, disabled9SpriteBg: any) {
    return new EditBox(size, normal9SpriteBg, press9SpriteBg, disabled9SpriteBg);
};


(function (editbox: any) {
    editbox._polyfill = {
        zoomInvalid: false
    };

    if (sys.OS_ANDROID === sys.os
        && (sys.browserType === sys.BROWSER_TYPE_SOUGOU
        || sys.browserType === sys.BROWSER_TYPE_360)) {
        editbox._polyfill.zoomInvalid = true;
    }
})(EditBox);

(function (polyfill: any) {
    // https://segmentfault.com/q/1010000002914610
    var SCROLLY = 40;
    var TIMER_NAME = 400;
    var LEFT_PADDING = 2;

    function adjustEditBoxPosition (editBox: any) {
        var worldPos = editBox.convertToWorldSpace(p(0,0));
        var windowHeight = visibleRect.height;
        var windowWidth = visibleRect.width;
        var factor = 0.5;
        if(windowWidth > windowHeight) {
            factor = 0.7;
        }
        setTimeout(function() {
            if(window.scrollY < SCROLLY && worldPos.y < windowHeight * factor) {
                var scrollOffset = windowHeight * factor - worldPos.y - window.scrollY;
                if (scrollOffset < 35) scrollOffset = 35;
                if (scrollOffset > 320) scrollOffset = 320;
                window.scrollTo(scrollOffset, scrollOffset);
            }
        }, TIMER_NAME);
    }

    var capitalize = function(string: any) {
        return string.replace(/(?:^|\s)\S/g, function(a: any) { return a.toUpperCase(); });
    };

    function capitalizeFirstLetter(string: any) {
        return string.charAt(0).toUpperCase() + string.slice(1);
    }

    var EditBoxImpl = function () {
    };
    var proto = EditBoxImpl.prototype = Object.create(Object.prototype);

    proto.updateMatrix = function () {
        if (!this._edTxt) return;

        var node = this._node, scaleX = view._scaleX, scaleY = view._scaleY;
        var dpr = view._devicePixelRatio;
        var t = this._worldTransform;

        scaleX /= dpr;
        scaleY /= dpr;

        var container = game.container;
        var a = t.a * scaleX, b = t.b, c = t.c, d = t.d * scaleY;

        var offsetX = container && container.style.paddingLeft && parseInt(container.style.paddingLeft);
        var offsetY = container && container.style.paddingBottom && parseInt(container.style.paddingBottom);
        var tx = t.tx * scaleX + offsetX, ty = t.ty * scaleY + offsetY;

        if (polyfill.zoomInvalid) {
            this.updateSize(node._contentSize.width * a, node._contentSize.height * d);
            a = 1;
            d = 1;
        }

        var matrix = "matrix(" + a + "," + -b + "," + -c + "," + d + "," + tx + "," + -ty + ")";
        this._edTxt.style['transform'] = matrix;
        this._edTxt.style['-webkit-transform'] = matrix;
        this._edTxt.style['transform-origin'] = '0px 100% 0px';
        this._edTxt.style['-webkit-transform-origin'] = '0px 100% 0px';
    };

    proto.updateVisibility = function () {
        if (!this._edTxt) return;

        if (this._node.visible) {
            this._edTxt.style.visibility = 'visible';
        } else {
            this._edTxt.style.visibility = 'hidden';
        }
    };

    proto.stayOnTop = function (flag: any) {
        if (flag) {
            this._removeLabels();
            this._edTxt.style.display = '';
        } else {
            this._createLabels();
            this._edTxt.style.display = 'none';
            this._showLabels();
        }
    };

    // Called before editbox focus to register view status
    proto._beginEditingOnMobile = function (editBox: any) {
        this.__orientationChanged = function () {
            adjustEditBoxPosition(editBox);
        };

        window.addEventListener('orientationchange', this.__orientationChanged);

        if (view.isAutoFullScreenEnabled()) {
            this.__fullscreen = true;
            view.enableAutoFullScreen(false);
            screen.exitFullScreen();
        } else {
            this.__fullscreen = false;
        }
        this.__autoResize = view.__resizeWithBrowserSize;
        view.resizeWithBrowserSize(false);
    };
    // Called after keyboard disappeared to readapte the game view
    proto._endEditingOnMobile = function () {
        if (this.__rotateScreen) {
            var containerStyle = game.container.style;
            containerStyle['-webkit-transform'] = 'rotate(90deg)';
            containerStyle.transform = 'rotate(90deg)';
var width = view._originalDesignResolutionSize.width;
            var height = view._originalDesignResolutionSize.height;
            if (width > 0) {
                view.setDesignResolutionSize(width, height, view._resolutionPolicy);
            }
            this.__rotateScreen = false;
        }

        window.removeEventListener('orientationchange', this.__orientationChanged);

        window.scrollTo(0, 0);
        if (this.__fullscreen) {
            view.enableAutoFullScreen(true);
        }
        if (this.__autoResize) {
            view.resizeWithBrowserSize(true);
        }
    };
    // Called after editbox focus to readapte the game view
    proto._onFocusOnMobile = function (editBox: any) {
        if (view._isRotated) {
            var containerStyle = game.container.style;
            containerStyle['-webkit-transform'] = 'rotate(0deg)';
            containerStyle.transform = 'rotate(0deg)';
            containerStyle.margin = '0px';
            // view._isRotated = false;
            // var policy = view.getResolutionPolicy();
            // policy.apply(view, view.getDesignResolutionSize());
            // view._isRotated = true;
            //use window scrollTo to adjust the input area
            window.scrollTo(35, 35);
            this.__rotateScreen = true;
        } else {
            this.__rotateScreen = false;
        }
        adjustEditBoxPosition(editBox);
    };


    proto._createDomInput = function () {
        this._removeDomFromGameContainer();
        var thisPointer = this;
        var tmpEdTxt = this._edTxt = document.createElement('input');
        tmpEdTxt.type = 'text';
        tmpEdTxt.style.fontFamily = this._edFontName;     
        tmpEdTxt.style.fontSize = this._edFontSize + 'px';
        tmpEdTxt.style.color = '#000000';
        tmpEdTxt.style.border = 0 as any;
        tmpEdTxt.style.background = 'transparent';
        tmpEdTxt.style.width = '100%';
        tmpEdTxt.style.height = '100%';
        (tmpEdTxt.style as any).active = 0;
        tmpEdTxt.style.outline = 'medium';
        tmpEdTxt.style.padding = '0';
        tmpEdTxt.style.textTransform = 'uppercase';
        tmpEdTxt.style.display = 'none';

        tmpEdTxt.style.position = "absolute";
        tmpEdTxt.style.bottom = "0px";
        tmpEdTxt.style.left = LEFT_PADDING + "px";
        (tmpEdTxt.style as any).className = "cocosEditBox";
        this.setMaxLength(thisPointer._editBox._maxLength);

        tmpEdTxt.addEventListener('input', function () {
            var editBox = thisPointer._editBox;


            if (this.value.length > this.maxLength) {
                this.value = this.value.slice(0, this.maxLength);
            }

            if (editBox._delegate && editBox._delegate.editBoxTextChanged) {
                if (editBox._text !== this.value) {
                    editBox._text = this.value;
                    thisPointer._updateDomTextCases();
                    editBox._delegate.editBoxTextChanged(editBox, editBox._text);
                }
            }
        });
        tmpEdTxt.addEventListener('keypress', function (e: any) {
            var editBox = thisPointer._editBox;

            if (e.keyCode === KEY.enter) {
                e.stopPropagation();
                e.preventDefault();
                if (this.value === '') {
                    this.style.fontSize = editBox._placeholderFontSize + 'px';
                    this.style.color = colorToHex(editBox._placeholderColor);
                }

                editBox._text = this.value;
                thisPointer._updateDomTextCases();

                thisPointer._endEditing();
                if (editBox._delegate && editBox._delegate.editBoxReturn) {
                    editBox._delegate.editBoxReturn(editBox);
                }
                _canvas.focus();
            }
        });

        tmpEdTxt.addEventListener('focus', function () {
            var editBox = thisPointer._editBox;
            this.style.fontSize = thisPointer._edFontSize + 'px';
            this.style.color = colorToHex(editBox._textColor);
            thisPointer._hiddenLabels();

            if (sys.isMobile) {
                thisPointer._onFocusOnMobile(editBox);
            }

            if (editBox._delegate && editBox._delegate.editBoxEditingDidBegin) {
                editBox._delegate.editBoxEditingDidBegin(editBox);
            }
        });
        tmpEdTxt.addEventListener('blur', function () {
            var editBox = thisPointer._editBox;
            editBox._text = this.value;
            thisPointer._updateDomTextCases();

            if (editBox._delegate && editBox._delegate.editBoxEditingDidEnd) {
                editBox._delegate.editBoxEditingDidEnd(editBox);
            }

            if (this.value === '') {
                this.style.fontSize = editBox._placeholderFontSize + 'px';
                this.style.color = colorToHex(editBox._placeholderColor);
            }
            thisPointer._endEditing();
        });
        
        this._addDomToGameContainer();
        return tmpEdTxt;
    };

    proto._createDomTextArea = function () {
        this._removeDomFromGameContainer();
        var thisPointer = this;
        var tmpEdTxt = this._edTxt = document.createElement('textarea');
        (tmpEdTxt as any).type = 'text';
        tmpEdTxt.style.fontFamily = this._edFontName;     
        tmpEdTxt.style.fontSize = this._edFontSize + 'px';
        tmpEdTxt.style.color = '#000000';
        tmpEdTxt.style.border = 0 as any;
        tmpEdTxt.style.background = 'transparent';
        tmpEdTxt.style.width = '100%';
        tmpEdTxt.style.height = '100%';
        (tmpEdTxt.style as any).active = 0;
        tmpEdTxt.style.outline = 'medium';
        tmpEdTxt.style.padding = '0';
        tmpEdTxt.style.resize = 'none';
        tmpEdTxt.style.textTransform = 'uppercase';
        (tmpEdTxt.style as any).overflow_y = 'scroll';
        tmpEdTxt.style.display = 'none';
        tmpEdTxt.style.position = "absolute";
        tmpEdTxt.style.bottom = "0px";
        tmpEdTxt.style.left = LEFT_PADDING + "px";
        (tmpEdTxt.style as any).className = "cocosEditBox";
        this.setMaxLength(thisPointer._editBox._maxLength);

        tmpEdTxt.addEventListener('input', function () {
            if (this.value.length > this.maxLength) {
                this.value = this.value.slice(0, this.maxLength);
            }

            var editBox = thisPointer._editBox;
            if (editBox._delegate && editBox._delegate.editBoxTextChanged) {
                if (editBox._text.toLowerCase() !== this.value.toLowerCase()) {
                    editBox._text = this.value;
                    thisPointer._updateDomTextCases();
                    editBox._delegate.editBoxTextChanged(editBox, editBox._text);
                }
            }
        });

        tmpEdTxt.addEventListener('focus', function () {
            var editBox = thisPointer._editBox;
            thisPointer._hiddenLabels();

            this.style.fontSize = thisPointer._edFontSize + 'px';
            this.style.color = colorToHex(editBox._textColor);

            if (sys.isMobile) {
                thisPointer._onFocusOnMobile(editBox);
            }

            if (editBox._delegate && editBox._delegate.editBoxEditingDidBegin) {
                editBox._delegate.editBoxEditingDidBegin(editBox);
            }

        });
        tmpEdTxt.addEventListener('keypress', function (e: any) {
            var editBox = thisPointer._editBox;

            if (e.keyCode === KEY.enter) {
                e.stopPropagation();

                if (editBox._delegate && editBox._delegate.editBoxReturn) {
                    editBox._delegate.editBoxReturn(editBox);
                }
            }
        });
        tmpEdTxt.addEventListener('blur', function () {
            var editBox = thisPointer._editBox;
            editBox._text = this.value;
            thisPointer._updateDomTextCases();

            if (editBox._delegate && editBox._delegate.editBoxEditingDidEnd) {
                editBox._delegate.editBoxEditingDidEnd(editBox);
            }

            if (this.value === '') {
                this.style.fontSize = editBox._placeholderFontSize + 'px';
                this.style.color = colorToHex(editBox._placeholderColor);
            }

            thisPointer._endEditing();
        });

        this._addDomToGameContainer();
        return tmpEdTxt;
    };

    proto._createLabels = function () {
        var editBoxSize = this._editBox.getContentSize();
        if (!this._textLabel) {
            this._textLabel = new LabelTTF();
            this._textLabel.setAnchorPoint(p(0, 1));
            this._editBox.addChild(this._textLabel, 100);
        }

        if (!this._placeholderLabel) {
            this._placeholderLabel = new LabelTTF();
            this._placeholderLabel.setAnchorPoint(p(0, 1));
            this._placeholderLabel.setColor(color.GRAY);
            this._editBox.addChild(this._placeholderLabel, 100);
        }

        this._updateLabelPosition(editBoxSize);
    };

    proto._removeLabels = function () {
        if (!this._textLabel) return;

        this._editBox.removeChild(this._textLabel);
        this._textLabel = null;
    };

    proto._updateLabelPosition = function (editBoxSize: any) {
        if (!this._textLabel || !this._placeholderLabel) return;

        var labelContentSize = size(editBoxSize.width - LEFT_PADDING, editBoxSize.height);
        this._textLabel.setContentSize(labelContentSize);
        this._textLabel.setDimensions(labelContentSize);
        this._placeholderLabel.setLineHeight(editBoxSize.height);
        var placeholderLabelSize = this._placeholderLabel.getContentSize();

        if (this._editBox._editBoxInputMode === EDITBOX_INPUT_MODE_ANY) {
            this._textLabel.setPosition(LEFT_PADDING, editBoxSize.height);
            this._placeholderLabel.setPosition(LEFT_PADDING, editBoxSize.height);
            this._placeholderLabel.setVerticalAlignment(VERTICAL_TEXT_ALIGNMENT_TOP);
            this._textLabel.setVerticalAlignment(VERTICAL_TEXT_ALIGNMENT_TOP);
            // this._textLabel.enableWrapText(true);
        }
        else {
            // this._textLabel.enableWrapText(false);
            this._textLabel.setPosition(LEFT_PADDING, editBoxSize.height);
            this._placeholderLabel.setPosition(LEFT_PADDING, (editBoxSize.height + placeholderLabelSize.height) / 2);
            this._placeholderLabel.setVerticalAlignment(VERTICAL_TEXT_ALIGNMENT_CENTER);
            this._textLabel.setVerticalAlignment(VERTICAL_TEXT_ALIGNMENT_CENTER);
        }

    };

    proto.setLineHeight = function (lineHeight: any) {
        if (this._textLabel) {
            this._textLabel.setLineHeight(lineHeight);
        }
    };

    proto._hiddenLabels = function () {
        if (this._textLabel) {
            this._textLabel.setVisible(false);
        }

        if (this._placeholderLabel) {
            this._placeholderLabel.setVisible(false);
        }
    };

    proto._updateDomTextCases = function () {
        var inputFlag = this._editBox._editBoxInputFlag;
        if (inputFlag === EDITBOX_INPUT_FLAG_INITIAL_CAPS_ALL_CHARACTERS) {
            this._editBox._text = this._editBox._text.toUpperCase();
        }
        else if (inputFlag === EDITBOX_INPUT_FLAG_INITIAL_CAPS_WORD) {
            this._editBox._text = capitalize(this._editBox._text);
        }
        else if (inputFlag === EDITBOX_INPUT_FLAG_INITIAL_CAPS_SENTENCE) {
            this._editBox._text = capitalizeFirstLetter(this._editBox._text);
        }
    };

    proto._updateLabelStringStyle = function () {
        if (this._edTxt.type === 'password') {
            var passwordString = '';
            var len = this._editBox._text.length;
            for (var i = 0; i < len; ++i) {
                passwordString += '\u25CF';
            }
            if (this._textLabel) {
                this._textLabel.setString(passwordString);
            }
        } else {
            this._updateDomTextCases();
            if (this._textLabel) {
                this._textLabel.setString(this._editBox._text);
            }
        }
    };

    proto._showLabels = function () {
        this._hiddenLabels();
        if (this._edTxt.value === '') {
            if (this._placeholderLabel) {
                this._placeholderLabel.setVisible(true);
                this._placeholderLabel.setString(this._editBox._placeholderText);
            }
        }
        else {
            if (this._textLabel) {
                this._textLabel.setVisible(true);
                this._textLabel.setString(this._editBox._text);
            }
        }
        this._updateLabelStringStyle();
    };

    proto._beginEditing = function () {
        if (!this._editBox._alwaysOnTop) {
            if (this._edTxt.style.display === 'none') {
                this._edTxt.style.display = '';
                this._edTxt.focus();
            }
        }

        if (sys.isMobile && !this._editingMode) {
            // Pre adaptation and 
            this._beginEditingOnMobile(this._editBox);
        }
        this._editingMode = true;
    };

    proto._endEditing = function () {
        if (!this._editBox._alwaysOnTop) {
            this._edTxt.style.display = 'none';
        }
        this._showLabels();
        if (sys.isMobile && this._editingMode) {
            var self = this;
            // Delay end editing adaptation to ensure virtual keyboard is disapeared
            setTimeout(function () {
                self._endEditingOnMobile();
            }, TIMER_NAME);
        }
        this._editingMode = false;
    };

    proto._setFont = function (fontStyle: any) {
        var res = LabelTTF._fontStyleRE.exec(fontStyle);
        var textFontName = res[2];
        var textFontSize = parseInt(res[1]);
        if (res) {
            this.setFont(textFontName, textFontSize);
        }
    };

    proto.setFont = function (fontName: any, fontSize: any) {
        this._edFontName = fontName || this._edFontName;
        this._edFontSize = fontSize || this._edFontSize;
        this._updateDOMFontStyle();
    };

    proto.setFontName = function (fontName: any) {
        this._edFontName = fontName || this._edFontName;
        this._updateDOMFontStyle();
    };

    proto.setFontSize = function (fontSize: any) {
        this._edFontSize = fontSize || this._edFontSize;
        this._updateDOMFontStyle();
    };

    proto.setFontColor = function (color: any) {
        if (!this._edTxt) return;

        if (this._edTxt.value !== this._editBox._placeholderText) {
            this._edTxt.style.color = colorToHex(color);
        }
        if (this._textLabel) {
            this._textLabel.setColor(color);
        }
    };

    proto.setPlaceHolder = function (text: any) {
        this._placeholderLabel.setString(text);
    };

    proto.setMaxLength = function (maxLength: any) {
        if (!this._edTxt) return;
        this._edTxt.maxLength = maxLength;
    };

    proto._updateDOMPlaceholderFontStyle = function () {
        this._placeholderLabel.setFontName(this._editBox._placeholderFontName);
        this._placeholderLabel.setFontSize(this._editBox._placeholderFontSize);
    };

    proto.setPlaceholderFontColor = function (color: any) {
        this._placeholderLabel.setColor(color);
    };

    proto._updateDomInputType = function () {
        var inputMode = this._editBox._editBoxInputMode;
        if (inputMode === EDITBOX_INPUT_MODE_EMAILADDR) {
            this._edTxt.type = 'email';
        } else if (inputMode === EDITBOX_INPUT_MODE_DECIMAL ||
            inputMode === EDITBOX_INPUT_MODE_NUMERIC) {
            this._edTxt.type = 'number';
        } else if (inputMode === EDITBOX_INPUT_MODE_PHONENUMBER) {
            this._edTxt.type = 'number';
            this._edTxt.pattern = '[0-9]*';
        } else if (inputMode === EDITBOX_INPUT_MODE_URL) {
            this._edTxt.type = 'url';
        } else {
            this._edTxt.type = 'text';

            if (this._editBox._keyboardReturnType === KEYBOARD_RETURNTYPE_SEARCH) {
                this._edTxt.type = 'search';
            }
        }

        if (this._editBox._editBoxInputFlag === EDITBOX_INPUT_FLAG_PASSWORD) {
            this._edTxt.type = 'password';
        }
    };

    proto.setInputFlag = function (inputFlag: any) {
        if (!this._edTxt) return;

        this._updateDomInputType();

        this._edTxt.style.textTransform = 'none';

        if (inputFlag === EDITBOX_INPUT_FLAG_INITIAL_CAPS_ALL_CHARACTERS) {
            this._edTxt.style.textTransform = 'uppercase';
        }
        else if (inputFlag === EDITBOX_INPUT_FLAG_INITIAL_CAPS_WORD) {
            this._edTxt.style.textTransform = 'capitalize';
        }
        this._updateLabelStringStyle();
    };

    proto.setInputMode = function (inputMode: any) {
        if (inputMode === EDITBOX_INPUT_MODE_ANY) {
            this._createDomTextArea();
        }
        else {
            this._createDomInput();
        }

        this._updateDomInputType();
        var contentSize = this._node.getContentSize();
        this.updateSize(contentSize.width, contentSize.height);
    };

    proto.setString = function (text: any) {
        if (!this._edTxt) return;

        if (text !== null) {
            this._edTxt.value = text;

            if (text === '') {
                if (this._placeholderLabel) {
                    this._placeholderLabel.setString(this._editBox._placeholderText);
                    this._placeholderLabel.setColor(this._editBox._placeholderColor);
                }
                if (!this._editingMode) {
                    if (this._placeholderLabel) {
                        this._placeholderLabel.setVisible(true);
                    }

                    if (this._textLabel) {
                        this._textLabel.setVisible(false);
                    }
                }
            }
            else {
                this._edTxt.style.color = colorToHex(this._editBox._textColor);
                if (this._textLabel) {
                    this._textLabel.setColor(this._editBox._textColor);
                }
                if (!this._editingMode) {
                    if (this._placeholderLabel) {
                        this._placeholderLabel.setVisible(false);
                    }
                    if (this._textLabel) {
                        this._textLabel.setVisible(true);
                    }
                }

                this._updateLabelStringStyle();
            }
        }
    };

    proto._updateDOMFontStyle = function () {
        if (!this._edTxt) return;

        if (this._edTxt.value !== '') {
            this._edTxt.style.fontFamily = this._edFontName;
            this._edTxt.style.fontSize = this._edFontSize + 'px';
        }
        if (this._textLabel) {
            this._textLabel.setFontSize(this._edFontSize);
            this._textLabel.setFontName(this._edFontName);
        }
    };


    proto.updateSize = function (newWidth: any, newHeight: any) {
        var editboxDomNode = this._edTxt;
        if (!editboxDomNode) return;

        editboxDomNode.style['width'] = newWidth + 'px';
        editboxDomNode.style['height'] = newHeight + 'px';

        this._updateLabelPosition(size(newWidth, newHeight));
    };

    proto._addDomToGameContainer = function () {
        game.container.appendChild(this._edTxt);
    };

    proto._removeDomFromGameContainer = function () {
        var editBox = this._edTxt;
        if (editBox) {
            var hasChild = false;
            if ('contains' in game.container) {
                hasChild = game.container.contains(editBox);
            } else {
                hasChild = game.container.compareDocumentPosition(editBox) % 16 as any;
            }
            if (hasChild)
                game.container.removeChild(editBox);
        }
        this._edTxt = null;
    };

    proto.initializeRenderCmd = function (node: any) {
        this._editBox = node;

        //it's a dom node, may be assigned with Input or TextArea.
        this._edFontSize = 14;
        this._edFontName = 'Arial';
        this._textLabel = null;
        this._placeholderLabel = null;
        this._editingMode = false;
        
        this.__fullscreen = false;
        this.__autoResize = false;
        this.__rotateScreen = false;
        this.__orientationChanged = null;
    };

    //define the canvas render command
    EditBox.CanvasRenderCmd = function (node: any) {
        this._rootCtor(node);
        this.initializeRenderCmd(node);
    };

    var canvasRenderCmdProto = EditBox.CanvasRenderCmd.prototype = Object.create(Node.CanvasRenderCmd.prototype);

    inject(proto, canvasRenderCmdProto);
    canvasRenderCmdProto.constructor = EditBox.CanvasRenderCmd;

    canvasRenderCmdProto.transform = function (parentCmd: any, recursive: any) {
        this.originTransform(parentCmd, recursive);
        this.updateMatrix();
    };


    //define the webgl render command
    EditBox.WebGLRenderCmd = function (node: any) {
        this._rootCtor(node);
        this.initializeRenderCmd(node);
    };

    var webGLRenderCmdProto = EditBox.WebGLRenderCmd.prototype = Object.create(Node.WebGLRenderCmd.prototype);
    inject(proto, webGLRenderCmdProto);
    webGLRenderCmdProto.constructor = EditBox.WebGLRenderCmd;

    webGLRenderCmdProto.transform = function (parentCmd: any, recursive: any) {
        this.originTransform(parentCmd, recursive);
        this.updateMatrix();
    };

}(EditBox._polyfill));
