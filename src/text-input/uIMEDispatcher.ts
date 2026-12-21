export let IMEKeyboardNotificationInfo: any
export let IMEDelegate: any
export let IMEDispatcher: any
export let imeDispatcher: any
import { rect } from '../core/cocoa/uGeometry.js'
import { Class } from '../core/platform/uClass.js'
import { p } from '../core/cocoa/uGeometry.js'
import { sys } from '../components/uBoot.js'
import { $ } from '../core/platform/MiniFramework.js'
import { $new } from '../core/platform/MiniFramework.js'
import { KEY } from '../core/platform/uCommon.js'
import { _canvas } from '../components/uBoot.js'
import { arrayRemoveObject } from '../core/platform/uMacro.js'
/**
 * IME Keyboard Notification Info structure
 * @param begin - the soft keyboard rectangle when animatin begin
 * @param end - the soft keyboard rectangle when animatin end
 * @param duration - the soft keyboard animation duration
 */
IMEKeyboardNotificationInfo = function (this: any, begin: any, end: any, duration: any) {
    this.begin = begin || rect(0, 0, 0, 0);
    this.end = end || rect(0, 0, 0, 0);
    this.duration = duration || 0;
};

/**
 * Input method editor delegate.
 * @class * @extends Class
 */
IMEDelegate = Class.extend(/** @lends IMEDelegate# */{
    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     */
    ctor: function () {
        imeDispatcher.addDelegate(this);
    },
    /**
     * Remove delegate
     */
    removeDelegate: function () {
        imeDispatcher.removeDelegate(this);
    },
    /**
     * Remove delegate
     * @returns {Boolean}
     */
    attachWithIME: function () {
        return imeDispatcher.attachDelegateWithIME(this);
    },
    /**
     * Detach with IME
     * @returns {Boolean}
     */
    detachWithIME: function () {
        return imeDispatcher.detachDelegateWithIME(this);
    },

    /**
     * Decide the delegate instance is ready for receive ime message or not.<br />
     * Called by CCIMEDispatcher.
     * @returns {Boolean}
     */
    canAttachWithIME: function () {
        return false;
    },

    /**
     * When the delegate detach with IME, this method call by CCIMEDispatcher.
     */
    didAttachWithIME: function () {
    },

    /**
     * Decide the delegate instance can stop receive ime message or not.
     * @returns {Boolean}
     */
    canDetachWithIME: function () {
        return false;
    },

    /**
     * When the delegate detach with IME, this method call by CCIMEDispatcher.
     */
    didDetachWithIME: function () {
    },

    /**
     * Called by CCIMEDispatcher when some text input from IME.
     */
    insertText: function (text: any, len: any) {
    },

    /**
     * Called by CCIMEDispatcher when user clicked the backward key.
     */
    deleteBackward: function () {
    },

    /**
     * Called by CCIMEDispatcher for get text which delegate already has.
     * @returns {String}
     */
    getContentText: function () {
        return "";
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

/**
 * imeDispatcher is a singleton object which manage input message dispatching.
 * @class * @name imeDispatcher
 */
IMEDispatcher = Class.extend(/**  @lends imeDispatcher# */{
    _domInputControl: null,
    impl: null,
    _currentInputString: "",
    _lastClickPosition: null,
    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     */
    ctor: function () {
        this.impl = new IMEDispatcher.Impl();
        this._lastClickPosition = p(0, 0);
    },

    init: function () {
        if (sys.isMobile)
            return;
        this._domInputControl = $("#imeDispatcherInput");
        if (!this._domInputControl) {
            this._domInputControl = $new("input");
            this._domInputControl.setAttribute("type", "text");
            this._domInputControl.setAttribute("id", "imeDispatcherInput");
            this._domInputControl.resize(0.0, 0.0);
            this._domInputControl.translates(0, 0);
            this._domInputControl.style.opacity = "0";
            //this._domInputControl.style.filter = "alpha(opacity = 0)";
            this._domInputControl.style.fontSize = "1px";
            this._domInputControl.setAttribute('tabindex', 2);
            this._domInputControl.style.position = "absolute";
            this._domInputControl.style.top = 0;
            this._domInputControl.style.left = 0;
            document.body.appendChild(this._domInputControl);
        }
        var selfPointer = this;
        //add event listener
        this._domInputControl.addEventListener("input", function () {
            selfPointer._processDomInputString(selfPointer._domInputControl.value);
        }, false);
        this._domInputControl.addEventListener("keydown", function (e: any) {
            // ignore tab key
            if (e.keyCode === KEY.tab) {
                e.stopPropagation();
                e.preventDefault();
            } else if (e.keyCode === KEY.enter) {
                selfPointer.dispatchInsertText("\n", 1);
                e.stopPropagation();
                e.preventDefault();
            }
        }, false);

        if (/msie/i.test(navigator.userAgent)) {
            this._domInputControl.addEventListener("keyup", function (e: any) {
                if (e.keyCode === KEY.backspace) {
                    selfPointer._processDomInputString(selfPointer._domInputControl.value);
                }
            }, false);
        }

        window.addEventListener('mousedown', function (event: any) {
            var tx = event.pageX || 0;
            var ty = event.pageY || 0;

            selfPointer._lastClickPosition.x = tx;
            selfPointer._lastClickPosition.y = ty;
        }, false);
    },

    _processDomInputString: function (text: any) {
        var i: any, startPos: any;
        var len = this._currentInputString.length < text.length ? this._currentInputString.length : text.length;
        for (startPos = 0; startPos < len; startPos++) {
            if (text[startPos] !== this._currentInputString[startPos])
                break;
        }
        var delTimes = this._currentInputString.length - startPos;
        var insTimes = text.length - startPos;
        for (i = 0; i < delTimes; i++)
            this.dispatchDeleteBackward();

        for (i = 0; i < insTimes; i++)
            this.dispatchInsertText(text[startPos + i], 1);

        this._currentInputString = text;
    },

    /**
     * Dispatch the input text from ime
     * @param text - * @param len - */
    dispatchInsertText: function (text: any, len: any) {
        if (!this.impl || !text || len <= 0)
            return;

        // there is no delegate attach with ime
        if (!this.impl._delegateWithIme)
            return;

        this.impl._delegateWithIme.insertText(text, len);
    },

    /**
     * Dispatch the delete backward operation
     */
    dispatchDeleteBackward: function () {
        if (!this.impl) {
            return;
        }

        // there is no delegate attach with ime
        if (!this.impl._delegateWithIme)
            return;

        this.impl._delegateWithIme.deleteBackward();
    },

    /**
     * Get the content text, which current CCIMEDelegate which attached with IME has.
     * @returns {String}
     */
    getContentText: function () {
        if (this.impl && this.impl._delegateWithIme) {
            var pszContentText = this.impl._delegateWithIme.getContentText();
            return (pszContentText) ? pszContentText : "";
        }
        return "";
    },

    /**
     * Dispatch keyboard notification
     * @param info - */
    dispatchKeyboardWillShow: function (info: any) {
        if (this.impl) {
            for (var i = 0; i < this.impl._delegateList.length; i++) {
                var delegate = this.impl._delegateList[i];
                if (delegate) {
                    delegate.keyboardWillShow(info);
                }
            }
        }
    },

    /**
     * Dispatch keyboard notification
     * @param info - */
    dispatchKeyboardDidShow: function (info: any) {
        if (this.impl) {
            for (var i = 0; i < this.impl._delegateList.length; i++) {
                var delegate = this.impl._delegateList[i];
                if (delegate)
                    delegate.keyboardDidShow(info);
            }
        }
    },

    /**
     * Dispatch keyboard notification
     * @param info - */
    dispatchKeyboardWillHide: function (info: any) {
        if (this.impl) {
            for (var i = 0; i < this.impl._delegateList.length; i++) {
                var delegate = this.impl._delegateList[i];
                if (delegate) {
                    delegate.keyboardWillHide(info);
                }
            }
        }
    },

    /**
     * Dispatch keyboard notification
     * @param info - */
    dispatchKeyboardDidHide: function (info: any) {
        if (this.impl) {
            for (var i = 0; i < this.impl._delegateList.length; i++) {
                var delegate = this.impl._delegateList[i];
                if (delegate) {
                    delegate.keyboardDidHide(info);
                }
            }
        }
    },

    /**
     * Add delegate to concern ime msg
     * @param delegate - * @example
     * //example
     * imeDispatcher.addDelegate(this);
     */
    addDelegate: function (delegate: any) {
        if (!delegate || !this.impl)
            return;

        if (this.impl._delegateList.indexOf(delegate) > -1) {
            // delegate already in list
            return;
        }
        this.impl._delegateList.splice(0, 0, delegate);
    },

    /**
     * Attach the pDeleate with ime.
     * @param delegate - * @returns {Boolean} If the old delegate can detattach with ime and the new delegate can attach with ime, return true, otherwise return false.
     * @example
     * //example
     * var ret = imeDispatcher.attachDelegateWithIME(this);
     */
    attachDelegateWithIME: function (delegate: any) {
        if (!this.impl || !delegate)
            return false;

        // if delegate is not in delegate list, return
        if (this.impl._delegateList.indexOf(delegate) === -1)
            return false;

        if (this.impl._delegateWithIme) {
            // if old delegate canDetachWithIME return false
            // or delegate canAttachWithIME return false,
            // do nothing.
            if (!this.impl._delegateWithIme.canDetachWithIME()
                || !delegate.canAttachWithIME())
                return false;

            // detach first
            var pOldDelegate = this.impl._delegateWithIme;
            this.impl._delegateWithIme = null;
            pOldDelegate.didDetachWithIME();

            this._focusDomInput(delegate);
            return true;
        }

        // havn't delegate attached with IME yet
        if (!delegate.canAttachWithIME())
            return false;

        this._focusDomInput(delegate);
        return true;
    },

    _focusDomInput: function (delegate: any) {
        if (sys.isMobile) {
            this.impl._delegateWithIme = delegate;
            delegate.didAttachWithIME();
            //prompt
            this._currentInputString = delegate.string || "";

            var tipMessage = delegate.getTipMessage ? delegate.getTipMessage() : "please enter your word:";
            // wechat cover the prompt function .So need use the Window.prototype.prompt
            var userInput: any;
            var win = window.Window;
            if (win && win.prototype.prompt && win.prototype.prompt != prompt) {
                userInput = win.prototype.prompt.call(window, tipMessage, this._currentInputString);
            } else {
                userInput = prompt(tipMessage, this._currentInputString);
            }
            if (userInput != null)
                this._processDomInputString(userInput);
            this.dispatchInsertText("\n", 1);
        } else {
            this.impl._delegateWithIme = delegate;
            this._currentInputString = delegate.string || "";
            delegate.didAttachWithIME();
            this._domInputControl.focus();
            this._domInputControl.value = this._currentInputString;
            this._domInputControlTranslate();
        }
    },

    _domInputControlTranslate: function () {
        if (/msie/i.test(navigator.userAgent)) {
            this._domInputControl.style.left = this._lastClickPosition.x + "px";
            this._domInputControl.style.top = this._lastClickPosition.y + "px";
        } else {
            this._domInputControl.translates(this._lastClickPosition.x, this._lastClickPosition.y);
        }
    },

    /**
     * Detach the pDeleate with ime.
     * @param delegate - * @returns {Boolean} If the old delegate can detattach with ime and the new delegate can attach with ime, return true, otherwise return false.
     * @example
     * //example
     * var ret = imeDispatcher.detachDelegateWithIME(this);
     */
    detachDelegateWithIME: function (delegate: any) {
        if (!this.impl || !delegate)
            return false;

        // if delegate is not the current delegate attached with ime, return
        if (this.impl._delegateWithIme !== delegate)
            return false;

        if (!delegate.canDetachWithIME())
            return false;

        this.impl._delegateWithIme = null;
        delegate.didDetachWithIME();
        _canvas.focus();
        return true;
    },

    /**
     * Remove the delegate from the delegates who concern ime msg
     * @param delegate - * @example
     * //example
     * imeDispatcher.removeDelegate(this);
     */
    removeDelegate: function (delegate: any) {
        if (!this.impl || !delegate)
            return;

        // if delegate is not in delegate list, return
        if (this.impl._delegateList.indexOf(delegate) === -1)
            return;

        if (this.impl._delegateWithIme) {
            if (delegate === this.impl._delegateWithIme) {
                this.impl._delegateWithIme = null;
            }
        }
        arrayRemoveObject(this.impl._delegateList, delegate);
    },

    /**
     * Process keydown's keycode
     * @param keyCode - * @example
     * //example
     * document.addEventListener("keydown", function (e) {
     *      imeDispatcher.processKeycode(e.keyCode);
     * });
     */
    processKeycode: function (keyCode: any) {
        if (keyCode < 32) {
            if (keyCode === KEY.backspace) {
                this.dispatchDeleteBackward();
            } else if (keyCode === KEY.enter) {
                this.dispatchInsertText("\n", 1);
            } else if (keyCode === KEY.tab) {
                //tab input
            } else if (keyCode === KEY.escape) {
                //ESC input
            }
        } else if (keyCode < 255) {
            this.dispatchInsertText(String.fromCharCode(keyCode), 1);
        } else {
            //
        }
    }
});

/**
 * Create the IMEDispatcher.Imp Object. <br />
 * This is the inner class...
 * @class * @extends Class
 * @name IMEDispatcher.Impl
 */
IMEDispatcher.Impl = Class.extend(/** @lends IMEDispatcher.Impl# */{
    _delegateWithIme: null,
    _delegateList: null,
    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     */
    ctor: function () {
        this._delegateList = [];
    },
    /**
     * Find delegate
     * @param delegate - * @returns {Number|Null}
     */
    findDelegate: function (delegate: any) {
        for (var i = 0; i < this._delegateList.length; i++) {
            if (this._delegateList[i] === delegate)
                return i;
        }
        return null;
    }
});

// Initialize imeDispatcher singleton
imeDispatcher = new IMEDispatcher();

document.body ?
    imeDispatcher.init() :
    window.addEventListener('load', function () {
        imeDispatcher.init();
    }, false);
