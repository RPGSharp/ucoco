import { renderer } from '../../../components/uBoot.js'
import { p } from '../../../core/cocoa/uGeometry.js'
import { Node } from '../../../core/base-nodes/uNode.js'
import { assert } from '../../../RuntimeState.js'
import { DrawNode } from '../../../shape-nodes/uDrawNode.js'
import { Sprite } from '../../../core/sprites/uSprite.js'
import { LayerColor } from '../../../core/layers/uLayer.js'
import { LayerGradient } from '../../../core/layers/uLayer.js'
import { FLT_MAX } from '../../../core/platform/uMacro.js'
import { pLength } from '../../../core/support/uPointExtension.js'
import { pSub } from '../../../core/support/uPointExtension.js'
import { log } from '../../../components/uDebugger.js'
import { _renderType } from '../../../components/uBoot.js'
import { game } from '../../../components/uBoot.js'
import { defineGetterSetter } from '../../../core/platform/uClass.js'
import { uUI } from '../system/CocosGUI.js'
import { rect, size } from '../../../core/cocoa/uGeometry.js'
import { color } from '../../../core/platform/uTypes.js'
/**
 * uUI.Layout is the base class of  uUI.PageView and uUI.ScrollView, it does layout by layout manager
 *  and clips area by its _clippingStencil when clippingEnabled is true.
 * @class * @extends uUI.Widget
 *
 * @property clippingEnabled - - Indicate whether clipping is enabled
 * @property clippingType - * @property layoutType - *
 */
uUI.Layout = uUI.Widget.extend(/** @lends uUI.Layout# */{
    _clippingEnabled: false,
    _backGroundScale9Enabled: null,
    _backGroundImage: null,
    _backGroundImageFileName: null,
    _backGroundImageCapInsets: null,
    _colorType: null,
    _bgImageTexType: uUI.Widget.LOCAL_TEXTURE,
    _colorRender: null,
    _gradientRender: null,
    _color: null,
    _startColor: null,
    _endColor: null,
    _alongVector: null,
    _opacity: 255,
    _backGroundImageTextureSize: null,
    _layoutType: null,
    _doLayoutDirty: true,
    _clippingRectDirty: true,
    _clippingType: null,
    _clippingStencil: null,
    _scissorRectDirty: false,
    _clippingRect: null,
    _clippingParent: null,
    _className: "Layout",
    _backGroundImageColor: null,
    _finalPositionX: 0,
    _finalPositionY: 0,

    _backGroundImageOpacity: 0,

    _loopFocus: false,                                                          //whether enable loop focus or not
    __passFocusToChild: true,                                                  //on default, it will pass the focus to the next nearest widget
    _isFocusPassing: false,                                                      //when finding the next focused widget, use this variable to pass focus between layout & widget
    _isInterceptTouch: false,

    /**
     * Allocates and initializes an UILayout.
     * Constructor of uUI.Layout
     * @function
     * @example
     * // example
     * var uiLayout = new uUI.Layout();
     */
    ctor: function () {
        this._layoutType = uUI.Layout.ABSOLUTE;
        this._widgetType = uUI.Widget.TYPE_CONTAINER;
        this._clippingType = uUI.Layout.CLIPPING_SCISSOR;
        this._colorType = uUI.Layout.BG_COLOR_NONE;

        uUI.Widget.prototype.ctor.call(this);

        this.ignoreContentAdaptWithSize(false);
        this.setContentSize(size(0, 0));
        this.setAnchorPoint(0, 0);
        this.onPassFocusToChild = this._findNearestChildWidgetIndex.bind(this);

        this._backGroundImageCapInsets = rect(0, 0, 0, 0);

        this._color = color(255, 255, 255, 255);
        this._startColor = color(255, 255, 255, 255);
        this._endColor = color(255, 255, 255, 255);
        this._alongVector = p(0, -1);
        this._backGroundImageTextureSize = size(0, 0);

        this._clippingRect = rect(0, 0, 0, 0);
        this._backGroundImageColor = color(255, 255, 255, 255);
    },

    /**
     * Calls its parent's onEnter, and calls its clippingStencil's onEnter if clippingStencil isn't null.
     * @override
     */
    onEnter: function () {
        uUI.Widget.prototype.onEnter.call(this);
        if (this._clippingStencil)
            this._clippingStencil._performRecursive(Node._stateCallbackType.onEnter);
        this._doLayoutDirty = true;
        this._clippingRectDirty = true;
    },

    /**
     *  Calls its parent's onExit, and calls its clippingStencil's onExit if clippingStencil isn't null.
     *  @override
     */
    onExit: function () {
        uUI.Widget.prototype.onExit.call(this);
        if (this._clippingStencil)
            this._clippingStencil._performRecursive(Node._stateCallbackType.onExit);
    },

    /**
     * <p>
     *     Calls adaptRenderers (its subclass will override it.) and do layout.
     *     If clippingEnabled is true, it will clip/scissor area.
     * </p>
     * @override
     * @param {Node} [parent]
     */
    visit: function (parent: any) {
        var cmd = this._renderCmd, parentCmd = parent ? parent._renderCmd : null;

        // quick return if not visible
        if (!this._visible) {
            cmd._propagateFlagsDown(parentCmd);
            return;
        }

        this._adaptRenderers();
        this._doLayout();
cmd.visit(parentCmd);

        var stencilClipping = this._clippingEnabled && this._clippingType === uUI.Layout.CLIPPING_STENCIL;
        var scissorClipping = this._clippingEnabled && this._clippingType === uUI.Layout.CLIPPING_SCISSOR;
        
        if (stencilClipping) {
            cmd.stencilClippingVisit(parentCmd);
        }
        else if (scissorClipping) {
            cmd.scissorClippingVisit(parentCmd);
        }

        var i: any, children = this._children, len = children.length, child: any;
        var j: any, pChildren = this._protectedChildren, pLen = pChildren.length, pChild: any;

        if (this._reorderChildDirty) this.sortAllChildren();
        if (this._reorderProtectedChildDirty) this.sortAllProtectedChildren();
        // draw children zOrder < 0
        for (i = 0; i < len; i++) {
            child = children[i];
            if (child._localZOrder < 0) {
                child.visit(this);
            }
            else break;
        }
        for (j = 0; j < pLen; j++) {
            pChild = pChildren[j];
            if (pChild._localZOrder < 0) {
                cmd._changeProtectedChild(pChild);
                pChild.visit(this);
            }
            else break;
        }
        // draw children zOrder >= 0
        for (; i < len; i++) {
            children[i].visit(this);
        }
        for (; j < pLen; j++) {
            pChild = pChildren[j];
            cmd._changeProtectedChild(pChild);
            pChild.visit(this);
        }

        if (stencilClipping) {
            cmd.postStencilVisit();
        }
        else if (scissorClipping) {
            cmd.postScissorVisit();
        }

        cmd._dirtyFlag = 0;
    },

    /**
     * If a layout is loop focused which means that the focus movement will be inside the layout
     * @param loop - pass true to let the focus movement loop inside the layout
     */
    setLoopFocus: function (loop: any) {
        this._loopFocus = loop;
    },

    /**
     * Gets whether enable focus loop
     * @returns {boolean}  If focus loop is enabled, then it will return true, otherwise it returns false. The default value is false.
     */
    isLoopFocus: function () {
        return this._loopFocus;
    },

    /**
     * Specifies whether the layout pass its focus to its child
     * @param pass To specify whether the layout pass its focus to its child
     */
    setPassFocusToChild: function (pass: any) {
        this.__passFocusToChild = pass;
    },

    /**
     * Returns whether the layout will pass the focus to its children or not. The default value is true
     * @returns {boolean} To query whether the layout will pass the focus to its children or not. The default value is true
     */
    isPassFocusToChild: function () {
        return this.__passFocusToChild;
    },

    /**
     * When a widget is in a layout, you could call this method to get the next focused widget within a specified direction.
     * If the widget is not in a layout, it will return itself
     * @param direction - the direction to look for the next focused widget in a layout
     * @param current - the current focused widget
     * @returns {uUI.Widget} return the index of widget in the layout
     */
    findNextFocusedWidget: function (direction: any, current: any) {
        if (this._isFocusPassing || this.isFocused()) {
            var parent = this.getParent();
            this._isFocusPassing = false;
            if (this.__passFocusToChild) {
                var w = this._passFocusToChild(direction, current);
                if (w instanceof uUI.Layout && parent) {
                    parent._isFocusPassing = true;
                    return parent.findNextFocusedWidget(direction, this);
                }
                return w;
            }

            if (null == parent || !(parent instanceof uUI.Layout))
                return this;
            parent._isFocusPassing = true;
            return parent.findNextFocusedWidget(direction, this);
        } else if (current.isFocused() || current instanceof uUI.Layout) {
            if (this._layoutType === uUI.Layout.LINEAR_HORIZONTAL) {
                switch (direction) {
                    case uUI.Widget.LEFT:
                        return this._getPreviousFocusedWidget(direction, current);
                        break;
                    case uUI.Widget.RIGHT:
                        return this._getNextFocusedWidget(direction, current);
                        break;
                    case uUI.Widget.DOWN:
                    case uUI.Widget.UP:
                        if (this._isLastWidgetInContainer(this, direction)) {
                            if (this._isWidgetAncestorSupportLoopFocus(current, direction))
                                return uUI.Widget.prototype.findNextFocusedWidget.call(this, direction, this);
                            return current;
                        } else {
                            return uUI.Widget.prototype.findNextFocusedWidget.call(this, direction, this);
                        }
                        break;
                    default:
                        assert(0, "Invalid Focus Direction");
                        return current;
                }
            } else if (this._layoutType === uUI.Layout.LINEAR_VERTICAL) {
                switch (direction) {
                    case uUI.Widget.LEFT:
                    case uUI.Widget.RIGHT:
                        if (this._isLastWidgetInContainer(this, direction)) {
                            if (this._isWidgetAncestorSupportLoopFocus(current, direction))
                                return uUI.Widget.prototype.findNextFocusedWidget.call(this, direction, this);
                            return current;
                        }
                        else
                            return uUI.Widget.prototype.findNextFocusedWidget.call(this, direction, this);
                        break;
                    case uUI.Widget.DOWN:
                        return this._getNextFocusedWidget(direction, current);
                        break;
                    case uUI.Widget.UP:
                        return this._getPreviousFocusedWidget(direction, current);
                        break;
                    default:
                        assert(0, "Invalid Focus Direction");
                        return current;
                }
            } else {
                assert(0, "Un Supported Layout type, please use VBox and HBox instead!!!");
                return current;
            }
        } else
            return current;
    },

    /**
     * To specify a user-defined functor to decide which child widget of the layout should get focused
     * @function
     * @param direction - * @param current - */
    onPassFocusToChild: null,

    /**
     * Adds a widget to the container.
     * @param widget - * @param {Number} [zOrder]
     * @param {Number|string} [tag] tag or name
     * @override
     */
    addChild: function (widget: any, zOrder: any, tag: any) {
        if ((widget instanceof uUI.Widget)) {
            this._supplyTheLayoutParameterLackToChild(widget);
        }
        uUI.Widget.prototype.addChild.call(this, widget, zOrder, tag);
        this._doLayoutDirty = true;
    },

    /**
     * Removes child widget from uUI.Layout, and sets the layout dirty flag to true.
     * @param widget - * @param {Boolean} [cleanup=true]
     * @override
     */
    removeChild: function (widget: any, cleanup: any) {
        uUI.Widget.prototype.removeChild.call(this, widget, cleanup);
        this._doLayoutDirty = true;
    },

    /**
     * Removes all children from the container with a cleanup, and sets the layout dirty flag to true.
     * @param cleanup - */
    removeAllChildren: function (cleanup: any) {
        uUI.Widget.prototype.removeAllChildren.call(this, cleanup);
        this._doLayoutDirty = true;
    },

    /**
     * Removes all children from the container, do a cleanup to all running actions depending on the cleanup parameter,
     * and sets the layout dirty flag to true.
     * @param cleanup - true if all running actions on all children nodes should be cleanup, false otherwise.
     */
    removeAllChildrenWithCleanup: function (cleanup: any) {
        uUI.Widget.prototype.removeAllChildrenWithCleanup.call(this, cleanup);
        this._doLayoutDirty = true;
    },

    /**
     * Gets if layout is clipping enabled.
     * @returns {Boolean} if layout is clipping enabled.
     */
    isClippingEnabled: function () {
        return this._clippingEnabled;
    },

    /**
     * Changes if layout can clip it's content and locChild.
     * If you really need this, please enable it. But it would reduce the rendering efficiency.
     * @param able - clipping enabled.
     */
    setClippingEnabled: function (able: any) {
        if (able === this._clippingEnabled)
            return;
        this._clippingEnabled = able;
        switch (this._clippingType) {
            case uUI.Layout.CLIPPING_SCISSOR:
            case uUI.Layout.CLIPPING_STENCIL:
                if (able) {
                    this._clippingStencil = new DrawNode();
                    this._renderCmd.rebindStencilRendering(this._clippingStencil);
                    if (this._running)
                        this._clippingStencil._performRecursive(Node._stateCallbackType.onEnter);
                    this._setStencilClippingSize(this._contentSize);
                } else {
                    if (this._running && this._clippingStencil)
                        this._clippingStencil._performRecursive(Node._stateCallbackType.onExit);
                    this._clippingStencil = null;
                }
                break;
            default:
                break;
        }
    },

    /**
     * Sets clipping type to uUI.Layout
     * @param type - */
    setClippingType: function (type: any) {
        if (type === this._clippingType)
            return;
        var clippingEnabled = this.isClippingEnabled();
        this.setClippingEnabled(false);
        this._clippingType = type;
        this.setClippingEnabled(clippingEnabled);
    },

    /**
     * Gets clipping type of uUI.Layout
     * @returns {uUI.Layout.CLIPPING_STENCIL|uUI.Layout.CLIPPING_SCISSOR}
     */
    getClippingType: function () {
        return this._clippingType;
    },

    _setStencilClippingSize: function (size: any) {
        if (this._clippingEnabled) {
            var rect = [];
            rect[0] = p(0, 0);
            rect[1] = p(size.width, 0);
            rect[2] = p(size.width, size.height);
            rect[3] = p(0, size.height);
            var green = color.GREEN;
            this._clippingStencil.clear();
            this._clippingStencil.setLocalBB && this._clippingStencil.setLocalBB(0, 0, size.width, size.height);
            this._clippingStencil.drawPoly(rect, 4, green, 0, green);
        }
    },

    _getClippingRect: function () {
        if (this._clippingRectDirty) {
            var worldPos = this.convertToWorldSpace(p(0, 0));
            var t = this.getNodeToWorldTransform();
            var scissorWidth = this._contentSize.width * t.a;
            var scissorHeight = this._contentSize.height * t.d;
            var parentClippingRect: any;
            var parent = this;

            while (parent) {
                parent = parent.getParent();
                if (parent && parent instanceof uUI.Layout && parent.isClippingEnabled()) {
                    this._clippingParent = parent;
                    break;
                }
            }

            if (this._clippingParent) {
                parentClippingRect = this._clippingParent._getClippingRect();

                this._clippingRect.x = Math.max(worldPos.x, parentClippingRect.x);
                this._clippingRect.y = Math.max(worldPos.y, parentClippingRect.y);

                var right = Math.min(worldPos.x + scissorWidth, parentClippingRect.x + parentClippingRect.width);
                var top = Math.min(worldPos.y + scissorHeight, parentClippingRect.y + parentClippingRect.height);

                this._clippingRect.width = Math.max(0.0, right - this._clippingRect.x);
                this._clippingRect.height = Math.max(0.0, top - this._clippingRect.y);
            } else {
                this._clippingRect.x = worldPos.x;
                this._clippingRect.y = worldPos.y;
                this._clippingRect.width = scissorWidth;
                this._clippingRect.height = scissorHeight;
            }
            this._clippingRectDirty = false;
        }
        return this._clippingRect;
    },

    _onSizeChanged: function () {
        uUI.Widget.prototype._onSizeChanged.call(this);
        var locContentSize = this._contentSize;
        this._setStencilClippingSize(locContentSize);
        this._doLayoutDirty = true;
        this._clippingRectDirty = true;
        if (this._backGroundImage) {
            this._backGroundImage.setPosition(locContentSize.width * 0.5, locContentSize.height * 0.5);
            if (this._backGroundScale9Enabled && this._backGroundImage instanceof uUI.Scale9Sprite)
                this._backGroundImage.setPreferredSize(locContentSize);
        }
        if (this._colorRender)
            this._colorRender.setContentSize(locContentSize);
        if (this._gradientRender)
            this._gradientRender.setContentSize(locContentSize);
    },

    /**
     * Sets background image use scale9 renderer.
     * @param able - true that use scale9 renderer, false otherwise.
     */
    setBackGroundImageScale9Enabled: function (able: any) {
        if (this._backGroundScale9Enabled === able)
            return;
        this.removeProtectedChild(this._backGroundImage);
        this._backGroundImage = null;
        this._backGroundScale9Enabled = able;
        this._addBackGroundImage();
        this.setBackGroundImage(this._backGroundImageFileName, this._bgImageTexType);
        this.setBackGroundImageCapInsets(this._backGroundImageCapInsets);
    },

    /**
     * Get whether background image is use scale9 renderer.
     * @returns {Boolean}
     */
    isBackGroundImageScale9Enabled: function () {
        return this._backGroundScale9Enabled;
    },

    /**
     * Sets a background image for layout
     * @param fileName - * @param texType - */
    setBackGroundImage: function (fileName: any, texType: any) {
        if (!fileName)
            return;
        texType = texType || uUI.Widget.LOCAL_TEXTURE;
        if (this._backGroundImage === null) {
            this._addBackGroundImage();
            this.setBackGroundImageScale9Enabled(this._backGroundScale9Enabled);
        }
        this._backGroundImageFileName = fileName;
        this._bgImageTexType = texType;
        var locBackgroundImage = this._backGroundImage;
        switch (this._bgImageTexType) {
            case uUI.Widget.LOCAL_TEXTURE:
                locBackgroundImage.initWithFile(fileName);
                break;
            case uUI.Widget.PLIST_TEXTURE:
                locBackgroundImage.initWithSpriteFrameName(fileName);
                break;
            default:
                break;
        }
        if (this._backGroundScale9Enabled)
            locBackgroundImage.setPreferredSize(this._contentSize);

        this._backGroundImageTextureSize = locBackgroundImage.getContentSize();
        locBackgroundImage.setPosition(this._contentSize.width * 0.5, this._contentSize.height * 0.5);
        this._updateBackGroundImageColor();
    },

    /**
     * Sets a background image CapInsets for layout, if the background image is a scale9 render.
     * @param capInsets - capinsets of background image.
     */
    setBackGroundImageCapInsets: function (capInsets: any) {
        if (!capInsets)
            return;
        var locInsets = this._backGroundImageCapInsets;
        locInsets.x = capInsets.x;
        locInsets.y = capInsets.y;
        locInsets.width = capInsets.width;
        locInsets.height = capInsets.height;
        if (this._backGroundScale9Enabled)
            this._backGroundImage.setCapInsets(capInsets);
    },

    /**
     * Gets background image capinsets of uUI.Layout.
     * @returns {Rect}
     */
    getBackGroundImageCapInsets: function () {
        return rect(this._backGroundImageCapInsets);
    },

    _supplyTheLayoutParameterLackToChild: function (locChild: any) {
        if (!locChild) {
            return;
        }
        switch (this._layoutType) {
            case uUI.Layout.ABSOLUTE:
                break;
            case uUI.Layout.LINEAR_HORIZONTAL:
            case uUI.Layout.LINEAR_VERTICAL:
                var layoutParameter = locChild.getLayoutParameter(uUI.LayoutParameter.LINEAR);
                if (!layoutParameter)
                    locChild.setLayoutParameter(new uUI.LinearLayoutParameter());
                break;
            case uUI.Layout.RELATIVE:
                var layoutParameter = locChild.getLayoutParameter(uUI.LayoutParameter.RELATIVE);
                if (!layoutParameter)
                    locChild.setLayoutParameter(new uUI.RelativeLayoutParameter());
                break;
            default:
                break;
        }
    },

    _addBackGroundImage: function () {
        var contentSize = this._contentSize;
        if (this._backGroundScale9Enabled) {
            this._backGroundImage = new uUI.Scale9Sprite();
            this._backGroundImage.setPreferredSize(contentSize);
        } else
            this._backGroundImage = new Sprite();
        this.addProtectedChild(this._backGroundImage, uUI.Layout.BACKGROUND_IMAGE_ZORDER, -1);
        this._backGroundImage.setPosition(contentSize.width * 0.5, contentSize.height * 0.5);
    },

    /**
     * Remove the background image of uUI.Layout.
     */
    removeBackGroundImage: function () {
        if (!this._backGroundImage)
            return;
        this.removeProtectedChild(this._backGroundImage);
        this._backGroundImage = null;
        this._backGroundImageFileName = "";
        this._backGroundImageTextureSize.width = 0;
        this._backGroundImageTextureSize.height = 0;
    },

    /**
     * Sets Color Type for uUI.Layout.
     * @param type - */
    setBackGroundColorType: function (type: any) {
        if (this._colorType === type)
            return;
        switch (this._colorType) {
            case uUI.Layout.BG_COLOR_NONE:
                if (this._colorRender) {
                    this.removeProtectedChild(this._colorRender);
                    this._colorRender = null;
                }
                if (this._gradientRender) {
                    this.removeProtectedChild(this._gradientRender);
                    this._gradientRender = null;
                }
                break;
            case uUI.Layout.BG_COLOR_SOLID:
                if (this._colorRender) {
                    this.removeProtectedChild(this._colorRender);
                    this._colorRender = null;
                }
                break;
            case uUI.Layout.BG_COLOR_GRADIENT:
                if (this._gradientRender) {
                    this.removeProtectedChild(this._gradientRender);
                    this._gradientRender = null;
                }
                break;
            default:
                break;
        }
        this._colorType = type;
        switch (this._colorType) {
            case uUI.Layout.BG_COLOR_NONE:
                break;
            case uUI.Layout.BG_COLOR_SOLID:
                this._colorRender = new LayerColor();
                this._colorRender.setContentSize(this._contentSize);
                this._colorRender.setOpacity(this._opacity);
                this._colorRender.setColor(this._color);
                this.addProtectedChild(this._colorRender, uUI.Layout.BACKGROUND_RENDERER_ZORDER, -1);
                break;
            case uUI.Layout.BG_COLOR_GRADIENT:
                this._gradientRender = new LayerGradient(color(255, 0, 0, 255), color(0, 255, 0, 255));
                this._gradientRender.setContentSize(this._contentSize);
                this._gradientRender.setOpacity(this._opacity);
                this._gradientRender.setStartColor(this._startColor);
                this._gradientRender.setEndColor(this._endColor);
                this._gradientRender.setVector(this._alongVector);
                this.addProtectedChild(this._gradientRender, uUI.Layout.BACKGROUND_RENDERER_ZORDER, -1);
                break;
            default:
                break;
        }
    },

    /**
     * Get background color type of uUI.Layout.
     * @returns {uUI.Layout.BG_COLOR_NONE|uUI.Layout.BG_COLOR_SOLID|uUI.Layout.BG_COLOR_GRADIENT}
     */
    getBackGroundColorType: function () {
        return this._colorType;
    },

    /**
     * Sets background color for layout, if color type is Layout.COLOR_SOLID
     * @param color - * @param {Color} [endColor]
     */
    setBackGroundColor: function (color: any, endColor: any) {
        if (!endColor) {
            this._color.r = color.r;
            this._color.g = color.g;
            this._color.b = color.b;
            if (this._colorRender)
                this._colorRender.setColor(color);
        } else {
            this._startColor.r = color.r;
            this._startColor.g = color.g;
            this._startColor.b = color.b;
            if (this._gradientRender)
                this._gradientRender.setStartColor(color);

            this._endColor.r = endColor.r;
            this._endColor.g = endColor.g;
            this._endColor.b = endColor.b;
            if (this._gradientRender)
                this._gradientRender.setEndColor(endColor);
        }
    },

    /**
     * Gets background color of uUI.Layout, if color type is Layout.COLOR_SOLID.
     * @returns {Color}
     */
    getBackGroundColor: function () {
        var tmpColor = this._color;
        return color(tmpColor.r, tmpColor.g, tmpColor.b, tmpColor.a);
    },

    /**
     * Gets background start color of uUI.Layout
     * @returns {Color}
     */
    getBackGroundStartColor: function () {
        var tmpColor = this._startColor;
        return color(tmpColor.r, tmpColor.g, tmpColor.b, tmpColor.a);
    },

    /**
     * Gets background end color of uUI.Layout
     * @returns {Color}
     */
    getBackGroundEndColor: function () {
        var tmpColor = this._endColor;
        return color(tmpColor.r, tmpColor.g, tmpColor.b, tmpColor.a);
    },

    /**
     * Sets background opacity to uUI.Layout.
     * @param opacity - */
    setBackGroundColorOpacity: function (opacity: any) {
        this._opacity = opacity;
        switch (this._colorType) {
            case uUI.Layout.BG_COLOR_NONE:
                break;
            case uUI.Layout.BG_COLOR_SOLID:
                this._colorRender.setOpacity(opacity);
                break;
            case uUI.Layout.BG_COLOR_GRADIENT:
                this._gradientRender.setOpacity(opacity);
                break;
            default:
                break;
        }
    },

    /**
     * Get background opacity value of uUI.Layout.
     * @returns {Number}
     */
    getBackGroundColorOpacity: function () {
        return this._opacity;
    },

    /**
     * Sets background color vector for layout, if color type is Layout.COLOR_GRADIENT
     * @param vector - */
    setBackGroundColorVector: function (vector: any) {
        this._alongVector.x = vector.x;
        this._alongVector.y = vector.y;
        if (this._gradientRender) {
            this._gradientRender.setVector(vector);
        }
    },

    /**
     *  Gets background color vector of uUI.Layout, if color type is Layout.COLOR_GRADIENT
     * @returns {Point}
     */
    getBackGroundColorVector: function () {
        return this._alongVector;
    },

    /**
     * Sets backGround image color
     * @param color - */
    setBackGroundImageColor: function (color: any) {
        this._backGroundImageColor.r = color.r;
        this._backGroundImageColor.g = color.g;
        this._backGroundImageColor.b = color.b;

        this._updateBackGroundImageColor();
    },

    /**
     * Sets backGround image Opacity
     * @param opacity - */
    setBackGroundImageOpacity: function (opacity: any) {
        this._backGroundImageColor.a = opacity;
        this.getBackGroundImageColor();
    },

    /**
     * Gets backGround image color
     * @returns {Color}
     */
    getBackGroundImageColor: function () {
        var color = this._backGroundImageColor;
        return color(color.r, color.g, color.b, color.a);
    },

    /**
     * Gets backGround image opacity
     * @returns {Number}
     */
    getBackGroundImageOpacity: function () {
        return this._backGroundImageColor.a;
    },

    _updateBackGroundImageColor: function () {
        if (this._backGroundImage)
            this._backGroundImage.setColor(this._backGroundImageColor);
    },

    /**
     * Gets background image texture size.
     * @returns {Size}
     */
    getBackGroundImageTextureSize: function () {
        return this._backGroundImageTextureSize;
    },

    /**
     * Sets LayoutType to uUI.Layout, LayoutManager will do layout by layout type..
     * @param type - */
    setLayoutType: function (type: any) {
        this._layoutType = type;
        var layoutChildrenArray = this._children;
        var locChild = null;
        for (var i = 0; i < layoutChildrenArray.length; i++) {
            locChild = layoutChildrenArray[i];
            if (locChild instanceof uUI.Widget)
                this._supplyTheLayoutParameterLackToChild(locChild);
        }
        this._doLayoutDirty = true;
    },

    /**
     * Gets LayoutType of uUI.Layout.
     * @returns {null}
     */
    getLayoutType: function () {
        return this._layoutType;
    },

    /**
     * request to refresh widget layout, it will do layout at visit calls
     */
    requestDoLayout: function () {
        this._doLayoutDirty = true;
    },

    _doLayout: function () {
        if (!this._doLayoutDirty)
            return;

        this.sortAllChildren();

        var executant = uUI.getLayoutManager(this._layoutType);
        if (executant)
            executant._doLayout(this);
        this._doLayoutDirty = false;
    },

    _getLayoutContentSize: function () {
        return this.getContentSize();
    },

    _getLayoutElements: function () {
        return this.getChildren();
    },

    _updateBackGroundImageOpacity: function () {
        if (this._backGroundImage)
            this._backGroundImage.setOpacity(this._backGroundImageOpacity);
    },

    _updateBackGroundImageRGBA: function () {
        if (this._backGroundImage) {
            this._backGroundImage.setColor(this._backGroundImageColor);
            this._backGroundImage.setOpacity(this._backGroundImageOpacity);
        }
    },

    /**
     * Gets the content size of the layout, it will accumulate all its children's content size
     * @returns {Size}
     * @private
     */
    _getLayoutAccumulatedSize: function () {
        var children = this.getChildren();
        var layoutSize = size(0, 0);
        var widgetCount = 0, locSize: any;
        for (var i = 0, len = children.length; i < len; i++) {
            var layout = children[i];
            if (null !== layout && layout instanceof uUI.Layout) {
                locSize = layout._getLayoutAccumulatedSize();
                layoutSize.width += locSize.width;
                layoutSize.height += locSize.height;
            } else {
                if (layout instanceof uUI.Widget) {
                    widgetCount++;
                    var m = layout.getLayoutParameter().getMargin();
                    locSize = layout.getContentSize();
                    layoutSize.width += locSize.width + (m.right + m.left) * 0.5;
                    layoutSize.height += locSize.height + (m.top + m.bottom) * 0.5;
                }
            }
        }

        //substract extra size
        var type = this.getLayoutType();
        if (type === uUI.Layout.LINEAR_HORIZONTAL)
            layoutSize.height = layoutSize.height - layoutSize.height / widgetCount * (widgetCount - 1);

        if (type === uUI.Layout.LINEAR_VERTICAL)
            layoutSize.width = layoutSize.width - layoutSize.width / widgetCount * (widgetCount - 1);
        return layoutSize;
    },

    /**
     * When the layout get focused, it the layout pass the focus to its child, it will use this method to determine which child      <br/>
     * will get the focus.  The current algorithm to determine which child will get focus is nearest-distance-priority algorithm
     * @param direction - next focused widget direction
     * @param baseWidget - * @returns {Number}
     * @private
     */
    _findNearestChildWidgetIndex: function (direction: any, baseWidget: any) {
        if (baseWidget == null || baseWidget === this)
            return this._findFirstFocusEnabledWidgetIndex();

        var index = 0, locChildren = this.getChildren();
        var count = locChildren.length, widgetPosition: any;

        var distance = FLT_MAX, found = 0;
        if (direction === uUI.Widget.LEFT || direction === uUI.Widget.RIGHT || direction === uUI.Widget.DOWN || direction === uUI.Widget.UP) {
            widgetPosition = this._getWorldCenterPoint(baseWidget);
            while (index < count) {
                var w = locChildren[index];
                if (w && w instanceof uUI.Widget && w.isFocusEnabled()) {
                    var length = (w instanceof uUI.Layout) ? w._calculateNearestDistance(baseWidget)
                        : pLength(pSub(this._getWorldCenterPoint(w), widgetPosition));
                    if (length < distance) {
                        found = index;
                        distance = length;
                    }
                }
                index++;
            }
            return found;
        }
        log("invalid focus direction!");
        return 0;
    },

    /**
     * When the layout get focused, it the layout pass the focus to its child, it will use this method to determine which child
     * will get the focus.  The current algorithm to determine which child will get focus is farthest-distance-priority algorithm
     * @param direction - next focused widget direction
     * @param baseWidget - * @returns {Number} The index of child widget in the container
     * @private
     */
    _findFarthestChildWidgetIndex: function (direction: any, baseWidget: any) {
        if (baseWidget == null || baseWidget === this)
            return this._findFirstFocusEnabledWidgetIndex();

        var index = 0, locChildren = this.getChildren();
        var count = locChildren.length;

        var distance = -FLT_MAX, found = 0;
        if (direction === uUI.Widget.LEFT || direction === uUI.Widget.RIGHT || direction === uUI.Widget.DOWN || direction === uUI.Widget.UP) {
            var widgetPosition = this._getWorldCenterPoint(baseWidget);
            while (index < count) {
                var w = locChildren[index];
                if (w && w instanceof uUI.Widget && w.isFocusEnabled()) {
                    var length = (w instanceof uUI.Layout) ? w._calculateFarthestDistance(baseWidget)
                        : pLength(pSub(this._getWorldCenterPoint(w), widgetPosition));
                    if (length > distance) {
                        found = index;
                        distance = length;
                    }
                }
                index++;
            }
            return found;
        }
        log("invalid focus direction!!!");
        return 0;
    },

    /**
     * calculate the nearest distance between the baseWidget and the children of the layout
     * @param baseWidget - the base widget which will be used to calculate the distance between the layout's children and itself
     * @returns {Number} return the nearest distance between the baseWidget and the layout's children
     * @private
     */
    _calculateNearestDistance: function (baseWidget: any) {
        var distance = FLT_MAX;
        var widgetPosition = this._getWorldCenterPoint(baseWidget);
        var locChildren = this._children;

        for (var i = 0, len = locChildren.length; i < len; i++) {
            var widget = locChildren[i], length: any;
            if (widget instanceof uUI.Layout)
                length = widget._calculateNearestDistance(baseWidget);
            else {
                if (widget instanceof uUI.Widget && widget.isFocusEnabled())
                    length = pLength(pSub(this._getWorldCenterPoint(widget), widgetPosition));
                else
                    continue;
            }
            if (length < distance)
                distance = length;
        }
        return distance;
    },

    /**
     * calculate the farthest distance between the baseWidget and the children of the layout
     * @param baseWidget
     * @returns {number}
     * @private
     */
    _calculateFarthestDistance: function (baseWidget: any) {
        var distance = -FLT_MAX;
        var widgetPosition = this._getWorldCenterPoint(baseWidget);
        var locChildren = this._children;

        for (var i = 0, len = locChildren.length; i < len; i++) {
            var layout = locChildren[i];
            var length: any;
            if (layout instanceof uUI.Layout)
                length = layout._calculateFarthestDistance(baseWidget);
            else {
                if (layout instanceof uUI.Widget && layout.isFocusEnabled()) {
                    var wPosition = this._getWorldCenterPoint(layout);
                    length = pLength(pSub(wPosition, widgetPosition));
                } else
                    continue;
            }

            if (length > distance)
                distance = length;
        }
        return distance;
    },

    /**
     * when a layout pass the focus to it's child, use this method to determine which algorithm to use, nearest or farthest distance algorithm or not
     * @param direction
     * @param baseWidget
     * @private
     */
    _findProperSearchingFunctor: function (direction: any, baseWidget: any) {
        if (baseWidget === undefined)
            return;

        var previousWidgetPosition = this._getWorldCenterPoint(baseWidget);
        var widgetPosition = this._getWorldCenterPoint(this._findFirstNonLayoutWidget());
        if (direction === uUI.Widget.LEFT) {
            this.onPassFocusToChild = (previousWidgetPosition.x > widgetPosition.x) ? this._findNearestChildWidgetIndex
                : this._findFarthestChildWidgetIndex;
        } else if (direction === uUI.Widget.RIGHT) {
            this.onPassFocusToChild = (previousWidgetPosition.x > widgetPosition.x) ? this._findFarthestChildWidgetIndex
                : this._findNearestChildWidgetIndex;
        } else if (direction === uUI.Widget.DOWN) {
            this.onPassFocusToChild = (previousWidgetPosition.y > widgetPosition.y) ? this._findNearestChildWidgetIndex
                : this._findFarthestChildWidgetIndex;
        } else if (direction === uUI.Widget.UP) {
            this.onPassFocusToChild = (previousWidgetPosition.y < widgetPosition.y) ? this._findNearestChildWidgetIndex
                : this._findFarthestChildWidgetIndex;
        } else
            log("invalid direction!");
    },

    /**
     * find the first non-layout widget in this layout
     * @returns {uUI.Widget}
     * @private
     */
    _findFirstNonLayoutWidget: function () {
        var locChildren = this._children;
        for (var i = 0, len = locChildren.length; i < len; i++) {
            var child = locChildren[i];
            if (child instanceof uUI.Layout) {
                var widget = child._findFirstNonLayoutWidget();
                if (widget)
                    return widget;
            } else {
                if (child instanceof uUI.Widget)
                    return child;
            }
        }
        return null;
    },

    /**
     * find the first focus enabled widget index in the layout, it will recursive searching the child widget
     * @returns {number}
     * @private
     */
    _findFirstFocusEnabledWidgetIndex: function () {
        var index = 0, locChildren = this.getChildren();
        var count = locChildren.length;
        while (index < count) {
            var w = locChildren[index];
            if (w && w instanceof uUI.Widget && w.isFocusEnabled())
                return index;
            index++;
        }
        return 0;
    },

    /**
     * find a focus enabled child Widget in the layout by index
     * @param index
     * @returns {*}
     * @private
     */
    _findFocusEnabledChildWidgetByIndex: function (index: any) {
        var widget = this._getChildWidgetByIndex(index);
        if (widget) {
            if (widget.isFocusEnabled())
                return widget;
            index = index + 1;
            return this._findFocusEnabledChildWidgetByIndex(index);
        }
        return null;
    },

    /**
     * get the center point of a widget in world space
     * @param widget - * @returns {Point}
     * @private
     */
    _getWorldCenterPoint: function (widget: any) {
        //FIXEDME: we don't need to calculate the content size of layout anymore
        var widgetSize = widget instanceof uUI.Layout ? widget._getLayoutAccumulatedSize() : widget.getContentSize();
        return widget.convertToWorldSpace(p(widgetSize.width / 2, widgetSize.height / 2));
    },

    /**
     * this method is called internally by nextFocusedWidget. When the dir is Right/Down, then this method will be called
     * @param direction - * @param current - the current focused widget
     * @returns {uUI.Widget} the next focused widget
     * @private
     */
    _getNextFocusedWidget: function (direction: any, current: any) {
        var nextWidget = null, locChildren = this._children;
        var previousWidgetPos = locChildren.indexOf(current);
        previousWidgetPos = previousWidgetPos + 1;
        if (previousWidgetPos < locChildren.length) {
            nextWidget = this._getChildWidgetByIndex(previousWidgetPos);
            //handle widget
            if (nextWidget) {
                if (nextWidget.isFocusEnabled()) {
                    if (nextWidget instanceof uUI.Layout) {
                        nextWidget._isFocusPassing = true;
                        return nextWidget.findNextFocusedWidget(direction, nextWidget);
                    } else {
                        this.dispatchFocusEvent(current, nextWidget);
                        return nextWidget;
                    }
                } else
                    return this._getNextFocusedWidget(direction, nextWidget);
            } else
                return current;
        } else {
            if (this._loopFocus) {
                if (this._checkFocusEnabledChild()) {
                    previousWidgetPos = 0;
                    nextWidget = this._getChildWidgetByIndex(previousWidgetPos);
                    if (nextWidget.isFocusEnabled()) {
                        if (nextWidget instanceof uUI.Layout) {
                            nextWidget._isFocusPassing = true;
                            return nextWidget.findNextFocusedWidget(direction, nextWidget);
                        } else {
                            this.dispatchFocusEvent(current, nextWidget);
                            return nextWidget;
                        }
                    } else
                        return this._getNextFocusedWidget(direction, nextWidget);
                } else
                    return (current instanceof uUI.Layout) ? current : uUI.Widget._focusedWidget;
            } else {
                if (this._isLastWidgetInContainer(current, direction)) {
                    if (this._isWidgetAncestorSupportLoopFocus(this, direction))
                        return uUI.Widget.prototype.findNextFocusedWidget.call(this, direction, this);
                    return (current instanceof uUI.Layout) ? current : uUI.Widget._focusedWidget;
                } else
                    return uUI.Widget.prototype.findNextFocusedWidget.call(this, direction, this);
            }
        }
    },

    /**
     * this method is called internally by nextFocusedWidget. When the dir is Left/Up, then this method will be called
     * @param direction
     * @param current - the current focused widget
     * @returns {uUI.Widget} the next focused widget
     * @private
     */
    _getPreviousFocusedWidget: function (direction: any, current: any) {
        var nextWidget = null, locChildren = this._children;
        var previousWidgetPos = locChildren.indexOf(current);
        previousWidgetPos = previousWidgetPos - 1;
        if (previousWidgetPos >= 0) {
            nextWidget = this._getChildWidgetByIndex(previousWidgetPos);
            if (nextWidget.isFocusEnabled()) {
                if (nextWidget instanceof uUI.Layout) {
                    nextWidget._isFocusPassing = true;
                    return nextWidget.findNextFocusedWidget(direction, nextWidget);
                }
                this.dispatchFocusEvent(current, nextWidget);
                return nextWidget;
            } else
                return this._getPreviousFocusedWidget(direction, nextWidget);       //handling the disabled widget, there is no actual focus lose or get, so we don't need any envet
        } else {
            if (this._loopFocus) {
                if (this._checkFocusEnabledChild()) {
                    previousWidgetPos = locChildren.length - 1;
                    nextWidget = this._getChildWidgetByIndex(previousWidgetPos);
                    if (nextWidget.isFocusEnabled()) {
                        if (nextWidget instanceof uUI.Layout) {
                            nextWidget._isFocusPassing = true;
                            return nextWidget.findNextFocusedWidget(direction, nextWidget);
                        } else {
                            this.dispatchFocusEvent(current, nextWidget);
                            return nextWidget;
                        }
                    } else
                        return this._getPreviousFocusedWidget(direction, nextWidget);
                } else
                    return (current instanceof uUI.Layout) ? current : uUI.Widget._focusedWidget;
            } else {
                if (this._isLastWidgetInContainer(current, direction)) {
                    if (this._isWidgetAncestorSupportLoopFocus(this, direction))
                        return uUI.Widget.prototype.findNextFocusedWidget.call(this, direction, this);
                    return (current instanceof uUI.Layout) ? current : uUI.Widget._focusedWidget;
                } else
                    return uUI.Widget.prototype.findNextFocusedWidget.call(this, direction, this);
            }
        }
    },

    /**
     * find the nth element in the _children array. Only the Widget descendant object will be returned
     * @param index - * @returns {uUI.Widget}
     * @private
     */
    _getChildWidgetByIndex: function (index: any) {
        var locChildren = this._children;
        var size = locChildren.length, count = 0, oldIndex = index;
        while (index < size) {
            var firstChild = locChildren[index];
            if (firstChild && firstChild instanceof uUI.Widget)
                return firstChild;
            count++;
            index++;
        }

        var begin = 0;
        while (begin < oldIndex) {
            var child = locChildren[begin];
            if (child && child instanceof uUI.Widget)
                return child;
            count++;
            begin++;
        }
        return null;
    },

    /**
     * whether it is the last element according to all their parents
     * @param widget - * @param direction - * @returns {Boolean}
     * @private
     */
    _isLastWidgetInContainer: function (widget: any, direction: any) {
        var parent = widget.getParent();
        if (parent == null || !(parent instanceof uUI.Layout))
            return true;

        var container = parent.getChildren();
        var index = container.indexOf(widget);
        if (parent.getLayoutType() === uUI.Layout.LINEAR_HORIZONTAL) {
            if (direction === uUI.Widget.LEFT) {
                if (index === 0)
                    return this._isLastWidgetInContainer(parent, direction);
                else
                    return false;
            }
            if (direction === uUI.Widget.RIGHT) {
                if (index === container.length - 1)
                    return this._isLastWidgetInContainer(parent, direction);
                else
                    return false;
            }
            if (direction === uUI.Widget.DOWN)
                return this._isLastWidgetInContainer(parent, direction);

            if (direction === uUI.Widget.UP)
                return this._isLastWidgetInContainer(parent, direction);
        } else if (parent.getLayoutType() === uUI.Layout.LINEAR_VERTICAL) {
            if (direction === uUI.Widget.UP) {
                if (index === 0)
                    return this._isLastWidgetInContainer(parent, direction);
                else
                    return false;
            }
            if (direction === uUI.Widget.DOWN) {
                if (index === container.length - 1)
                    return this._isLastWidgetInContainer(parent, direction);
                else
                    return false;
            }
            if (direction === uUI.Widget.LEFT)
                return this._isLastWidgetInContainer(parent, direction);

            if (direction === uUI.Widget.RIGHT)
                return this._isLastWidgetInContainer(parent, direction);
        } else {
            log("invalid layout Type");
            return false;
        }
    },

    /**
     * Lookup any parent widget with a layout type as the direction, if the layout is loop focused, then return true, otherwise it returns false.
     * @param widget - * @param direction - * @returns {Boolean}
     * @private
     */
    _isWidgetAncestorSupportLoopFocus: function (widget: any, direction: any) {
        var parent = widget.getParent();
        if (parent == null || !(parent instanceof uUI.Layout))
            return false;
        if (parent.isLoopFocus()) {
            var layoutType = parent.getLayoutType();
            if (layoutType === uUI.Layout.LINEAR_HORIZONTAL) {
                if (direction === uUI.Widget.LEFT || direction === uUI.Widget.RIGHT)
                    return true;
                else
                    return this._isWidgetAncestorSupportLoopFocus(parent, direction);
            }
            if (layoutType === uUI.Layout.LINEAR_VERTICAL) {
                if (direction === uUI.Widget.DOWN || direction === uUI.Widget.UP)
                    return true;
                else
                    return this._isWidgetAncestorSupportLoopFocus(parent, direction);
            } else {
                assert(0, "invalid layout type");
                return false;
            }
        } else
            return this._isWidgetAncestorSupportLoopFocus(parent, direction);
    },

    /**
     * pass the focus to the layout's next focus enabled child
     * @param direction - * @param current - * @returns {uUI.Widget}
     * @private
     */
    _passFocusToChild: function (direction: any, current: any) {
        if (this._checkFocusEnabledChild()) {
            var previousWidget = uUI.Widget.getCurrentFocusedWidget();
            this._findProperSearchingFunctor(direction, previousWidget);
            var index = this.onPassFocusToChild(direction, previousWidget);

            var widget = this._getChildWidgetByIndex(index);
            if (widget instanceof uUI.Layout) {
                widget._isFocusPassing = true;
                return widget.findNextFocusedWidget(direction, widget);
            } else {
                this.dispatchFocusEvent(current, widget);
                return widget;
            }
        } else
            return this;
    },

    /**
     * If there are no focus enabled child in the layout, it will return false, otherwise it returns true
     * @returns {boolean}
     * @private
     */
    _checkFocusEnabledChild: function () {
        var locChildren = this._children;
        for (var i = 0, len = locChildren.length; i < len; i++) {
            var widget = locChildren[i];
            if (widget && widget instanceof uUI.Widget && widget.isFocusEnabled())
                return true;
        }
        return false;
    },

    /**
     * Returns the "class name" of widget.
     * @returns {string}
     */
    getDescription: function () {
        return "Layout";
    },

    _createCloneInstance: function () {
        return new uUI.Layout();
    },

    _copyClonedWidgetChildren: function (model: any) {
        uUI.Widget.prototype._copyClonedWidgetChildren.call(this, model);
    },

    _copySpecialProperties: function (layout: any) {
        if (!(layout instanceof  uUI.Layout))
            return;
        this.setBackGroundImageScale9Enabled(layout._backGroundScale9Enabled);
        this.setBackGroundImage(layout._backGroundImageFileName, layout._bgImageTexType);
        this.setBackGroundImageCapInsets(layout._backGroundImageCapInsets);
        this.setBackGroundColorType(layout._colorType);
        this.setBackGroundColor(layout._color);
        this.setBackGroundColor(layout._startColor, layout._endColor);
        this.setBackGroundColorOpacity(layout._opacity);
        this.setBackGroundColorVector(layout._alongVector);
        this.setLayoutType(layout._layoutType);
        this.setClippingEnabled(layout._clippingEnabled);
        this.setClippingType(layout._clippingType);
        this._loopFocus = layout._loopFocus;
        this.__passFocusToChild = layout.__passFocusToChild;
        this._isInterceptTouch = layout._isInterceptTouch;
    },

    /**
     * force refresh widget layout
     */
    forceDoLayout: function () {
        this.requestDoLayout();
        this._doLayout();
    },

    _createRenderCmd: function () {
        if (_renderType === game.RENDER_TYPE_WEBGL)
            return new uUI.Layout.WebGLRenderCmd(this);
        else
            return new uUI.Layout.CanvasRenderCmd(this);
    }
});

var _p = uUI.Layout.prototype;

// Extended properties
/** @expose */
_p.clippingEnabled;
defineGetterSetter(_p, "clippingEnabled", _p.isClippingEnabled, _p.setClippingEnabled);
/** @expose */
_p.clippingType;
defineGetterSetter(_p, "clippingType", null as any, _p.setClippingType);
/** @expose */
_p.layoutType;
defineGetterSetter(_p, "layoutType", _p.getLayoutType, _p.setLayoutType);

_p = null;

/**
 * allocates and initializes a UILayout.
 * @deprecated since v3.0, please use new uUI.Layout() instead.
 * @returns {uUI.Layout}
 */
uUI.Layout.create = function () {
    return new uUI.Layout();
};

// Constants

//layoutBackGround color type
/**
 * The None of uUI.Layout's background color type
 * @constant
 * @type {number}
 */
uUI.Layout.BG_COLOR_NONE = 0;
/**
 * The solid of uUI.Layout's background color type, it will use a LayerColor to draw the background.
 * @constant
 * @type {number}
 */
uUI.Layout.BG_COLOR_SOLID = 1;
/**
 * The gradient of uUI.Layout's background color type, it will use a LayerGradient to draw the background.
 * @constant
 * @type {number}
 */
uUI.Layout.BG_COLOR_GRADIENT = 2;

//Layout type
/**
 * The absolute of uUI.Layout's layout type.
 * @type {number}
 * @constant
 */
uUI.Layout.ABSOLUTE = 0;
/**
 * The vertical of uUI.Layout's layout type.
 * @type {number}
 * @constant
 */
uUI.Layout.LINEAR_VERTICAL = 1;
/**
 * The horizontal of uUI.Layout's layout type.
 * @type {number}
 * @constant
 */
uUI.Layout.LINEAR_HORIZONTAL = 2;
/**
 * The relative of uUI.Layout's layout type.
 * @type {number}
 * @constant
 */
uUI.Layout.RELATIVE = 3;

//Layout clipping type
/**
 * The stencil of uUI.Layout's clipping type.
 * @type {number}
 * @constant
 */
uUI.Layout.CLIPPING_STENCIL = 0;
/**
 * The scissor of uUI.Layout's clipping type.
 * @type {number}
 * @constant
 */
uUI.Layout.CLIPPING_SCISSOR = 1;

/**
 * The zOrder value of uUI.Layout's image background.
 * @type {number}
 * @constant
 */
uUI.Layout.BACKGROUND_IMAGE_ZORDER = -1;
/**
 * The zOrder value of uUI.Layout's color background.
 * @type {number}
 * @constant
 */
uUI.Layout.BACKGROUND_RENDERER_ZORDER = -2;
