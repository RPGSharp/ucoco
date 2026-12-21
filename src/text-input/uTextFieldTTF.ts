export let TextFieldDelegate: any
export let TextFieldTTF: any
import { Class } from '../core/platform/uClass.js'
import { LabelTTF } from '../core/labelttf/uLabelTTF.js'
import { color } from '../core/platform/uTypes.js'
import { imeDispatcher } from './uIMEDispatcher.js'
import { isUndefined } from '../components/uBoot.js'
import { _renderType } from '../components/uBoot.js'
import { game } from '../components/uBoot.js'
import { _renderContext } from '../components/uBoot.js'
import { defineGetterSetter } from '../core/platform/uClass.js'
/**
 * Text field delegate
 * @class * @extends Class
 */
TextFieldDelegate = Class.extend(/** @lends TextFieldDelegate# */{
    /**
     * If the sender doesn't want to attach with IME, return true;
     * @param sender - * @returns {Boolean}
     */
    onTextFieldAttachWithIME: function (sender: any) {
        return false;
    },

    /**
     * If the sender doesn't want to detach with IME, return true;
     * @param sender - * @returns {Boolean}
     */
    onTextFieldDetachWithIME: function (sender: any) {
        return false;
    },

    /**
     * If the sender doesn't want to insert the text, return true;
     * @param sender - * @param text - * @param len - * @returns {Boolean}
     */
    onTextFieldInsertText: function (sender: any, text: any, len: any) {
        return false
    },

    /**
     * If the sender doesn't want to delete the delText, return true;
     * @param sender - * @param delText - * @param len - * @returns {Boolean}
     */
    onTextFieldDeleteBackward: function (sender: any, delText: any, len: any) {
        return false;
    },

    /**
     * If doesn't want draw sender as default, return true.
     * @param sender - * @returns {Boolean}
     */
    onDraw: function (sender: any) {
        return false;
    }
});

/**
 * A simple text input field with TTF font.
 * @class * @extends LabelTTF
 *
 * @property delegate - - Delegate
 * @property charCount - - <@readonly> Characators count
 * @property placeHolder - - Place holder for the field
 * @property colorSpaceHolder - *
 * @param placeholder - * @param dimensions - * @param alignment - * @param fontName - * @param fontSize - *
 * @example
 * //example
 * // When five parameters
 * var textField = new TextFieldTTF("<click here for input>", size(100,50), TEXT_ALIGNMENT_LEFT,"Arial", 32);
 * // When three parameters
 * var textField = new TextFieldTTF("<click here for input>", "Arial", 32);
 */
TextFieldTTF = LabelTTF.extend(/** @lends TextFieldTTF# */{
    delegate: null,
    colorSpaceHolder: null,

    _colorText: null,
    _lens: null,
    _inputText: "",
    _placeHolder: "",
    _charCount: 0,
    _className: "TextFieldTTF",

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
     * creates a TextFieldTTF from a fontName, alignment, dimension and font size.
     * @param placeholder - * @param dimensions - * @param alignment - * @param fontName - * @param fontSize - */
    ctor: function (placeholder: any, dimensions: any, alignment: any, fontName: any, fontSize: any) {
        this.colorSpaceHolder = color(127, 127, 127);
        this._colorText = color(255, 255, 255, 255);
        LabelTTF.prototype.ctor.call(this);

        if (fontSize !== undefined) {
            this.initWithPlaceHolder("", dimensions, alignment, fontName, fontSize);
            if (placeholder)
                this.setPlaceHolder(placeholder);
        } else if (fontName === undefined && alignment !== undefined) {
            this.initWithString("", arguments[1], arguments[2]);
            if (placeholder)
                this.setPlaceHolder(placeholder);
        }
    },

    onEnter: function () {
        LabelTTF.prototype.onEnter.call(this);
        imeDispatcher.addDelegate(this);
    },

    onExit: function () {
        LabelTTF.prototype.onExit.call(this);
        imeDispatcher.removeDelegate(this);
    },

    /**
     * Gets the delegate.
     * @returns {Node}
     */
    getDelegate: function () {
        return this.delegate;
    },

    /**
     * Set the delegate.
     * @param value - */
    setDelegate: function (value: any) {
        this.delegate = value;
    },

    /**
     * Gets the char count.
     * @returns {Number}
     */
    getCharCount: function () {
        return this._charCount;
    },

    /**
     * Returns the color of space holder.
     * @returns {Color}
     */
    getColorSpaceHolder: function () {
        return color(this.colorSpaceHolder);
    },

    /**
     * Sets the color of space holder.
     * @param value - */
    setColorSpaceHolder: function (value: any) {
        this.colorSpaceHolder.r = value.r;
        this.colorSpaceHolder.g = value.g;
        this.colorSpaceHolder.b = value.b;
        this.colorSpaceHolder.a = isUndefined(value.a) ? 255 : value.a;
        if (!this._inputText.length)
            this.setColor(this.colorSpaceHolder);
    },

    /**
     * Sets the color of TextFieldTTF's text.
     * @param textColor - */
    setTextColor: function (textColor: any) {
        this._colorText.r = textColor.r;
        this._colorText.g = textColor.g;
        this._colorText.b = textColor.b;
        this._colorText.a = isUndefined(textColor.a) ? 255 : textColor.a;
        if (this._inputText.length)
            this.setColor(this._colorText);
    },

    /**
     * Initializes the TextFieldTTF with a font name, alignment, dimension and font size
     * @param placeholder - * @param dimensions - * @param alignment - * @param fontName - * @param fontSize - * @returns {Boolean}
     * @example
     * //example
     * var  textField = new TextFieldTTF();
     * // When five parameters
     * textField.initWithPlaceHolder("<click here for input>", size(100,50), TEXT_ALIGNMENT_LEFT,"Arial", 32);
     * // When three parameters
     * textField.initWithPlaceHolder("<click here for input>", "Arial", 32);
     */
    initWithPlaceHolder: function (placeholder: any, dimensions: any, alignment: any, fontName: any, fontSize: any) {
        switch (arguments.length) {
            case 5:
                if (placeholder)
                    this.setPlaceHolder(placeholder);
                return this.initWithString(this._placeHolder, fontName, fontSize, dimensions, alignment);
                break;
            case 3:
                if (placeholder)
                    this.setPlaceHolder(placeholder);
                return this.initWithString(this._placeHolder, arguments[1], arguments[2]);
                break;
            default:
                throw new Error("Argument must be non-nil ");
                break;
        }
    },

    /**
     * Input text property
     * @param text - */
    setString: function (text: any) {
        text = String(text);
        this._inputText = text || "";

        // if there is no input text, display placeholder instead
        if (!this._inputText.length) {
            LabelTTF.prototype.setString.call(this, this._placeHolder);
            this.setColor(this.colorSpaceHolder);
        } else {
            LabelTTF.prototype.setString.call(this, this._inputText);
            this.setColor(this._colorText);
        }
        if (_renderType === game.RENDER_TYPE_CANVAS)
            this._renderCmd._updateTexture();
        this._charCount = this._inputText.length;
    },

    /**
     * Gets the string
     * @returns {String}
     */
    getString: function () {
        return this._inputText;
    },

    /**
     * Set the place holder. <br />
     * display this string if string equal "".
     * @param text - */
    setPlaceHolder: function (text: any) {
        this._placeHolder = text || "";
        if (!this._inputText.length) {
            LabelTTF.prototype.setString.call(this, this._placeHolder);
            this.setColor(this.colorSpaceHolder);
        }
    },

    /**
     * Gets the place holder. <br />
     * default display string.
     * @returns {String}
     */
    getPlaceHolder: function () {
        return this._placeHolder;
    },

    /**
     * Render function using the canvas 2d context or WebGL context, internal usage only, please do not call this function.
     * @param ctx - The render context
     */
    draw: function (ctx: any) {
        //console.log("size",this._contentSize);
        var context = ctx || _renderContext;
        if (this.delegate && this.delegate.onDraw(this))
            return;

        LabelTTF.prototype.draw.call(this, context);
    },

    //////////////////////////////////////////////////////////////////////////
    // CCIMEDelegate interface
    //////////////////////////////////////////////////////////////////////////
    /**
     * Open keyboard and receive input text.
     * @returns {Boolean}
     */
    attachWithIME: function () {
        return imeDispatcher.attachDelegateWithIME(this);
    },

    /**
     * End text input  and close keyboard.
     * @returns {Boolean}
     */
    detachWithIME: function () {
        return imeDispatcher.detachDelegateWithIME(this);
    },

    /**
     * Return whether to allow attach with IME.
     * @returns {Boolean}
     */
    canAttachWithIME: function () {
        return (this.delegate) ? (!this.delegate.onTextFieldAttachWithIME(this)) : true;
    },

    /**
     * When the delegate detach with IME, this method call by CCIMEDispatcher.
     */
    didAttachWithIME: function () {
    },

    /**
     * Return whether to allow detach with IME.
     * @returns {Boolean}
     */
    canDetachWithIME: function () {
        return (this.delegate) ? (!this.delegate.onTextFieldDetachWithIME(this)) : true;
    },

    /**
     * When the delegate detach with IME, this method call by CCIMEDispatcher.
     */
    didDetachWithIME: function () {
    },

    /**
     * Delete backward
     */
    deleteBackward: function () {
        var strLen = this._inputText.length;
        if (strLen === 0)
            return;

        // get the delete byte number
        var deleteLen = 1;    // default, erase 1 byte

        if (this.delegate && this.delegate.onTextFieldDeleteBackward(this, this._inputText[strLen - deleteLen], deleteLen)) {
            // delegate don't want delete backward
            return;
        }

        // if delete all text, show space holder string
        if (strLen <= deleteLen) {
            this._inputText = "";
            this._charCount = 0;
            LabelTTF.prototype.setString.call(this, this._placeHolder);
            this.setColor(this.colorSpaceHolder);
            return;
        }

        // set new input text
        this.string = this._inputText.substring(0, strLen - deleteLen);
    },

    /**
     *  Remove delegate
     */
    removeDelegate: function () {
        imeDispatcher.removeDelegate(this);
    },

    _tipMessage: "please enter your word:",
    /**
     * Sets the input tip message to show on mobile browser.  (mobile Web only)
     * @param tipMessage - */
    setTipMessage: function (tipMessage: any) {
        if (tipMessage == null)
            return;
        this._tipMessage = tipMessage;
    },

    /**
     * Gets the input tip message to show on mobile browser.   (mobile Web only)
     * @returns {string}
     */
    getTipMessage: function () {
        return this._tipMessage;
    },

    /**
     * Append the text. <br />
     * Input the character.
     * @param text - * @param len - */
    insertText: function (text: any, len: any) {
        var sInsert = text;

        // insert \n means input end
        var pos = sInsert.indexOf('\n');
        if (pos > -1) {
            sInsert = sInsert.substring(0, pos);
        }

        if (sInsert.length > 0) {
            if (this.delegate && this.delegate.onTextFieldInsertText(this, sInsert, sInsert.length)) {
                // delegate doesn't want insert text
                return;
            }

            var sText = this._inputText + sInsert;
            this._charCount = sText.length;
            this.string = sText;
        }

        if (pos === -1)
            return;

        // '\n' has inserted,  let delegate process first
        if (this.delegate && this.delegate.onTextFieldInsertText(this, "\n", 1))
            return;

        // if delegate hasn't process, detach with ime as default
        this.detachWithIME();
    },

    /**
     * Gets the input text.
     * @returns {String}
     */
    getContentText: function () {
        return this._inputText;
    },

    //////////////////////////////////////////////////////////////////////////
    // keyboard show/hide notification
    //////////////////////////////////////////////////////////////////////////
    keyboardWillShow: function (info: any) {
    },
    keyboardDidShow: function (info: any) {
    },
    keyboardWillHide: function (info: any) {
    },
    keyboardDidHide: function (info: any) {
    }
});

var _p = TextFieldTTF.prototype;

// Extended properties
/** @expose */
_p.charCount;
defineGetterSetter(_p, "charCount", _p.getCharCount);
/** @expose */
_p.placeHolder;
defineGetterSetter(_p, "placeHolder", _p.getPlaceHolder, _p.setPlaceHolder);

/**
 * Please use new TextFieldTTF instead. <br />
 * Creates a TextFieldTTF from a fontName, alignment, dimension and font size.
 * @deprecated since v3.0 Please use new TextFieldTTF instead.
 * @param placeholder - * @param dimensions - * @param alignment - * @param fontName - * @param fontSize - * @returns {TextFieldTTF|Null}
 */
TextFieldTTF.create = function (placeholder: any, dimensions: any, alignment: any, fontName: any, fontSize: any) {
    return new TextFieldTTF(placeholder, dimensions, alignment, fontName, fontSize);
};

