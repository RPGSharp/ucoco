export let _globalFontSize: any
export let _globalFontName: any
export let _globalFontNameRelease: any
export let MenuItem: any
export let MenuItemLabel: any
export let MenuItemAtlasFont: any
export let MenuItemFont: any
export let MenuItemSprite: any
export let MenuItemImage: any
export let MenuItemToggle: any
import { ITEM_SIZE } from '../core/platform/uMacro.js'
import { Node } from '../core/base-nodes/uNode.js'
import { rect } from '../core/cocoa/uGeometry.js'
import { isString } from '../components/uBoot.js'
import { isFunction } from '../RuntimeState.js'
import { defineGetterSetter } from '../core/platform/uClass.js'
import { color } from '../core/platform/uTypes.js'
import { Menu } from './uMenu.js'
import { ZOOM_ACTION_TAG } from '../core/platform/uMacro.js'
import { scaleTo } from '../actions/uActionInterval.js'
import { LabelAtlas } from '../labels/uLabelAtlas.js'
import { LabelTTF } from '../core/labelttf/uLabelTTF.js'
import { Sprite } from '../core/sprites/uSprite.js'
import { NORMAL_TAG } from '../core/platform/uMacro.js'
import { SELECTED_TAG } from '../core/platform/uMacro.js'
import { DISABLE_TAG } from '../core/platform/uMacro.js'
import { CURRENT_ITEM } from '../core/platform/uMacro.js'
import { UINT_MAX } from '../core/platform/uMacro.js'
import { log } from '../components/uDebugger.js'
_globalFontSize = ITEM_SIZE;
_globalFontName = "Arial";
_globalFontNameRelease = false;

/**
 * Subclass MenuItem (or any subclass) to create your custom MenuItem objects.
 * @class * @extends Node
 * @param callback - * @param target - */
MenuItem = Node.extend(/** @lends MenuItem# */{
    _enabled: false,
    _target: null,
    _callback: null,
    _isSelected: false,
    _className: "MenuItem",

    /**
     * Constructor of MenuItem
     * @param callback - * @param target - */
    ctor: function (callback: any, target: any) {
        var nodeP = Node.prototype;
        nodeP.ctor.call(this);
        this._target = null;
        this._callback = null;
        this._isSelected = false;
        this._enabled = false;

        nodeP.setAnchorPoint.call(this, 0.5, 0.5);
        this._target = target || null;
        this._callback = callback || null;
        if (this._callback) {
            this._enabled = true;
        }
    },

    /**
     * return whether MenuItem is selected
     * @returns {Boolean}
     */
    isSelected: function () {
        return this._isSelected;
    },
    /**
     * @param value
     */
    setOpacityModifyRGB: function (value: any) {
    },
    /**
     * @returns {boolean}
     */
    isOpacityModifyRGB: function () {
        return false;
    },

    /**
     * set the target/selector of the menu item
     * @param selector - * @param rec - * @deprecated since v3.0
     */
    setTarget: function (selector: any, rec: any) {
        this._target = rec;
        this._callback = selector;
    },

    /**
     * return whether MenuItem is Enabled
     * @returns {Boolean}
     */
    isEnabled: function () {
        return this._enabled;
    },

    /**
     * set enable value of MenuItem
     * @param enable - */
    setEnabled: function (enable: any) {
        this._enabled = enable;
    },

    /**
     * initializes a MenuItem with callback
     * @param callback - * @param target - * @returns {Boolean}
     */
    initWithCallback: function (callback: any, target: any) {
        this.anchorX = 0.5;
        this.anchorY = 0.5;
        this._target = target;
        this._callback = callback;
        this._enabled = true;
        this._isSelected = false;
        return true;
    },

    /**
     * return rect value of MenuItem
     * @returns {Rect}
     */
    rect: function () {
        var locPosition = this._position, locContentSize = this._contentSize, locAnchorPoint = this._anchorPoint;
        return rect(locPosition.x - locContentSize.width * locAnchorPoint.x,
            locPosition.y - locContentSize.height * locAnchorPoint.y,
            locContentSize.width, locContentSize.height);
    },

    /**
     * set the MenuItem selected same as setIsSelected(true)
     */
    selected: function () {
        this._isSelected = true;
    },

    /**
     * set the MenuItem unselected same as setIsSelected(false)
     */
    unselected: function () {
        this._isSelected = false;
    },

    /**
     * set the callback to the menu item
     * @param callback - * @param target - */
    setCallback: function (callback: any, target: any) {
        this._target = target;
        this._callback = callback;
    },

    /**
     * call the selector with target
     */
    activate: function () {
        if (this._enabled) {
            var locTarget = this._target, locCallback = this._callback;
            if (!locCallback)
                return;
            if (locTarget && isString(locCallback)) {
                locTarget[locCallback](this);
            } else if (locTarget && isFunction(locCallback)) {
                (locCallback as any).call(locTarget, this);
            } else
                (locCallback as any)(this);
        }
    }
});

var _p = MenuItem.prototype;

// Extended properties
/** @expose */
_p.enabled;
defineGetterSetter(_p, "enabled", _p.isEnabled, _p.setEnabled);

/**
 * creates an empty menu item with target and callback<br/>
 * Not recommended to use the base class, should use more defined menu item classes
 * @deprecated since v3.0, please use new MenuItem(callback,target) instead
 * @param callback - callback
 * @param target - * @returns {MenuItem}
 */
MenuItem.create = function (callback: any, target: any) {
    return new MenuItem(callback, target);
};

/**
 *  Any Node that supports the LabelProtocol protocol can be added.<br/>
 * Supported nodes:<br/>
 * - BitmapFontAtlas<br/>
 * - LabelAtlas<br/>
 * - LabelTTF<br/>
 * @class * @extends MenuItem
 * @param label - * @param selector - * @param target - * @example
 * var menuitemLabel = new MenuItemLabel(label,selector,target);
 *
 * @property string - - Content string of label item
 * @property label - - Label of label item
 * @property disabledColor - - Color of label when it's disabled
 */
MenuItemLabel = MenuItem.extend(/** @lends MenuItemLabel# */{
    _disabledColor: null,
    _label: null,
    _originalScale: 0,
    _colorBackup: null,

    /**
     * Constructor of MenuItemLabel
     * @param label - * @param selector - * @param target - */
    ctor: function (this: any, label: any, selector: any, target: any) {
        MenuItem.prototype.ctor.call(this, selector, target);
        this._disabledColor = null;
        this._label = null;
        this._colorBackup = null;

        if (label) {
            this._originalScale = 1.0;
            this._colorBackup = color.WHITE;
            this._disabledColor = color(126, 126, 126);
            this.setLabel(label);

            if (label.textureLoaded && !label.textureLoaded()) {
                label.addEventListener("load", function (this: any, sender: any) {
                    this.width = sender.width;
                    this.height = sender.height;
                    if (this.parent instanceof Menu) {
                        this.parent.updateAlign();
                    }
                }, this);
            }

            this.setCascadeColorEnabled(true);
            this.setCascadeOpacityEnabled(true);
        }
    },

    /**
     * return the disable color for this MenuItemLabel
     * @returns {Color}
     */
    getDisabledColor: function () {
        return this._disabledColor;
    },

    /**
     * set the disable color for this MenuItemLabel
     * @param color - */
    setDisabledColor: function (color: any) {
        this._disabledColor = color;
    },

    /**
     * return label of MenuItemLabel
     * @returns {Node}
     */
    getLabel: function () {
        return this._label;
    },

    /**
     * set a label for MenuItemLabel
     * @param label - */
    setLabel: function (label: any) {
        if (label) {
            this.addChild(label);
            label.anchorX = 0;
            label.anchorY = 0;
            this.width = label.width;
            this.height = label.height;
            label.setCascadeColorEnabled(true);
        }

        if (this._label) {
            this.removeChild(this._label, true);
        }

        this._label = label;
    },

    /**
     * set enable value to MenuItemLabel
     * @param enabled - */
    setEnabled: function (enabled: any) {
        if (this._enabled !== enabled) {
            if (!enabled) {
                this._colorBackup = this.color;
                this.setColor(this._disabledColor);
            } else {
                this.setColor(this._colorBackup);
            }
        }
        MenuItem.prototype.setEnabled.call(this, enabled);
    },

    /**
     * initializes a MenuItemLabel with a label
     * @param label - * @param selector - * @param target - * @returns {Boolean}
     */
    initWithLabel: function (label: any, selector: any, target: any) {
        this.initWithCallback(selector, target);
        this._originalScale = 1.0;
        this._colorBackup = color.WHITE;
        this._disabledColor = color(126, 126, 126);
        this.setLabel(label);

        this.setCascadeColorEnabled(true);
        this.setCascadeOpacityEnabled(true);

        return true;
    },

    /**
     * set the string for  MenuItemLabel
     * @param label - */
    setString: function (label: any) {
        this._label.string = label;
        this.width = this._label.width;
        this.height = this._label.height;
    },
    /**
     * return the string of MenuItemLabel
     * @returns {String}
     */
    getString: function () {
        return this._label.string;
    },

    /**
     * activate the menu item
     */
    activate: function () {
        if (this._enabled) {
            this.stopAllActions();
            this.scale = this._originalScale;
            MenuItem.prototype.activate.call(this);
        }
    },

    /**
     * menu item is selected (runs callback)
     */
    selected: function () {
        if (this._enabled) {
            MenuItem.prototype.selected.call(this);

            var action = this.getActionByTag(ZOOM_ACTION_TAG);
            if (action)
                this.stopAction(action);
            else
                this._originalScale = this.scale;

            var zoomAction = scaleTo(0.1, this._originalScale * 1.2);
            zoomAction.setTag(ZOOM_ACTION_TAG);
            this.runAction(zoomAction);
        }
    },

    /**
     * menu item goes back to unselected state
     */
    unselected: function () {
        if (this._enabled) {
            MenuItem.prototype.unselected.call(this);
            this.stopActionByTag(ZOOM_ACTION_TAG);
            var zoomAction = scaleTo(0.1, this._originalScale);
            zoomAction.setTag(ZOOM_ACTION_TAG);
            this.runAction(zoomAction);
        }
    }
});

var _p = MenuItemLabel.prototype;

// Extended properties
/** @expose */
_p.string;
defineGetterSetter(_p, "string", _p.getString, _p.setString);
/** @expose */
_p.disabledColor;
defineGetterSetter(_p, "disabledColor", _p.getDisabledColor, _p.setDisabledColor);
/** @expose */
_p.label;
defineGetterSetter(_p, "label", _p.getLabel, _p.setLabel);


/**
 * @deprecated since v3.0 ,please use new MenuItemLabel(label,selector,target) instead
 * @param label - * @param {function|String|Null} [selector=]
 * @param {Node|Null} [target=]
 * @returns {MenuItemLabel}
 */
MenuItemLabel.create = function (label: any, selector: any, target: any) {
    return new MenuItemLabel(label, selector, target);
};

/**
 * Helper class that creates a MenuItemLabel class with a LabelAtlas
 * @class * @extends MenuItemLabel
 * @param value - * @param charMapFile - * @param itemWidth - * @param itemHeight - * @param startCharMap - a single character
 * @param callback - * @param target - * @example
 * var menuItem = new MenuItemAtlasFont(param1,param2...);
 */
MenuItemAtlasFont = MenuItemLabel.extend(/** @lends MenuItemAtlasFont# */{

    /**
     * the contructor of MenuItemAtlasFont
     * @param value - * @param charMapFile - * @param itemWidth - * @param itemHeight - * @param startCharMap - a single character
     * @param callback - * @param target - */
    ctor: function (value: any, charMapFile: any, itemWidth: any, itemHeight: any, startCharMap: any, callback: any, target: any) {
        var label: any;
        if (value && value.length > 0) {
            label = new LabelAtlas(value, charMapFile, itemWidth, itemHeight, startCharMap);
        }

        MenuItemLabel.prototype.ctor.call(this, label, callback, target);
    },

    /**
     * initializes a MenuItemAtlasFont with string
     * @param value - * @param charMapFile - * @param itemWidth - * @param itemHeight - * @param startCharMap - a single character
     * @param callback - * @param target - * @returns {Boolean}
     */
    initWithString: function (value: any, charMapFile: any, itemWidth: any, itemHeight: any, startCharMap: any, callback: any, target: any) {
        if (!value || value.length === 0)
            throw new Error("MenuItemAtlasFont.initWithString(): value should be non-null and its length should be greater than 0");

        var label = new LabelAtlas();
        label.initWithString(value, charMapFile, itemWidth, itemHeight, startCharMap);
        if (this.initWithLabel(label, callback, target)) {
            // do something ?
        }
        return true;
    }
});

/**
 * create menu item from string with font
 * @deprecated since v3.0 ,please use new MenuItemAtlasFont() instead.
 * @param value - the text to display
 * @param charMapFile - the character map file
 * @param itemWidth - * @param itemHeight - * @param startCharMap - a single character
 * @param {function|String|Null} [callback=null]
 * @param {Node|Null} [target=]
 * @returns {MenuItemAtlasFont}
 */
MenuItemAtlasFont.create = function (value: any, charMapFile: any, itemWidth: any, itemHeight: any, startCharMap: any, callback: any, target: any) {
    return new MenuItemAtlasFont(value, charMapFile, itemWidth, itemHeight, startCharMap, callback, target);
};

/**
 * Helper class that creates a CCMenuItemLabel class with a Label
 * @class * @extends MenuItemLabel
 * @param value - text for the menu item
 * @param callback - * @param target - * @example
 * var menuItem = new MenuItemFont(value, callback, target);
 *
 * @property fontSize - - Font size of font item
 * @property fontName - - Font name of font item
 */
MenuItemFont = MenuItemLabel.extend(/** @lends MenuItemFont# */{
    _fontSize: null,
    _fontName: null,

    /**
     * Constructor of MenuItemFont
     * @param value - text for the menu item
     * @param callback - * @param target - */
    ctor: function (value: any, callback: any, target: any) {
        var label: any;
        if (value && value.length > 0) {
            this._fontName = _globalFontName;
            this._fontSize = _globalFontSize;
            label = new LabelTTF(value, this._fontName, this._fontSize);
        }
        else {
            this._fontSize = 0;
            this._fontName = "";
        }

        MenuItemLabel.prototype.ctor.call(this, label, callback, target);
    },

    /**
     * initializes MenuItemFont with  string
     * @param value - text for the menu item
     * @param callback - * @param target - * @returns {Boolean}
     */
    initWithString: function (value: any, callback: any, target: any) {
        if (!value || value.length === 0)
            throw new Error("Value should be non-null and its length should be greater than 0");

        this._fontName = _globalFontName;
        this._fontSize = _globalFontSize;

        var label = new LabelTTF(value, this._fontName, this._fontSize);
        if (this.initWithLabel(label, callback, target)) {
            // do something ?
        }
        return true;
    },

    /**
     * set the font size for MenuItemFont
     * @param s - */
    setFontSize: function (s: any) {
        this._fontSize = s;
        this._recreateLabel();
    },

    /**
     *return the font size of MenuItemFont
     * @returns {Number}
     */
    getFontSize: function () {
        return this._fontSize;
    },

    /**
     * set the font name for MenuItemFont
     * @param name - */
    setFontName: function (name: any) {
        this._fontName = name;
        this._recreateLabel();
    },

    /**
     * return the font name for MenuItemFont
     * @returns {String}
     */
    getFontName: function () {
        return this._fontName;
    },

    _recreateLabel: function () {
        var label = new LabelTTF(this._label.string, this._fontName, this._fontSize);
        this.setLabel(label);
    }
});

/**
 * a shared function to set the fontSize for menuitem font
 * @param fontSize - */
MenuItemFont.setFontSize = function (fontSize: any) {
    _globalFontSize = fontSize;
};

/**
 * a shared function to get the font size for menuitem font
 * @returns {Number}
 */
MenuItemFont.fontSize = function () {
    return _globalFontSize;
};

/**
 * a shared function to set the fontsize for menuitem font
 * @param name
 */
MenuItemFont.setFontName = function (name: any) {
    if (_globalFontNameRelease) {
        _globalFontName = '';
    }
    _globalFontName = name;
    _globalFontNameRelease = true;
};

var _p = MenuItemFont.prototype;

// Extended properties
/** @expose */
_p.fontSize;
defineGetterSetter(_p, "fontSize", _p.getFontSize, _p.setFontSize);
/** @expose */
_p.fontName;
defineGetterSetter(_p, "fontName", _p.getFontName, _p.setFontName);


/**
 * a shared function to get the font name for menuitem font
 * @returns {String}
 */
MenuItemFont.fontName = function () {
    return _globalFontName;
};

/**
 * create a menu item from string
 * @deprecated since v3.0, please use new construction instead
 * @param value - the text to display
 * @param callback - the callback to run, either in function name or pass in the actual function
 * @param target - the target to run callback
 * @returns {MenuItemFont}
 */
MenuItemFont.create = function (value: any, callback: any, target: any) {
    return new MenuItemFont(value, callback, target);
};


/**
 * CCMenuItemSprite accepts CCNode<CCRGBAProtocol> objects as items.<br/>
 * The images has 3 different states:<br/>
 *   - unselected image<br/>
 *   - selected image<br/>
 *   - disabled image<br/>
 * @class * @extends MenuItem
 * @param normalSprite - normal state image
 * @param selectedSprite - selected state image
 * @param three - disabled state image OR target node
 * @param four - callback function name in string or actual function, OR target Node
 * @param five - callback function name in string or actual function
 *
 * @example
 * var item = new MenuItemSprite(normalImage)//create a menu item from a sprite with no functionality
 * var item = new MenuItemSprite(normalImage, selectedImage)//create a menu Item, nothing will happen when clicked
 * var item = new MenuItemSprite(normalImage, SelectedImage, disabledImage)//same above, but with disabled state image
 * var item = new MenuItemSprite(normalImage, SelectedImage, 'callback', targetNode)//create a menu item, when clicked runs targetNode.callback()
 * var item = new MenuItemSprite(normalImage, SelectedImage, disabledImage, targetNode.callback, targetNode)
 * //same as above, but with disabled image, and passing in callback function
 *
 * @property normalImage - - Sprite in normal state
 * @property selectedImage - - Sprite in selected state
 * @property disabledImage - - Sprite in disabled state
 */
MenuItemSprite = MenuItem.extend(/** @lends MenuItemSprite# */{
    _normalImage: null,
    _selectedImage: null,
    _disabledImage: null,

    /**
     * Constructor of MenuItemSprite
     * @param normalSprite - normal state image
     * @param selectedSprite - selected state image
     * @param three - disabled state image OR target node
     * @param four - callback function name in string or actual function, OR target Node
     * @param five - callback function name in string or actual function
     */
    ctor: function (this: any, normalSprite: any, selectedSprite: any, three: any, four: any, five: any) {
        MenuItem.prototype.ctor.call(this);
        this._normalImage = null;
        this._selectedImage = null;
        this._disabledImage = null;
        this._loader = new Sprite.LoadManager();

        if (normalSprite !== undefined) {
            //normalSprite = normalSprite;
            selectedSprite = selectedSprite || null;
            var disabledImage: any, target: any, callback: any;
            //when you send 4 arguments, five is undefined
            if (five !== undefined) {
                disabledImage = three;
                callback = four;
                target = five;
            } else if (four !== undefined && isFunction(four)) {
                disabledImage = three;
                callback = four;
            } else if (four !== undefined && isFunction(three)) {
                target = four;
                callback = three;
                disabledImage = null;
            } else if (three === undefined) {
                disabledImage = null;
            }

            this._loader.clear();
            if (normalSprite.textureLoaded && !normalSprite.textureLoaded()) {
                this._loader.once(normalSprite, function (this: any, ) {
                    this.initWithNormalSprite(normalSprite, selectedSprite, disabledImage, callback, target);
                }, this);
                return false;
            }

            this.initWithNormalSprite(normalSprite, selectedSprite, disabledImage, callback, target);
            return true;
        }
    },

    /**
     * return the normal status image(Sprite)
     * @returns {Sprite}
     */
    getNormalImage: function () {
        return this._normalImage;
    },

    /**
     * set the normal status image(Sprite)
     * @param normalImage - */
    setNormalImage: function (this: any, normalImage: any) {
        if (this._normalImage === normalImage) {
            return;
        }
        if (normalImage) {
            this.addChild(normalImage, 0, NORMAL_TAG);
            normalImage.anchorX = 0;
            normalImage.anchorY = 0;
        }
        if (this._normalImage) {
            this.removeChild(this._normalImage, true);
        }

        this._normalImage = normalImage;
        if(!this._normalImage)
            return;

        this.width = this._normalImage.width;
        this.height = this._normalImage.height;
        this._updateImagesVisibility();

        if (normalImage.textureLoaded && !normalImage.textureLoaded()) {
            normalImage.addEventListener("load", function (this: any, sender: any) {
                this.width = sender.width;
                this.height = sender.height;
                if (this.parent instanceof Menu) {
                    this.parent.updateAlign();
                }
            }, this);
        }
    },

    /**
     * return the selected status image(Sprite) of MenuItemSprite
     * @returns {Sprite}
     */
    getSelectedImage: function () {
        return this._selectedImage;
    },

    /**
     * set the selected status image(Sprite)
     * @param selectedImage - */
    setSelectedImage: function (selectedImage: any) {
        if (this._selectedImage === selectedImage)
            return;

        if (selectedImage) {
            this.addChild(selectedImage, 0, SELECTED_TAG);
            selectedImage.anchorX = 0;
            selectedImage.anchorY = 0;
        }

        if (this._selectedImage) {
            this.removeChild(this._selectedImage, true);
        }

        this._selectedImage = selectedImage;
        this._updateImagesVisibility();
    },

    /**
     * return the disabled status of MenuItemSprite
     * @returns {Sprite}
     */
    getDisabledImage: function () {
        return this._disabledImage;
    },

    /**
     * set the disabled status image(Sprite)
     * @param disabledImage - */
    setDisabledImage: function (disabledImage: any) {
        if (this._disabledImage === disabledImage)
            return;

        if (disabledImage) {
            this.addChild(disabledImage, 0, DISABLE_TAG);
            disabledImage.anchorX = 0;
            disabledImage.anchorY = 0;
        }

        if (this._disabledImage)
            this.removeChild(this._disabledImage, true);

        this._disabledImage = disabledImage;
        this._updateImagesVisibility();
    },

    /**
     * initializes MenuItemSprite with a Sprite
     * @param normalSprite - * @param selectedSprite - * @param disabledSprite - * @param callback - * @param target - * @returns {Boolean}
     */
    initWithNormalSprite: function (this: any, normalSprite: any, selectedSprite: any, disabledSprite: any, callback: any, target: any) {
        this._loader.clear();
        if (normalSprite.textureLoaded && !normalSprite.textureLoaded()) {
            this._loader.once(normalSprite, function (this: any, ) {
                this.initWithNormalSprite(normalSprite, selectedSprite, disabledSprite, callback, target);
            }, this);
            return false;
        }
        this.initWithCallback(callback, target);
        this.setNormalImage(normalSprite);
        this.setSelectedImage(selectedSprite);
        this.setDisabledImage(disabledSprite);
        var locNormalImage = this._normalImage;
        if (locNormalImage) {
            this.width = locNormalImage.width;
            this.height = locNormalImage.height;
        }
        this.setCascadeColorEnabled(true);
        this.setCascadeOpacityEnabled(true);
        return true;
    },

    /**
     * menu item is selected (runs callback)
     */
    selected: function () {
        MenuItem.prototype.selected.call(this);
        if (this._normalImage) {
            if (this._disabledImage)
                this._disabledImage.visible = false;

            if (this._selectedImage) {
                this._normalImage.visible = false;
                this._selectedImage.visible = true;
            } else
                this._normalImage.visible = true;
        }
    },

    /**
     * menu item goes back to unselected state
     */
    unselected: function () {
        MenuItem.prototype.unselected.call(this);
        if (this._normalImage) {
            this._normalImage.visible = true;

            if (this._selectedImage)
                this._selectedImage.visible = false;

            if (this._disabledImage)
                this._disabledImage.visible = false;
        }
    },

    /**
     * set MenuItemSprite  enable to receive the touch event
     * @param bEnabled - */
    setEnabled: function (bEnabled: any) {
        if (this._enabled !== bEnabled) {
            MenuItem.prototype.setEnabled.call(this, bEnabled);
            this._updateImagesVisibility();
        }
    },

    _updateImagesVisibility: function () {
        var locNormalImage = this._normalImage, locSelImage = this._selectedImage, locDisImage = this._disabledImage;
        if (this._enabled) {
            if (locNormalImage)
                locNormalImage.visible = true;
            if (locSelImage)
                locSelImage.visible = false;
            if (locDisImage)
                locDisImage.visible = false;
        } else {
            if (locDisImage) {
                if (locNormalImage)
                    locNormalImage.visible = false;
                if (locSelImage)
                    locSelImage.visible = false;
                if (locDisImage)
                    locDisImage.visible = true;
            } else {
                if (locNormalImage)
                    locNormalImage.visible = true;
                if (locSelImage)
                    locSelImage.visible = false;
            }
        }
    }
});

var _p = MenuItemSprite.prototype;

// Extended properties
/** @expose */
_p.normalImage;
defineGetterSetter(_p, "normalImage", _p.getNormalImage, _p.setNormalImage);
/** @expose */
_p.selectedImage;
defineGetterSetter(_p, "selectedImage", _p.getSelectedImage, _p.setSelectedImage);
/** @expose */
_p.disabledImage;
defineGetterSetter(_p, "disabledImage", _p.getDisabledImage, _p.setDisabledImage);

/**
 * create a menu item from sprite
 * @deprecated since v3.0 please use new MenuItemSprite(normalSprite, selectedSprite, three, four, five) instead
 * @param normalSprite - normal state image
 * @param selectedSprite - selected state image
 * @param three - disabled state image OR target node
 * @param four - callback function name in string or actual function, OR target Node
 * @param five - callback function name in string or actual function
 * @returns {MenuItemSprite}
 */
MenuItemSprite.create = function (normalSprite: any, selectedSprite: any, three: any, four: any, five: any) {
    return new MenuItemSprite(normalSprite, selectedSprite, three, four, five || undefined);
};

/**
 * MenuItemImage accepts images as items.<br/>
 * The images has 3 different states:<br/>
 * - unselected image<br/>
 * - selected image<br/>
 * - disabled image<br/>
 * <br/>
 * For best results try that all images are of the same size<br/>
 * @class * @extends MenuItemSprite
 * @param normalImage - * @param selectedImage - * @param disabledImage - * @param callback - * @param target - * @example
 * var menuItem = new MenuItemImage(normalImage, selectedImage, three, four, five);
 */
MenuItemImage = MenuItemSprite.extend(/** @lends MenuItemImage# */{

    /**
     * Constructor of MenuItemImage
     * @param normalImage - * @param selectedImage - * @param disabledImage - * @param callback - * @param target - */
    ctor: function (normalImage: any, selectedImage: any, three: any, four: any, five: any) {
        var normalSprite: any = null,
            selectedSprite: any = null,
            disabledSprite: any = null,
            callback: any = null,
            target: any = null;

        if (normalImage === undefined || normalImage === null) {
            MenuItemSprite.prototype.ctor.call(this);
        }
        else {
            normalSprite = new Sprite(normalImage);
            selectedImage &&
            (selectedSprite = new Sprite(selectedImage));

            if (four === undefined) {
                callback = three;
            }
            else if (five === undefined) {
                callback = three;
                target = four;
            }
            else if (five) {
                disabledSprite = new Sprite(three);
                callback = four;
                target = five;
            }
            MenuItemSprite.prototype.ctor.call(this, normalSprite, selectedSprite, disabledSprite, callback, target);
        }
    },

    /**
     * sets the sprite frame for the normal image
     * @param frame - */
    setNormalSpriteFrame: function (frame: any) {
        this.setNormalImage(new Sprite(frame));
    },

    /**
     * sets the sprite frame for the selected image
     * @param frame - */
    setSelectedSpriteFrame: function (frame: any) {
        this.setSelectedImage(new Sprite(frame));
    },

    /**
     * sets the sprite frame for the disabled image
     * @param frame - */
    setDisabledSpriteFrame: function (frame: any) {
        this.setDisabledImage(new Sprite(frame));
    },

    /**
     * initializes a MenuItemImage
     * @param normalImage - * @param selectedImage - * @param disabledImage - * @param callback - * @param target - * @returns {boolean}
     */
    initWithNormalImage: function (normalImage: any, selectedImage: any, disabledImage: any, callback: any, target: any) {
        var normalSprite: any = null;
        var selectedSprite: any = null;
        var disabledSprite: any = null;

        if (normalImage) {
            normalSprite = new Sprite(normalImage);
        }
        if (selectedImage) {
            selectedSprite = new Sprite(selectedImage);
        }
        if (disabledImage) {
            disabledSprite = new Sprite(disabledImage);
        }
        return this.initWithNormalSprite(normalSprite, selectedSprite, disabledSprite, callback, target);
    }
});

/**
 * creates a new menu item image
 * @deprecated since v3.0, please use new MenuItemImage(normalImage, selectedImage, three, four, five) instead.
 * @param normalImage - file name for normal state
 * @param selectedImage - image for selected state
 * @param three - Disabled image OR callback function
 * @param {String|function|Null} [four] callback function, either name in string or pass the whole function OR the target
 * @param {Node|String|function|Null} [five] Node target to run callback when clicked
 * @returns {MenuItemImage}
 */
MenuItemImage.create = function (normalImage: any, selectedImage: any, three: any, four: any, five: any) {
    return new MenuItemImage(normalImage, selectedImage, three, four, five);
};


/**
 * A simple container class that "toggles" it's inner items<br/>
 * The inner items can be any MenuItem
 * @class * @extends MenuItem
 *
 * @property subItems - - Sub items
 * @property selectedIndex - - Index of selected sub item
 *
 *@example
 * // Example
 * //create a toggle item with 2 menu items (which you can then toggle between them later)
 * var toggler = new MenuItemToggle( new MenuItemFont("On"), new MenuItemFont("Off"), this.callback, this)
 * //Note: the first param is the target, the second is the callback function, afterwards, you can pass in any number of menuitems
 *
 * //if you pass only 1 variable, then it must be a MenuItem
 * var notYetToggler = new MenuItemToggle(MenuItemFont("On"));//it is useless right now, until you add more stuff to it
 * notYetToggler.addSubItem(new MenuItemFont("Off"));
 * //this is useful for constructing a toggler without a callback function (you wish to control the behavior from somewhere else)
 */
MenuItemToggle = MenuItem.extend(/** @lends MenuItemToggle# */{
    subItems: null,

    _selectedIndex: 0,
    _opacity: null,
    _color: null,

    /**
     * Constructor of MenuItemToggle
    */
    ctor: function (/*Multiple arguments follow*/) {

        MenuItem.prototype.ctor.call(this);
        this._selectedIndex = 0;
        this.subItems = [];
        this._opacity = 0;
        this._color = color.WHITE;

        if(arguments.length > 0)
            this.initWithItems(Array.prototype.slice.apply(arguments));

    },

    /**
     * return the opacity of MenuItemToggle
     * @returns {Number}
     */
    getOpacity: function () {
        return this._opacity;
    },

    /**
     * set the opacity for MenuItemToggle
     * @param opacity - */
    setOpacity: function (opacity: any) {
        this._opacity = opacity;
        if (this.subItems && this.subItems.length > 0) {
            for (var it = 0; it < this.subItems.length; it++) {
                this.subItems[it].opacity = opacity;
            }
        }
        this._color.a = opacity;
    },

    /**
     * return the color of MenuItemToggle
     * @returns {Color}
     */
    getColor: function () {
        var locColor = this._color;
        return color(locColor.r, locColor.g, locColor.b, locColor.a);
    },

    /**
     * set the color for MenuItemToggle
     * @param Color - */
    setColor: function (color: any) {
        var locColor = this._color;
        locColor.r = color.r;
        locColor.g = color.g;
        locColor.b = color.b;

        if (this.subItems && this.subItems.length > 0) {
            for (var it = 0; it < this.subItems.length; it++) {
                this.subItems[it].setColor(color);
            }
        }

        if (color.a !== undefined && !color.a_undefined) {
            this.setOpacity(color.a);
        }
    },

    /**
     * return the index of selected
     * @returns {Number}
     */
    getSelectedIndex: function () {
        return this._selectedIndex;
    },

    /**
     * set the seleceted index for MenuItemToggle
     * @param SelectedIndex - */
    setSelectedIndex: function (SelectedIndex: any) {
        if (SelectedIndex !== this._selectedIndex) {
            this._selectedIndex = SelectedIndex;
            var currItem = this.getChildByTag(CURRENT_ITEM);
            if (currItem)
                currItem.removeFromParent(false);

            var item = this.subItems[this._selectedIndex];
            this.addChild(item, 0, CURRENT_ITEM);
            var w = item.width, h = item.height;
            this.width = w;
            this.height = h;
            item.setPosition(w / 2, h / 2);
        }
    },

    /**
     * similar to get children,return the sumItem array.
     * @returns {Array}
     */
    getSubItems: function () {
        return this.subItems;
    },

    /**
     * set the subitem for MenuItemToggle
     * @param subItems - */
    setSubItems: function (subItems: any) {
        this.subItems = subItems;
    },

    /**
     * initializes a MenuItemToggle with items
     * @param array - the rest in the array are MenuItems
     * @param secondTolast - the second item in the args array is the callback
     * @param last - the first item in the args array is a target
     * @returns {Boolean}
     */
    initWithItems: function (args: any) {
        var l = args.length;
        // passing callback.
        if (isFunction(args[args.length - 2])) {
            this.initWithCallback(args[args.length - 2], args[args.length - 1]);
            l = l - 2;
        } else if (isFunction(args[args.length - 1])) {
            this.initWithCallback(args[args.length - 1], null);
            l = l - 1;
        } else {
            this.initWithCallback(null, null);
        }

        var locSubItems = this.subItems;
        locSubItems.length = 0;
        for (var i = 0; i < l; i++) {
            if (args[i])
                locSubItems.push(args[i]);
        }
        this._selectedIndex = UINT_MAX;
        this.setSelectedIndex(0);

        this.setCascadeColorEnabled(true);
        this.setCascadeOpacityEnabled(true);

        return true;
    },

    /**
     * add the subitem for MenuItemToggle
     * @param item - */
    addSubItem: function (item: any) {
        this.subItems.push(item);
    },

    /**
     * activate the menu item
     */
    activate: function () {
        // update index
        if (this._enabled) {
            var newIndex = (this._selectedIndex + 1) % this.subItems.length;
            this.setSelectedIndex(newIndex);
        }
        MenuItem.prototype.activate.call(this);
    },

    /**
     * menu item is selected (runs callback)
     */
    selected: function () {
        MenuItem.prototype.selected.call(this);
        this.subItems[this._selectedIndex].selected();
    },

    /**
     * menu item goes back to unselected state
     */
    unselected: function () {
        MenuItem.prototype.unselected.call(this);
        this.subItems[this._selectedIndex].unselected();
    },

    /**
     * set the enable status for MenuItemToggle
     * @param enabled - */
    setEnabled: function (enabled: any) {
        if (this._enabled !== enabled) {
            MenuItem.prototype.setEnabled.call(this, enabled);
            var locItems = this.subItems;
            if (locItems && locItems.length > 0) {
                for (var it = 0; it < locItems.length; it++)
                    locItems[it].enabled = enabled;
            }
        }
    },

    /**
     * returns the selected item   (deprecated in -x, please use getSelectedItem instead.)
     * @returns {MenuItem}
     */
    selectedItem: function () {
        return this.subItems[this._selectedIndex];
    },

    /**
     * returns the selected item.
     * @returns {MenuItem}
     */
    getSelectedItem: function() {
        return this.subItems[this._selectedIndex];
    },

    /**
     * * <p>
     *     Event callback that is invoked every time when MenuItemToggle enters the 'stage'.                                   <br/>
     *     If the MenuItemToggle enters the 'stage' with a transition, this event is called when the transition starts.        <br/>
     *     During onEnter you can't access a "sister/brother" node.                                                    <br/>
     *     If you override onEnter, you must call its parent's onEnter function with this._super().
     * </p>
     */
    onEnter: function () {
        Node.prototype.onEnter.call(this);
        this.setSelectedIndex(this._selectedIndex);
    }
});

var _p = MenuItemToggle.prototype;

// Extended properties
/** @expose */
_p.selectedIndex;
defineGetterSetter(_p, "selectedIndex", _p.getSelectedIndex, _p.setSelectedIndex);


/**
 * create a simple container class that "toggles" it's inner items<br/>
 * The inner items can be any MenuItem
 * @deprecated since v3.0 please use new MenuItemToggle(params) instead
 * @returns {MenuItemToggle}
 */
MenuItemToggle.create = function (/*Multiple arguments follow*/) {
    if ((arguments.length > 0) && (arguments[arguments.length - 1] == null))
        log("parameters should not be ending with null in Javascript");
    var ret = new MenuItemToggle();
    ret.initWithItems(Array.prototype.slice.apply(arguments));
    return ret;
};
