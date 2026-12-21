import { Sprite } from '../../../core/sprites/uSprite.js'
import { defineGetterSetter } from '../../../core/platform/uClass.js'
import { uUI } from '../system/CocosGUI.js'
/**
 * The CheckBox control of Cocos UI.
 * @class * @extends uUI.Widget
 *
 * @property selected - - Indicate whether the check box has been selected
 */
uUI.CheckBox = uUI.Widget.extend(/** @lends uUI.CheckBox# */{
    _backGroundBoxRenderer: null,
    _backGroundSelectedBoxRenderer: null,
    _frontCrossRenderer: null,
    _backGroundBoxDisabledRenderer: null,
    _frontCrossDisabledRenderer: null,

    _isSelected: true,

    _checkBoxEventListener: null,
    _checkBoxEventSelector:null,

    _backGroundTexType: uUI.Widget.LOCAL_TEXTURE,
    _backGroundSelectedTexType: uUI.Widget.LOCAL_TEXTURE,
    _frontCrossTexType: uUI.Widget.LOCAL_TEXTURE,
    _backGroundDisabledTexType: uUI.Widget.LOCAL_TEXTURE,
    _frontCrossDisabledTexType: uUI.Widget.LOCAL_TEXTURE,

    _backGroundFileName: "",
    _backGroundSelectedFileName: "",
    _frontCrossFileName: "",
    _backGroundDisabledFileName: "",
    _frontCrossDisabledFileName: "",
    _className: "CheckBox",

    _zoomScale: 0.1,
    _backgroundTextureScaleX: 0.1,
    _backgroundTextureScaleY: 0.1,

    _backGroundBoxRendererAdaptDirty:true,
    _backGroundSelectedBoxRendererAdaptDirty:true,
    _frontCrossRendererAdaptDirty: true,
    _backGroundBoxDisabledRendererAdaptDirty: true,
    _frontCrossDisabledRendererAdaptDirty: true,

    /**
     * allocates and initializes a UICheckBox.
     * Constructor of uUI.CheckBox, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param backGround - * @param backGroundSelected - * @param cross - * @param backGroundDisabled - * @param frontCrossDisabled - * @param {Number} [texType=uUI.Widget.LOCAL_TEXTURE]
     * @example
     * // example
     * var uiCheckBox = new uUI.CheckBox();
     */
    ctor: function (backGround: any, backGroundSelected: any,cross: any,backGroundDisabled: any,frontCrossDisabled: any,texType: any) {
        uUI.Widget.prototype.ctor.call(this);
        this.setTouchEnabled(true);
        var strNum = 0;
        for(var i=0; i<arguments.length; i++){
            var type = typeof arguments[i];
            if(type === "string"){
                if(isNaN(arguments[i] - 0))
                    strNum++;
                else{
                    texType = arguments[i];
                    arguments[i] = undefined;
                }

            }else if(type === "number")
                strNum++;
        }
        switch(strNum){
            case 2:
                texType = cross;
                cross = backGroundSelected;
                backGroundSelected = undefined;
        }
        texType = texType === undefined ? 0 : texType;

        this._isSelected = true;
        this.setSelected(false);
        this.loadTextures(backGround, backGroundSelected, cross, backGroundDisabled, frontCrossDisabled, texType);
    },

    _initRenderer: function () {
        this._backGroundBoxRenderer = new Sprite();
        this._backGroundSelectedBoxRenderer = new Sprite();
        this._frontCrossRenderer = new Sprite();
        this._backGroundBoxDisabledRenderer = new Sprite();
        this._frontCrossDisabledRenderer = new Sprite();

        this.addProtectedChild(this._backGroundBoxRenderer, uUI.CheckBox.BOX_RENDERER_ZORDER, -1);
        this.addProtectedChild(this._backGroundSelectedBoxRenderer, uUI.CheckBox.BOX_SELECTED_RENDERER_ZORDER, -1);
        this.addProtectedChild(this._frontCrossRenderer, uUI.CheckBox.FRONT_CROSS_RENDERER_ZORDER, -1);
        this.addProtectedChild(this._backGroundBoxDisabledRenderer, uUI.CheckBox.BOX_DISABLED_RENDERER_ZORDER, -1);
        this.addProtectedChild(this._frontCrossDisabledRenderer, uUI.CheckBox.FRONT_CROSS_DISABLED_RENDERER_ZORDER, -1);
    },

    /**
     * Loads textures for checkbox.
     * @param backGround - * @param backGroundSelected - * @param cross - * @param backGroundDisabled - * @param frontCrossDisabled - * @param texType - */
    loadTextures: function (backGround: any, backGroundSelected: any, cross: any, backGroundDisabled: any, frontCrossDisabled: any, texType: any) {
        backGround && this.loadTextureBackGround(backGround, texType);
        backGroundSelected && this.loadTextureBackGroundSelected(backGroundSelected, texType);
        cross && this.loadTextureFrontCross(cross, texType);
        backGroundDisabled && this.loadTextureBackGroundDisabled(backGroundDisabled, texType);
        frontCrossDisabled && this.loadTextureFrontCrossDisabled(frontCrossDisabled, texType);
    },

    /**
     * Loads background texture for checkbox.
     * @param backGround - background filename
     * @param texType - */
    loadTextureBackGround: function (this: any, backGround: any, texType: any) {
        if (!backGround)
            return;

        texType = texType || uUI.Widget.LOCAL_TEXTURE;
        this._backGroundFileName = backGround;
        this._backGroundTexType = texType;

        var bgBoxRenderer = this._backGroundBoxRenderer;
        if(!bgBoxRenderer._textureLoaded){
            bgBoxRenderer.addEventListener("load", function(this: any){
                this._updateContentSizeWithTextureSize(this._backGroundBoxRenderer.getContentSize());
                this.loadTextureBackGround(this._backGroundFileName, this._backGroundTexType);
            }, this);
        }else{
            this._backGroundBoxRenderer.setContentSize(this._customSize);
        }

        switch (this._backGroundTexType) {
            case uUI.Widget.LOCAL_TEXTURE:
                //SetTexture cannot load resource
                bgBoxRenderer.initWithFile(backGround);
                break;
            case uUI.Widget.PLIST_TEXTURE:
                //SetTexture cannot load resource
                bgBoxRenderer.initWithSpriteFrameName(backGround);
                break;
            default:
                break;
        }

        this._updateChildrenDisplayedRGBA();

        this._updateContentSizeWithTextureSize(this._backGroundBoxRenderer.getContentSize());
        this._backGroundBoxRendererAdaptDirty = true;
        this._findLayout();
    },

    /**
     * Loads selected state of background texture for checkbox.
     * @param backGroundSelected - * @param texType - */
    loadTextureBackGroundSelected: function (this: any, backGroundSelected: any, texType: any) {
        if (!backGroundSelected)
            return;

        texType = texType || uUI.Widget.LOCAL_TEXTURE;
        this._backGroundSelectedFileName = backGroundSelected;
        this._backGroundSelectedTexType = texType;

        var backGroundSelectedBoxRenderer = this._backGroundSelectedBoxRenderer;
        if(!backGroundSelectedBoxRenderer._textureLoaded){
            backGroundSelectedBoxRenderer.addEventListener("load", function(this: any){
                this.loadTextureBackGroundSelected(this._backGroundSelectedFileName, this._backGroundSelectedTexType);
            }, this);
        }

        switch (this._backGroundSelectedTexType) {
            case uUI.Widget.LOCAL_TEXTURE:
                //SetTexture cannot load resource
                backGroundSelectedBoxRenderer.initWithFile(backGroundSelected);
                break;
            case uUI.Widget.PLIST_TEXTURE:
                //SetTexture cannot load resource
                backGroundSelectedBoxRenderer.initWithSpriteFrameName(backGroundSelected);
                break;
            default:
                break;
        }


        this._updateChildrenDisplayedRGBA();

        this._backGroundSelectedBoxRendererAdaptDirty = true;
        this._findLayout();
    },

    /**
     * Loads cross texture for checkbox.
     * @param cross - * @param texType - */
    loadTextureFrontCross: function (this: any, cross: any, texType: any) {
        if (!cross)
            return;
        texType = texType || uUI.Widget.LOCAL_TEXTURE;
        this._frontCrossFileName = cross;
        this._frontCrossTexType = texType;

        var self = this;
        var frontCrossRenderer = this._frontCrossRenderer;
        if(!frontCrossRenderer._textureLoaded){
            frontCrossRenderer.addEventListener("load", function(this: any){
                this.loadTextureFrontCross(this._frontCrossFileName, this._frontCrossTexType);
            }, this);
        }

        switch (this._frontCrossTexType) {
            case uUI.Widget.LOCAL_TEXTURE:
                //SetTexture cannot load resource
                frontCrossRenderer.initWithFile(cross);
                break;
            case uUI.Widget.PLIST_TEXTURE:
                //SetTexture cannot load resource
                frontCrossRenderer.initWithSpriteFrameName(cross);
                break;
            default:
                break;
        }

        this._updateChildrenDisplayedRGBA();

        this._frontCrossRendererAdaptDirty = true;
        this._findLayout();
    },

    /**
     * Loads disabled state of backGround texture for checkbox.
     * @param backGroundDisabled - * @param texType - */
    loadTextureBackGroundDisabled: function (this: any, backGroundDisabled: any, texType: any) {
        if (!backGroundDisabled)
            return;
        texType = texType || uUI.Widget.LOCAL_TEXTURE;
        this._backGroundDisabledFileName = backGroundDisabled;
        this._backGroundDisabledTexType = texType;

        var self = this;
        var backGroundBoxDisabledRenderer = this._backGroundBoxDisabledRenderer;
        if(!backGroundBoxDisabledRenderer._textureLoaded){
            backGroundBoxDisabledRenderer.addEventListener("load", function(this: any){
                this.loadTextureBackGroundDisabled(this._backGroundDisabledFileName, this._backGroundDisabledTexType);
            }, this);
        }

        switch (this._backGroundDisabledTexType) {
            case uUI.Widget.LOCAL_TEXTURE:
                //SetTexture cannot load resource
                backGroundBoxDisabledRenderer.initWithFile(backGroundDisabled);
                break;
            case uUI.Widget.PLIST_TEXTURE:
                //SetTexture cannot load resource
                backGroundBoxDisabledRenderer.initWithSpriteFrameName(backGroundDisabled);
                break;
            default:
                break;
        }

        this._updateChildrenDisplayedRGBA();

        this._backGroundBoxDisabledRendererAdaptDirty = true;
        this._findLayout();
    },

    /**
     * Loads frontCrossDisabled texture for checkbox.
     * @param frontCrossDisabled - * @param texType - */
    loadTextureFrontCrossDisabled: function (this: any, frontCrossDisabled: any, texType: any) {
        if (!frontCrossDisabled)
            return;
        texType = texType || uUI.Widget.LOCAL_TEXTURE;
        this._frontCrossDisabledFileName = frontCrossDisabled;
        this._frontCrossDisabledTexType = texType;

        var self = this;
        var frontCrossDisabledRenderer = this._frontCrossDisabledRenderer;
        if(!frontCrossDisabledRenderer._textureLoaded){
            frontCrossDisabledRenderer.addEventListener("load", function(this: any){
                this.loadTextureFrontCrossDisabled(this._frontCrossDisabledFileName, this._frontCrossDisabledTexType);
            }, this);
        }

        switch (this._frontCrossDisabledTexType) {
            case uUI.Widget.LOCAL_TEXTURE:
                //SetTexture cannot load resource
                frontCrossDisabledRenderer.initWithFile(frontCrossDisabled);
                break;
            case uUI.Widget.PLIST_TEXTURE:
                //SetTexture cannot load resource
                frontCrossDisabledRenderer.initWithSpriteFrameName(frontCrossDisabled);
                break;
            default:
                break;
        }

        this._updateChildrenDisplayedRGBA();

        this._frontCrossDisabledRendererAdaptDirty = true;
        this._findLayout();
    },

    _onPressStateChangedToNormal: function () {
        this._backGroundBoxRenderer.setVisible(true);
        this._backGroundSelectedBoxRenderer.setVisible(false);
        this._backGroundBoxDisabledRenderer.setVisible(false);
        this._frontCrossDisabledRenderer.setVisible(false);

        this._backGroundBoxRenderer.setScale(this._backgroundTextureScaleX, this._backgroundTextureScaleY);
        this._frontCrossRenderer.setScale(this._backgroundTextureScaleX, this._backgroundTextureScaleY);

        if (this._isSelected){
            this._frontCrossRenderer.setVisible(true);
            this._frontCrossRendererAdaptDirty = true;
        }
    },

    _onPressStateChangedToPressed: function () {
        if (!this._backGroundSelectedFileName){
            this._backGroundBoxRenderer.setScale(this._backgroundTextureScaleX + this._zoomScale, this._backgroundTextureScaleY + this._zoomScale);
            this._frontCrossRenderer.setScale(this._backgroundTextureScaleX + this._zoomScale, this._backgroundTextureScaleY + this._zoomScale);
        }else{
            this._backGroundBoxRenderer.setVisible(false);
            this._backGroundSelectedBoxRenderer.setVisible(true);
            this._backGroundBoxDisabledRenderer.setVisible(false);
            this._frontCrossDisabledRenderer.setVisible(false);
        }
    },

    _onPressStateChangedToDisabled: function () {
        if (this._backGroundDisabledFileName && this._frontCrossDisabledFileName){
            this._backGroundBoxRenderer.setVisible(false);
            this._backGroundBoxDisabledRenderer.setVisible(true);
        }

        this._backGroundSelectedBoxRenderer.setVisible(false);
        this._frontCrossRenderer.setVisible(false);
        this._backGroundBoxRenderer.setScale(this._backgroundTextureScaleX, this._backgroundTextureScaleY);
        this._frontCrossRenderer.setScale(this._backgroundTextureScaleX, this._backgroundTextureScaleY);

        if (this._isSelected) {
            this._frontCrossDisabledRenderer.setVisible(true);
            this._frontCrossDisabledRendererAdaptDirty = true;
        }
    },

    setZoomScale: function(scale: any){
        this._zoomScale = scale;
    },

    getZoomScale: function(){
        return this._zoomScale;
    },

    /**
     * @deprecated since v3.1, please use setSelected.
     */
    setSelectedState: function(selected: any){
        this.setSelected(selected);
    },

    /**
     * Sets the selected state to uUI.CheckBox
     * @param selected - */
    setSelected: function (selected: any) {
        if (selected === this._isSelected)
            return;
        this._isSelected = selected;
        this._frontCrossRenderer.setVisible(this._isSelected);
    },

    /**
     * @deprecated since v3.1, please use isSelected.
     */
    getSelectedState: function(){
        return this.isSelected();
    },

    /**
     * Returns the selected state of uUI.CheckBox.
     * @returns {boolean}
     */
    isSelected: function () {
        return this._isSelected;
    },

    _selectedEvent: function () {
        if(this._checkBoxEventSelector){
            if (this._checkBoxEventListener)
                this._checkBoxEventSelector.call(this._checkBoxEventListener, this, uUI.CheckBox.EVENT_SELECTED);
            else
                this._checkBoxEventSelector(this, uUI.CheckBox.EVENT_SELECTED);
        }
    },

    _unSelectedEvent: function () {
        if(this._checkBoxEventSelector){
            if (this._checkBoxEventListener)
                this._checkBoxEventSelector.call(this._checkBoxEventListener, this, uUI.CheckBox.EVENT_UNSELECTED);
            else
                this._checkBoxEventSelector(this, uUI.CheckBox.EVENT_UNSELECTED);
        }
    },

    _releaseUpEvent: function(){
        uUI.Widget.prototype._releaseUpEvent.call(this);
        if (this._isSelected){
            this.setSelected(false);
            this._unSelectedEvent();
        } else {
            this.setSelected(true);
            this._selectedEvent();
        }
    },

    /**
     * add event listener to uUI.CheckBox. it would called when checkbox is selected or unselected.
     * @param selector - * @param {Object} [target=]
     * @deprecated since v3.0, please use addEventListener instead.
     */
    addEventListenerCheckBox: function (selector: any, target: any) {
        this.addEventListener(selector, target);
    },

    /**
     * add a call back function would called when checkbox is selected or unselected.
     * @param selector - * @param {Object} [target=]
     */
    addEventListener: function(selector: any, target: any){
        this._checkBoxEventSelector = selector;
        this._checkBoxEventListener = target;
    },

    /**
     * Returns the content size of Renderer.
     * @returns {Size}
     */
    getVirtualRendererSize: function(){
        return this._backGroundBoxRenderer.getContentSize();
    },

    _onSizeChanged: function () {
        uUI.Widget.prototype._onSizeChanged.call(this);
        this._backGroundBoxRendererAdaptDirty = true;
        this._backGroundSelectedBoxRendererAdaptDirty = true;
        this._frontCrossRendererAdaptDirty = true;
        this._backGroundBoxDisabledRendererAdaptDirty = true;
        this._frontCrossDisabledRendererAdaptDirty = true;
    },

    /**
     * override "getVirtualRenderer" method of widget.
     * @override
     * @returns {Node} the renderer of uUI.CheckBox.
     */
    getVirtualRenderer: function () {
        return this._backGroundBoxRenderer;
    },

    _backGroundTextureScaleChangedWithSize: function () {
        var locRenderer = this._backGroundBoxRenderer, locContentSize = this._contentSize;
        if (this._ignoreSize){
            locRenderer.setScale(1.0);
            this._backgroundTextureScaleX = this._backgroundTextureScaleY = 1;
        }else{
            var textureSize = locRenderer.getContentSize();
            if (textureSize.width <= 0.0 || textureSize.height <= 0.0){
                locRenderer.setScale(1.0);
                this._backgroundTextureScaleX = this._backgroundTextureScaleY = 1;
                return;
            }
            var scaleX = locContentSize.width / textureSize.width;
            var scaleY = locContentSize.height / textureSize.height;
            this._backgroundTextureScaleX = scaleX;
            this._backgroundTextureScaleY = scaleY;
            locRenderer.setScaleX(scaleX);
            locRenderer.setScaleY(scaleY);
        }
        locRenderer.setPosition(locContentSize.width * 0.5, locContentSize.height * 0.5);
    },

    _backGroundSelectedTextureScaleChangedWithSize: function () {
        var locRenderer = this._backGroundSelectedBoxRenderer, locContentSize = this._contentSize;
        if (this._ignoreSize)
            locRenderer.setScale(1.0);
        else {
            var textureSize = locRenderer.getContentSize();
            if (textureSize.width <= 0.0 || textureSize.height <= 0.0) {
                locRenderer.setScale(1.0);
                return;
            }
            var scaleX = locContentSize.width / textureSize.width;
            var scaleY = locContentSize.height / textureSize.height;
            locRenderer.setScaleX(scaleX);
            locRenderer.setScaleY(scaleY);
        }
        locRenderer.setPosition(locContentSize.width * 0.5, locContentSize.height * 0.5);
    },

    _frontCrossTextureScaleChangedWithSize: function () {
        var locRenderer = this._frontCrossRenderer, locContentSize = this._contentSize;
        if (this._ignoreSize)
            locRenderer.setScale(1.0);
        else {
            var textureSize = locRenderer.getContentSize();
            if (textureSize.width <= 0.0 || textureSize.height <= 0.0) {
                locRenderer.setScale(1.0);
                return;
            }
            var scaleX = locContentSize.width / textureSize.width;
            var scaleY = locContentSize.height / textureSize.height;
            locRenderer.setScaleX(scaleX);
            locRenderer.setScaleY(scaleY);
        }
        locRenderer.setPosition(locContentSize.width * 0.5, locContentSize.height * 0.5);
    },

    _backGroundDisabledTextureScaleChangedWithSize: function () {
        var locRenderer = this._backGroundBoxDisabledRenderer, locContentSize = this._contentSize;
        if (this._ignoreSize)
            locRenderer.setScale(1.0);
        else {
            var textureSize = locRenderer.getContentSize();
            if (textureSize.width <= 0.0 || textureSize.height <= 0.0) {
                locRenderer.setScale(1.0);
                return;
            }
            var scaleX = locContentSize.width / textureSize.width;
            var scaleY = locContentSize.height / textureSize.height;
            locRenderer.setScaleX(scaleX);
            locRenderer.setScaleY(scaleY);
        }
        locRenderer.setPosition(locContentSize.width * 0.5, locContentSize.height * 0.5);
    },

    _frontCrossDisabledTextureScaleChangedWithSize: function () {
        var locRenderer = this._frontCrossDisabledRenderer, locContentSize = this._contentSize;
        if (this._ignoreSize) {
            locRenderer.setScale(1.0);
        } else {
            var textureSize = locRenderer.getContentSize();
            if (textureSize.width <= 0.0 || textureSize.height <= 0.0) {
                locRenderer.setScale(1.0);
                return;
            }
            var scaleX = locContentSize.width / textureSize.width;
            var scaleY = locContentSize.height / textureSize.height;
            locRenderer.setScaleX(scaleX);
            locRenderer.setScaleY(scaleY);
        }
        locRenderer.setPosition(locContentSize.width * 0.5, locContentSize.height * 0.5);
    },

    /**
     * Returns the "class name" of widget.
     * @override
     * @returns {string}
     */
    getDescription: function () {
        return "CheckBox";
    },

    _createCloneInstance: function () {
        return new uUI.CheckBox();
    },

    _copySpecialProperties: function (uiCheckBox: any) {
        if (uiCheckBox instanceof uUI.CheckBox) {
            this.loadTextureBackGround(uiCheckBox._backGroundFileName, uiCheckBox._backGroundTexType);
            this.loadTextureBackGroundSelected(uiCheckBox._backGroundSelectedFileName, uiCheckBox._backGroundSelectedTexType);
            this.loadTextureFrontCross(uiCheckBox._frontCrossFileName, uiCheckBox._frontCrossTexType);
            this.loadTextureBackGroundDisabled(uiCheckBox._backGroundDisabledFileName, uiCheckBox._backGroundDisabledTexType);
            this.loadTextureFrontCrossDisabled(uiCheckBox._frontCrossDisabledFileName, uiCheckBox._frontCrossDisabledTexType);
            this.setSelected(uiCheckBox._isSelected);
            this._checkBoxEventListener = uiCheckBox._checkBoxEventListener;
            this._checkBoxEventSelector = uiCheckBox._checkBoxEventSelector;
            this._ccEventCallback = uiCheckBox._ccEventCallback;
            this._zoomScale = uiCheckBox._zoomScale;
            this._backgroundTextureScaleX = uiCheckBox._backgroundTextureScaleX;
            this._backgroundTextureScaleY = uiCheckBox._backgroundTextureScaleY;
        }
    },

    _adaptRenderers: function(){
        if (this._backGroundBoxRendererAdaptDirty){
            this._backGroundTextureScaleChangedWithSize();
            this._backGroundBoxRendererAdaptDirty = false;
        }
        if (this._backGroundSelectedBoxRendererAdaptDirty) {
            this._backGroundSelectedTextureScaleChangedWithSize();
            this._backGroundSelectedBoxRendererAdaptDirty = false;
        }
        if (this._frontCrossRendererAdaptDirty){
            this._frontCrossTextureScaleChangedWithSize();
            this._frontCrossRendererAdaptDirty = false;
        }
        if (this._backGroundBoxDisabledRendererAdaptDirty) {
            this._backGroundDisabledTextureScaleChangedWithSize();
            this._backGroundBoxDisabledRendererAdaptDirty = false;
        }
        if (this._frontCrossDisabledRendererAdaptDirty) {
            this._frontCrossDisabledTextureScaleChangedWithSize();
            this._frontCrossDisabledRendererAdaptDirty = false;
        }
    }
});

var _p = uUI.CheckBox.prototype;

// Extended properties
/** @expose */
_p.selected;
defineGetterSetter(_p, "selected", _p.isSelected, _p.setSelected);

_p = null;

/**
 * allocates and initializes a UICheckBox.
 * @deprecated since v3.0, please use new uUI.CheckBox() instead.
 * @param {string} [backGround]     backGround texture.
 * @param {string} [backGroundSeleted]  backGround selected state texture.
 * @param {string} [cross]  cross texture.
 * @param {string} [backGroundDisabled]   cross dark state texture.
 * @param {string} [frontCrossDisabled]   cross dark state texture.
 * @param {Number} [texType]
 * @returns {uUI.CheckBox}
 * @example
 * // example
 * var uiCheckBox = new uUI.CheckBox();
 */
uUI.CheckBox.create = function (backGround: any, backGroundSeleted: any, cross: any, backGroundDisabled: any, frontCrossDisabled: any, texType: any) {
    return new uUI.CheckBox(backGround, backGroundSeleted,cross,backGroundDisabled,frontCrossDisabled,texType);
};

// Constants
//CheckBoxEvent type
/**
 * The selected state of uUI.CheckBox's event.
 * @constant
 * @type {number}
 */
uUI.CheckBox.EVENT_SELECTED = 0;
/**
 * The unselected state of uUI.CheckBox's event.
 * @constant
 * @type {number}
 */
uUI.CheckBox.EVENT_UNSELECTED = 1;

//Render zorder
/**
 * The normal background renderer's zOrder
 * @constant
 * @type {number}
 */
uUI.CheckBox.BOX_RENDERER_ZORDER = -1;
/**
 * The selected Background renderer's zOrder
 * @constant
 * @type {number}
 */
uUI.CheckBox.BOX_SELECTED_RENDERER_ZORDER = -1;
/**
 * The disabled Background renderer's zOrder
 * @constant
 * @type {number}
 */
uUI.CheckBox.BOX_DISABLED_RENDERER_ZORDER = -1;
/**
 * The normal front renderer's zOrder
 * @constant
 * @type {number}
 */
uUI.CheckBox.FRONT_CROSS_RENDERER_ZORDER = -1;
/**
 * The disabled front renderer's zOrder
 * @constant
 * @type {number}
 */
uUI.CheckBox.FRONT_CROSS_DISABLED_RENDERER_ZORDER = -1;
