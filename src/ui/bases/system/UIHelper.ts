import { rect } from '../../../core/cocoa/uGeometry.js'
import { textureCache } from '../../../core/textures/uTextureCache.js'
import { Sprite } from '../../../core/sprites/uSprite.js'
import { uUI } from './CocosGUI.js'
//todo maybe need change here


/**
 * uUI.helper is the singleton object which is the Helper object contains some functions for seek widget
 * @class * @name uUI.helper
 */
uUI.helper = {
    /**
     * Finds a widget whose tag equals to param tag from root widget.
     * @param root - * @param tag - * @returns {uUI.Widget}
     */
    seekWidgetByTag: function (root: any, tag: any) {
        if (!root)
            return null;
        if (root.getTag() === tag)
            return root;

        var arrayRootChildren = root.getChildren();
        var length = arrayRootChildren.length;
        for (var i = 0; i < length; i++) {
            var child = arrayRootChildren[i];
            var res = uUI.helper.seekWidgetByTag(child, tag);
            if (res !== null)
                return res;
        }
        return null;
    },

    /**
     * Finds a widget whose name equals to param name from root widget.
     * @param root - * @param name - * @returns {uUI.Widget}
     */
    seekWidgetByName: function (root: any, name: any) {
        if (!root)
            return null;
        if (root.getName() === name)
            return root;
        var arrayRootChildren = root.getChildren();
        var length = arrayRootChildren.length;
        for (var i = 0; i < length; i++) {
            var child = arrayRootChildren[i];
            var res = uUI.helper.seekWidgetByName(child, name);
            if (res !== null)
                return res;
        }
        return null;
    },

    /**
     * Finds a widget whose name equals to param name from root widget.
     * RelativeLayout will call this method to find the widget witch is needed.
     * @param root - * @param name - * @returns {uUI.Widget}
     */
    seekWidgetByRelativeName: function (root: any, name: any) {
        if (!root)
            return null;
        var arrayRootChildren = root.getChildren();
        var length = arrayRootChildren.length;
        for (var i = 0; i < length; i++) {
            var child = arrayRootChildren[i];
            var layoutParameter = child.getLayoutParameter(uUI.LayoutParameter.RELATIVE);
            if (layoutParameter && layoutParameter.getRelativeName() === name)
                return child;
        }
        return null;
    },

    /**
     * Finds a widget whose action tag equals to param name from root widget.
     * @param root - * @param tag - * @returns {uUI.Widget}
     */
    seekActionWidgetByActionTag: function (root: any, tag: any) {
        if (!root)
            return null;
        if (root.getActionTag() === tag)
            return root;
        var arrayRootChildren = root.getChildren();
        for (var i = 0; i < arrayRootChildren.length; i++) {
            var child = arrayRootChildren[i];
            var res = uUI.helper.seekActionWidgetByActionTag(child, tag);
            if (res !== null)
                return res;
        }
        return null;
    },

    _activeLayout: true,
    /**
     * Refresh object and it's children layout state
     * @param rootNode - */
    doLayout: function (rootNode: any) {
        if (!this._activeLayout)
            return;
        var children = rootNode.getChildren(), node: any;
        for(var i = 0, len = children.length;i < len; i++) {
            node = children[i];
            var com = node.getComponent(uUI.LayoutComponent.NAME);
            var parent = node.getParent();
            if (null != com && null !== parent && com.refreshLayout)
                com.refreshLayout();
        }
    },

    changeLayoutSystemActiveState: function (active: any) {
        this._activeLayout = active;
    },

    /**
     * restrict capInsetSize, when the capInsets' width is larger than the textureSize, it will restrict to 0,   <br/>
     * the height goes the same way as width.
     * @param capInsets - * @param textureSize - */
    restrictCapInsetRect: function (capInsets: any, textureSize: any) {
        var x = capInsets.x, y = capInsets.y;
        var width = capInsets.width, height = capInsets.height;

        if (textureSize.width < width) {
            x = 0.0;
            width = 0.0;
        }
        if (textureSize.height < height) {
            y = 0.0;
            height = 0.0;
        }
        return rect(x, y, width, height);
    },

    _createSpriteFromBase64: function (base64String: any, key: any) {
        var texture2D = textureCache.getTextureForKey(key);

        if (!texture2D) {
            var image = new Image();
            image.src = base64String;
            textureCache.cacheImage(key, image);
            texture2D = textureCache.getTextureForKey(key);
        }

        var sprite = new Sprite(texture2D);

        return sprite;
    }
};
