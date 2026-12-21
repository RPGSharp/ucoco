import { TextFieldTTF } from '../../../text-input/uTextFieldTTF.js'
import { LabelTTF } from '../../../core/labelttf/uLabelTTF.js'
import { rect } from '../../../core/cocoa/uGeometry.js'
import { size } from '../../../core/cocoa/uGeometry.js'
import { log } from '../../../components/uDebugger.js'
import { defineGetterSetter } from '../../../core/platform/uClass.js'
import { uUI } from '../system/CocosGUI.js'
/**
 * @ignore
 */
//it's a private class, it's a renderer of uUI.TextField.
uUI._TextFieldRenderer = TextFieldTTF.extend({
    _maxLengthEnabled: false,
    _maxLength: 0,
    _passwordEnabled: false,
    _passwordStyleText: "",
    _attachWithIME: false,
    _detachWithIME: false,
    _insertText: false,
    _deleteBackward: false,
    _className: "_TextFieldRenderer",

    ctor: function () {
        TextFieldTTF.prototype.ctor.call(this);
        this._maxLengthEnabled = false;
        this._maxLength = 0;
        this._passwordEnabled = false;
        this._passwordStyleText = "*";
        this._attachWithIME = false;
        this._detachWithIME = false;
        this._insertText = false;
        this._deleteBackward = false;
    },

    onEnter: function () {
        TextFieldTTF.prototype.onEnter.call(this);
        TextFieldTTF.prototype.setDelegate.call(this, this);
    },

    onTextFieldAttachWithIME: function (sender: any) {
        this.setAttachWithIME(true);
        return false;
    },

    onTextFieldInsertText: function (sender: any, text: any, len: any) {
        if (len === 1 && text === "\n")
            return false;

        this.setInsertText(true);
        return (this._maxLengthEnabled) && (TextFieldTTF.prototype.getCharCount.call(this) >= this._maxLength);
    },

    onTextFieldDeleteBackward: function (sender: any, delText: any, nLen: any) {
        this.setDeleteBackward(true);
        return false;
    },

    onTextFieldDetachWithIME: function (sender: any) {
        this.setDetachWithIME(true);
        return false;
    },

    insertText: function (text: any, len: any) {
        var input_text = text;

        if (text !== "\n"){
            if (this._maxLengthEnabled){
                var text_count = this.getString().length;
                if (text_count >= this._maxLength){
                    // password
                    if (this._passwordEnabled)
                        this.setPasswordText(this.getString());
                    return;
                }
            }
        }
        TextFieldTTF.prototype.insertText.call(this, input_text, len);

        // password
        if (this._passwordEnabled && TextFieldTTF.prototype.getCharCount.call(this) > 0)
            this.setPasswordText(this.getString());
    },

    deleteBackward: function () {
        TextFieldTTF.prototype.deleteBackward.call(this);

        if (TextFieldTTF.prototype.getCharCount.call(this) > 0 && this._passwordEnabled)
            this.setPasswordText(this._inputText);
    },

    openIME: function () {
        TextFieldTTF.prototype.attachWithIME.call(this);
    },

    closeIME: function () {
        TextFieldTTF.prototype.detachWithIME.call(this);
    },

    setMaxLengthEnabled: function (enable: any) {
        this._maxLengthEnabled = enable;
    },

    isMaxLengthEnabled: function () {
        return this._maxLengthEnabled;
    },

    setMaxLength: function (length: any) {
        this._maxLength = length;
    },

    getMaxLength: function () {
        return this._maxLength;
    },

    getCharCount: function () {
        return TextFieldTTF.prototype.getCharCount.call(this);
    },

    setPasswordEnabled: function (enable: any) {
        this._passwordEnabled = enable;
    },

    isPasswordEnabled: function () {
        return this._passwordEnabled;
    },

    setPasswordStyleText: function (styleText: any) {
        if (styleText.length > 1)
            return;
        var header = styleText.charCodeAt(0);
        if (header < 33 || header > 126)
            return;
        this._passwordStyleText = styleText;
    },

    setPasswordText: function (text: any) {
        var tempStr = "";
        var text_count = text.length;
        var max = text_count;

        if (this._maxLengthEnabled && text_count > this._maxLength)
            max = this._maxLength;

        for (var i = 0; i < max; ++i)
            tempStr += this._passwordStyleText;

        LabelTTF.prototype.setString.call(this, tempStr);
    },

    setAttachWithIME: function (attach: any) {
        this._attachWithIME = attach;
    },

    getAttachWithIME: function () {
        return this._attachWithIME;
    },

    setDetachWithIME: function (detach: any) {
        this._detachWithIME = detach;
    },

    getDetachWithIME: function () {
        return this._detachWithIME;
    },

    setInsertText: function (insert: any) {
        this._insertText = insert;
    },

    getInsertText: function () {
        return this._insertText;
    },

    setDeleteBackward: function (deleteBackward: any) {
        this._deleteBackward = deleteBackward;
    },

    getDeleteBackward: function () {
        return this._deleteBackward;
    },

    onDraw: function (sender: any) {
        return false;
    }
});

uUI._TextFieldRenderer.create = function (placeholder: any, fontName: any, fontSize: any) {
    var ret = new uUI._TextFieldRenderer();
    if (ret && ret.initWithString("", fontName, fontSize)) {
        if (placeholder)
            ret.setPlaceHolder(placeholder);
        return ret;
    }
    return null;
};

/**
 *
 * @class * @extends uUI.Widget
 *
 * @property string - - The content string of the label
 * @property placeHolder - - The place holder of the text field
 * @property font - - The text field font with a style string: e.g. "18px Verdana"
 * @property fontName - - The text field font name
 * @property fontSize - - The text field font size
 * @property maxLengthEnabled - - Indicate whether max length limit is enabled
 * @property maxLength - - The max length of the text field
 * @property passwordEnabled - - Indicate whether the text field is for entering password
 */
uUI.TextField = uUI.Widget.extend(/** @lends uUI.TextField# */{
    _textFieldRenderer: null,
    _touchWidth: 0,
    _touchHeight: 0,
    _useTouchArea: false,
    _textFieldEventListener: null,
    _textFieldEventSelector: null,
    _passwordStyleText: "",
    _textFieldRendererAdaptDirty: true,
    _fontName: "",
    _fontSize: 12,

    _ccEventCallback: null,

    /**
     * allocates and initializes a UITextField.
     * Constructor of uUI.TextField. override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param placeholder - * @param fontName - * @param fontSize - * @example
     * // example
     * var uiTextField = new uUI.TextField();
     */
    ctor: function (placeholder: any, fontName: any, fontSize: any) {
        uUI.Widget.prototype.ctor.call(this);
        this.setTouchEnabled(true);
        if (fontName)
            this.setFontName(fontName);
        if (fontSize)
            this.setFontSize(fontSize);
        if (placeholder)
            this.setPlaceHolder(placeholder);
    },

    /**
     * Calls parent class' onEnter and schedules update function.
     * @override
     */
    onEnter: function () {
        uUI.Widget.prototype.onEnter.call(this);
        this.scheduleUpdate();
    },

    _initRenderer: function () {
        this._textFieldRenderer = uUI._TextFieldRenderer.create("input words here", "Thonburi", 20);
        this.addProtectedChild(this._textFieldRenderer, uUI.TextField.RENDERER_ZORDER, -1);
    },

    /**
     * Sets touch size of uUI.TextField.
     * @param size - */
    setTouchSize: function (size: any) {
        this._touchWidth = size.width;
        this._touchHeight = size.height;
    },

    /**
     * Sets whether use touch area.
     * @param enable
     */
    setTouchAreaEnabled: function(enable: any){
        this._useTouchArea = enable;
    },

    /**
     * Checks a point if is in uUI.TextField's space
     * @param pt - * @returns {boolean}
     */
    hitTest: function(pt: any){
        if (this._useTouchArea) {
            var nsp = this.convertToNodeSpace(pt);
            var bb = rect(
                -this._touchWidth * this._anchorPoint.x,
                -this._touchHeight * this._anchorPoint.y,
                this._touchWidth, this._touchHeight
            );

            return ( nsp.x >= bb.x && nsp.x <= bb.x + bb.width &&
                nsp.y >= bb.y && nsp.y <= bb.y + bb.height );
        } else
            return uUI.Widget.prototype.hitTest.call(this, pt);
    },

    /**
     * Returns touch size of uUI.TextField.
     * @returns {Size}
     */
    getTouchSize: function () {
        return size(this._touchWidth, this._touchHeight);
    },

    /**
     *  Changes the string value of textField.
     * @deprecated since v3.0, please use setString instead.
     * @param text - */
    setText: function (text: any) {
        log("Please use the setString");
        this.setString(text);
    },

    /**
     *  Changes the string value of textField.
     * @param text - */
    setString: function (text: any) {
        if (text == null)
            return;

        text = String(text);
        if (this.isMaxLengthEnabled())
            text = text.substr(0, this.getMaxLength());
        if (this.isPasswordEnabled()) {
            this._textFieldRenderer.setPasswordText(text);
            this._textFieldRenderer.setString("");
            this._textFieldRenderer.insertText(text, text.length);
        } else
            this._textFieldRenderer.setString(text);
        this._textFieldRendererAdaptDirty = true;
        this._updateContentSizeWithTextureSize(this._textFieldRenderer.getContentSize());
    },

    /**
     * Sets the placeholder string. <br />
     * display this string if string equal "".
     * @param value - */
    setPlaceHolder: function (value: any) {
        this._textFieldRenderer.setPlaceHolder(value);
        this._textFieldRendererAdaptDirty = true;
        this._updateContentSizeWithTextureSize(this._textFieldRenderer.getContentSize());
    },

    /**
     * Returns the placeholder string.
     * @returns {String}
     */
    getPlaceHolder: function () {
        return this._textFieldRenderer.getPlaceHolder();
    },

    /**
     * Returns the color of uUI.TextField's place holder.
     * @returns {Color}
     */
    getPlaceHolderColor: function(){
        return this._textFieldRenderer.getPlaceHolderColor();
    },

    /**
     * Sets the place holder color to uUI.TextField.
     * @param color
     */
    setPlaceHolderColor: function(color: any){
        this._textFieldRenderer.setColorSpaceHolder(color);
    },

    /**
     * Sets the text color to uUI.TextField
     * @param textColor
     */
    setTextColor: function(textColor: any){
        this._textFieldRenderer.setTextColor(textColor);
    },

    /**
     * Sets font size for uUI.TextField.
     * @param size - */
    setFontSize: function (size: any) {
        this._textFieldRenderer.setFontSize(size);
        this._fontSize = size;
        this._textFieldRendererAdaptDirty = true;
        this._updateContentSizeWithTextureSize(this._textFieldRenderer.getContentSize());
    },

    /**
     * Gets font size of uUI.TextField.
     * @returns {Number} size
     */
    getFontSize: function () {
        return this._fontSize;
    },

    /**
     * Sets font name for uUI.TextField
     * @param name - */
    setFontName: function (name: any) {
        this._textFieldRenderer.setFontName(name);
        this._fontName = name;
        this._textFieldRendererAdaptDirty = true;
        this._updateContentSizeWithTextureSize(this._textFieldRenderer.getContentSize());
    },

    /**
     * Returns font name of uUI.TextField.
     * @returns {String} font name
     */
    getFontName: function () {
        return this._fontName;
    },

    /**
     * detach with IME
     */
    didNotSelectSelf: function () {
        this._textFieldRenderer.detachWithIME();
    },

    /**
     * Returns textField string value
     * @deprecated since v3.0, please use getString instead.
     * @returns {String}
     */
    getStringValue: function () {
        log("Please use the getString");
        return this.getString();
    },

    /**
     * Returns string value of uUI.TextField.
     * @returns {String}
     */
    getString: function () {
        return this._textFieldRenderer.getString();
    },

    /**
     * Returns the length of uUI.TextField.
     * @returns {Number}
     */
    getStringLength: function(){
        return this._textFieldRenderer.getStringLength();
    },

    /**
     * The touch began event callback handler.
     * @param touchPoint - */
    onTouchBegan: function (touchPoint: any, unusedEvent: any) {
        var self = this;
        var pass = uUI.Widget.prototype.onTouchBegan.call(self, touchPoint, unusedEvent);
        if (self._hit) {
            setTimeout(function(){
                self._textFieldRenderer.attachWithIME();
            }, 0);
        }else{
            setTimeout(function(){
                self._textFieldRenderer.detachWithIME();
            }, 0);
        }
        return pass;
    },

    /**
     * Sets Whether to open string length limit for uUI.TextField.
     * @param enable - */
    setMaxLengthEnabled: function (enable: any) {
        this._textFieldRenderer.setMaxLengthEnabled(enable);
    },

    /**
     * Returns Whether to open string length limit.
     * @returns {Boolean}
     */
    isMaxLengthEnabled: function () {
        return this._textFieldRenderer.isMaxLengthEnabled();
    },

    /**
     * Sets the max length of uUI.TextField. Only when you turn on the string length limit, it is valid.
     * @param length - */
    setMaxLength: function (length: any) {
        this._textFieldRenderer.setMaxLength(length);
        this.setString(this.getString());
    },

    /**
     * Returns the max length of uUI.TextField.
     * @returns {number} length
     */
    getMaxLength: function () {
        return this._textFieldRenderer.getMaxLength();
    },

    /**
     * Sets whether to open setting string as password character.
     * @param enable - */
    setPasswordEnabled: function (enable: any) {
        this._textFieldRenderer.setPasswordEnabled(enable);
    },

    /**
     * Returns whether to open setting string as password character.
     * @returns {Boolean}
     */
    isPasswordEnabled: function () {
        return this._textFieldRenderer.isPasswordEnabled();
    },

    /**
     * Sets the password style character, Only when you turn on setting string as password character, it is valid.
     * @param styleText
     */
    setPasswordStyleText: function(styleText: any){
        this._textFieldRenderer.setPasswordStyleText(styleText);
        this._passwordStyleText = styleText;

        this.setString(this.getString());
    },

    /**
     * Returns the password style character.
     * @returns {String}
     */
    getPasswordStyleText: function () {
        return this._passwordStyleText;
    },

    update: function (dt: any) {
        if (this.getDetachWithIME()) {
            this._detachWithIMEEvent();
            this.setDetachWithIME(false);
        }
        if (this.getAttachWithIME()) {
            this._attachWithIMEEvent();
            this.setAttachWithIME(false);
        }
        if (this.getInsertText()) {
            this._textFieldRendererAdaptDirty = true;
            this._updateContentSizeWithTextureSize(this._textFieldRenderer.getContentSize());

            this._insertTextEvent();
            this.setInsertText(false);
        }
        if (this.getDeleteBackward()) {
            this._textFieldRendererAdaptDirty = true;
            this._updateContentSizeWithTextureSize(this._textFieldRenderer.getContentSize());

            this._deleteBackwardEvent();
            this.setDeleteBackward(false);
        }
    },

    /**
     * Returns whether attach with IME.
     * @returns {Boolean}
     */
    getAttachWithIME: function () {
        return this._textFieldRenderer.getAttachWithIME();
    },

    /**
     * Sets attach with IME.
     * @param attach - */
    setAttachWithIME: function (attach: any) {
        this._textFieldRenderer.setAttachWithIME(attach);
    },

    /**
     * Returns whether detach with IME.
     * @returns {Boolean}
     */
    getDetachWithIME: function () {
        return this._textFieldRenderer.getDetachWithIME();
    },

    /**
     * Sets detach with IME.
     * @param detach - */
    setDetachWithIME: function (detach: any) {
        this._textFieldRenderer.setDetachWithIME(detach);
    },

    /**
     * Returns insertText string of uUI.TextField.
     * @returns {String}
     */
    getInsertText: function () {
        return this._textFieldRenderer.getInsertText();
    },

    /**
     * Sets insertText string to uUI.TextField.
     * @param insertText - */
    setInsertText: function (insertText: any) {
        this._textFieldRenderer.setInsertText(insertText);
    },

    /**
     * Returns the delete backward of uUI.TextField.
     * @returns {Boolean}
     */
    getDeleteBackward: function () {
        return this._textFieldRenderer.getDeleteBackward();
    },

    /**
     * Sets the delete backward of uUI.TextField.
     * @param deleteBackward - */
    setDeleteBackward: function (deleteBackward: any) {
        this._textFieldRenderer.setDeleteBackward(deleteBackward);
    },

    _attachWithIMEEvent: function () {
        if(this._textFieldEventSelector){
            if (this._textFieldEventListener)
                this._textFieldEventSelector.call(this._textFieldEventListener, this, uUI.TextField.EVENT_ATTACH_WITH_IME);
            else
                this._textFieldEventSelector(this, uUI.TextField.EVENT_ATTACH_WITH_IME);
        }
        if (this._ccEventCallback){
            this._ccEventCallback(this, uUI.TextField.EVENT_ATTACH_WITH_IME);
        }
    },

    _detachWithIMEEvent: function () {
        if(this._textFieldEventSelector){
            if (this._textFieldEventListener)
                this._textFieldEventSelector.call(this._textFieldEventListener, this, uUI.TextField.EVENT_DETACH_WITH_IME);
            else
                this._textFieldEventSelector(this, uUI.TextField.EVENT_DETACH_WITH_IME);
        }
        if (this._ccEventCallback)
            this._ccEventCallback(this, uUI.TextField.EVENT_DETACH_WITH_IME);
    },

    _insertTextEvent: function () {
        if(this._textFieldEventSelector){
            if (this._textFieldEventListener)
                this._textFieldEventSelector.call(this._textFieldEventListener, this, uUI.TextField.EVENT_INSERT_TEXT);
            else
                this._textFieldEventSelector(this, uUI.TextField.EVENT_INSERT_TEXT);          //eventCallback
        }
        if (this._ccEventCallback)
            this._ccEventCallback(this, uUI.TextField.EVENT_INSERT_TEXT);
    },

    _deleteBackwardEvent: function () {
        if(this._textFieldEventSelector){
            if (this._textFieldEventListener)
                this._textFieldEventSelector.call(this._textFieldEventListener, this, uUI.TextField.EVENT_DELETE_BACKWARD);
            else
                this._textFieldEventSelector(this, uUI.TextField.EVENT_DELETE_BACKWARD);         //eventCallback
        }
        if (this._ccEventCallback)
            this._ccEventCallback(this, uUI.TextField.EVENT_DELETE_BACKWARD);
    },

    /**
     * Adds event listener to cuci.TextField.
     * @param {Object} [target=]
     * @param selector - * @deprecated since v3.0, please use addEventListener instead.
     */
    addEventListenerTextField: function (selector: any, target: any) {
        this.addEventListener(selector, target);
    },

    /**
     * Adds event listener callback.
     * @param {Object} [target=]
     * @param selector - */
    addEventListener: function(selector: any, target: any){
        this._textFieldEventSelector = selector;        //when target is undefined, _textFieldEventSelector is ccEventCallback.
        this._textFieldEventListener = target;
    },

    _onSizeChanged: function () {
        uUI.Widget.prototype._onSizeChanged.call(this);
        this._textFieldRendererAdaptDirty = true;
    },

    _adaptRenderers: function(){
        if (this._textFieldRendererAdaptDirty) {
            this._textfieldRendererScaleChangedWithSize();
            this._textFieldRendererAdaptDirty = false;
        }
    },

    _textfieldRendererScaleChangedWithSize: function () {
        if (!this._ignoreSize)
            this._textFieldRenderer.setDimensions(this._contentSize);
        this._textFieldRenderer.setPosition(this._contentSize.width / 2, this._contentSize.height / 2);
    },

    //@since v3.3
    getAutoRenderSize: function(){
        var virtualSize = this._textFieldRenderer.getContentSize();
        if (!this._ignoreSize) {
            this._textFieldRenderer.setDimensions(0, 0);
            virtualSize = this._textFieldRenderer.getContentSize();
            this._textFieldRenderer.setDimensions(this._contentSize.width, this._contentSize.height);
        }
        return virtualSize;
    },

    /**
     * Returns the uUI.TextField's content size.
     * @returns {Size}
     */
    getVirtualRendererSize: function(){
        return this._textFieldRenderer.getContentSize();
    },

    /**
     * Returns the renderer of uUI.TextField.
     * @returns {Node}
     */
    getVirtualRenderer: function () {
        return this._textFieldRenderer;
    },

    /**
     * Returns the "class name" of uUI.TextField.
     * @returns {string}
     */
    getDescription: function () {
        return "TextField";
    },

    /**
     * Open keyboard and receive input text.
     * @returns {Boolean}
     */
    attachWithIME: function () {
        this._textFieldRenderer.attachWithIME();
    },

    _createCloneInstance: function () {
        return new uUI.TextField();
    },

    _copySpecialProperties: function (textField: any) {
        this.setString(textField._textFieldRenderer.getString());
        this.setPlaceHolder(textField.getString());
        this.setFontSize(textField._textFieldRenderer.getFontSize());
        this.setFontName(textField._textFieldRenderer.getFontName());
        this.setMaxLengthEnabled(textField.isMaxLengthEnabled());
        this.setMaxLength(textField.getMaxLength());
        this.setPasswordEnabled(textField.isPasswordEnabled());
        this.setPasswordStyleText(textField._passwordStyleText);
        this.setAttachWithIME(textField.getAttachWithIME());
        this.setDetachWithIME(textField.getDetachWithIME());
        this.setInsertText(textField.getInsertText());
        this.setDeleteBackward(textField.getDeleteBackward());
        this._ccEventCallback = textField._ccEventCallback;
        this._textFieldEventListener = textField._textFieldEventListener;
        this._textFieldEventSelector = textField._textFieldEventSelector;
    },

    /**
     * Sets the text area size to uUI.TextField.
     * @param size - */
    setTextAreaSize: function(size: any){
        this.setContentSize(size);
    },

    /**
     * Sets the text horizontal alignment of uUI.TextField.
     * @param alignment
     */
    setTextHorizontalAlignment: function(alignment: any){
        this._textFieldRenderer.setHorizontalAlignment(alignment);
    },

    /**
     * Sets the text vertical alignment of uUI.TextField.
     * @param alignment
     */
    setTextVerticalAlignment: function(alignment: any){
        this._textFieldRenderer.setVerticalAlignment(alignment);
    },
    _setFont: function (font: any) {
        this._textFieldRenderer._setFont(font);
        this._textFieldRendererAdaptDirty = true;
    },

    _getFont: function () {
        return this._textFieldRenderer._getFont();
    },

    _changePosition: function(){
        this._adaptRenderers();
    }
});

/**
 * Creates a uUI.TextField.
 * @deprecated since v3.0, please use new uUI.TextField() instead.
 * @param placeholder - * @param fontName - * @param fontSize - * @returns {uUI.TextField}
 */
uUI.TextField.create = function(placeholder: any, fontName: any, fontSize: any){
    return new uUI.TextField(placeholder, fontName, fontSize);
};

var _p = uUI.TextField.prototype;

// Extended properties
/** @expose */
_p.string;
defineGetterSetter(_p, "string", _p.getString, _p.setString);
/** @expose */
_p.placeHolder;
defineGetterSetter(_p, "placeHolder", _p.getPlaceHolder, _p.setPlaceHolder);
/** @expose */
_p.font;
defineGetterSetter(_p, "font", _p._getFont, _p._setFont);
/** @expose */
_p.fontSize;
defineGetterSetter(_p, "fontSize", _p.getFontSize, _p.setFontSize);
/** @expose */
_p.fontName;
defineGetterSetter(_p, "fontName", _p.getFontName, _p.setFontName);
/** @expose */
_p.maxLengthEnabled;
defineGetterSetter(_p, "maxLengthEnabled", _p.isMaxLengthEnabled, _p.setMaxLengthEnabled);
/** @expose */
_p.maxLength;
defineGetterSetter(_p, "maxLength", _p.getMaxLength, _p.setMaxLength);
/** @expose */
_p.passwordEnabled;
defineGetterSetter(_p, "passwordEnabled", _p.isPasswordEnabled, _p.setPasswordEnabled);

_p = null;

// Constants
//TextField event
/**
 * The attach with IME event flag of uUI.TextField
 * @constant
 * @type {number}
 */
uUI.TextField.EVENT_ATTACH_WITH_IME = 0;
/**
 * The detach with IME event flag of uUI.TextField
 * @constant
 * @type {number}
 */
uUI.TextField.EVENT_DETACH_WITH_IME = 1;
/**
 * The insert text event flag of uUI.TextField
 * @constant
 * @type {number}
 */
uUI.TextField.EVENT_INSERT_TEXT = 2;
/**
 * The delete backward event flag of uUI.TextField
 * @constant
 * @type {number}
 */
uUI.TextField.EVENT_DELETE_BACKWARD = 3;

/**
 * The zOrder value of uUI.TextField's renderer.
 * @constant
 * @type {number}
 */
uUI.TextField.RENDERER_ZORDER = -1;