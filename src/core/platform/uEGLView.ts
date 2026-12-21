// Legacy globals/types kept for type checking only; runtime behavior is unchanged.
declare const gl: any
import { director, sys } from '../../components/uBoot.js'
export let Touches: any
/** Legacy dictionary of touch objects. */
export let TouchesIntergerDict: any
/** Device density identifier. */
export let DENSITYDPI_DEVICE: any
/** High density identifier. */
export let DENSITYDPI_HIGH: any
/** Medium density identifier. */
export let DENSITYDPI_MEDIUM: any
/** Low density identifier. */
export let DENSITYDPI_LOW: any
export let EGLView: any
export let ContainerStrategy: any
export let ContentStrategy: any
export let ResolutionPolicy: any
import { Class } from './uClass.js'
import { container } from '../../components/uBoot.js'
import { getSys, onSysReady } from '../../RuntimeState.js'
import { size } from '../cocoa/uGeometry.js'
import { _canvas } from '../../components/uBoot.js'
import { rect } from '../cocoa/uGeometry.js'
import { visibleRect } from './uVisibleRect.js'
import { game } from '../../components/uBoot.js'
import { eventManager } from '../event-manager/uEventManager.js'
import { ORIENTATION_AUTO } from './uMacro.js'
import { ORIENTATION_LANDSCAPE } from './uMacro.js'
import { ORIENTATION_PORTRAIT } from './uMacro.js'
import { contentScaleFactor } from './uMacro.js'
import { screen } from './uScreen.js'
import { _renderContext } from '../../components/uBoot.js'
import { p } from '../cocoa/uGeometry.js'
import { log } from '../../components/uDebugger.js'
import { _LogInfos } from '../../components/uDebugger.js'
import { winSize } from '../../components/uBoot.js'
import { _renderType } from '../../components/uBoot.js'
import { renderer } from '../../components/uBoot.js'
import { view } from '../../components/uBoot.js'
/**
 * Internal implementation detail.
 */
Touches = [];
TouchesIntergerDict = {};

DENSITYDPI_DEVICE = "device-dpi";
DENSITYDPI_HIGH = "high-dpi";
DENSITYDPI_MEDIUM = "medium-dpi";
DENSITYDPI_LOW = "low-dpi";

let __BrowserGetter: any

onSysReady(function (sys: any) {
__BrowserGetter = {
    init: function () {
        this.html = document.documentElement;
    },
    availWidth: function (frame: any) {
        if (!frame || frame === this.html)
            return window.innerWidth;
        else
            return frame.clientWidth;
    },
    availHeight: function (frame: any) {
        if (!frame || frame === this.html)
            return window.innerHeight;
        else
            return frame.clientHeight;
    },
    meta: {
        "width": "device-width"
    },
    adaptationType: sys.browserType
};

if (window.navigator.userAgent.indexOf("OS 8_1_") > -1) //this mistake like MIUI, so use of MIUI treatment method
    __BrowserGetter.adaptationType = sys.BROWSER_TYPE_MIUI;

if (sys.os === sys.OS_IOS) // All browsers are WebView
    __BrowserGetter.adaptationType = sys.BROWSER_TYPE_SAFARI;

switch (__BrowserGetter.adaptationType) {
    case sys.BROWSER_TYPE_SAFARI:
        __BrowserGetter.meta["minimal-ui"] = "true";
        break;
    case sys.BROWSER_TYPE_CHROME:
        __BrowserGetter.__defineGetter__("target-densitydpi", function () {
            return view._targetDensityDPI;
        });
        break;
    case sys.BROWSER_TYPE_MIUI:
        __BrowserGetter.init = function (view: any) {
            if (view.__resizeWithBrowserSize) return;
            var resize: any = function () {
                view.setDesignResolutionSize(
                    view._designResolutionSize.width,
                    view._designResolutionSize.height,
                    view._resolutionPolicy
                );
                window.removeEventListener("resize", resize, false);
            };
            window.addEventListener("resize", resize, false);
        };
        break;
}
})

var _scissorRect: any = null;

/**
 * view is the singleton object which represents the game window.
 * It's main task include: 
 *  - Apply the design resolution policy
 *  - Provide interaction with the window, like resize event on web, retina display support, etc...
 *  - Manage the game view port which can be different with the window
 *  - Manage the content scale and translation
 * 
 * Since the view is a singleton, you don't need to call any constructor or create functions,
 * the standard way to use it is by calling:
 *  - view.methodName(); 
 * Extends: Class.
 */
EGLView = Class.extend({
    _delegate: null,
    // Size of parent node that contains container and _canvas
    _frameSize: null,
    // resolution size, it is the size appropriate for the app resources.
    _designResolutionSize: null,
    _originalDesignResolutionSize: null,
    // Viewport is the container's rect related to content's coordinates in pixel
    _viewPortRect: null,
    // The visible rect in content's coordinate in point
    _visibleRect: null,
    _retinaEnabled: false,
    _autoFullScreen: false,
    // The device's pixel ratio (for retina displays)
    _devicePixelRatio: 1,
    // the view name
    _viewName: "",
    // Custom callback for resize event
    _resizeCallback: null,

    _orientationChanging: true,
    _resizing: false,

    _scaleX: 1,
    _originalScaleX: 1,
    _scaleY: 1,
    _originalScaleY: 1,

    _isRotated: false,
    _orientation: 3,

    _resolutionPolicy: null,
    _rpExactFit: null,
    _rpShowAll: null,
    _rpNoBorder: null,
    _rpFixedHeight: null,
    _rpFixedWidth: null,
    _initialized: false,

    _contentTranslateLeftTop: null,

    // Parent node that contains container and _canvas
    _frame: null,
    _frameZoomFactor: 1.0,
    __resizeWithBrowserSize: false,
    _isAdjustViewPort: true,
    _targetDensityDPI: null,

    /**
     * Constructor of EGLView
     */
    ctor: function () {
        var _t = this, d = document, _strategyer = ContainerStrategy, _strategy = ContentStrategy;

        __BrowserGetter.init(this);

        _t._frame = (container.parentNode === d.body) ? d.documentElement : container.parentNode;
        _t._frameSize = size(0, 0);
        _t._initFrameSize();

        var w = _canvas.width, h = _canvas.height;
        _t._designResolutionSize = size(w, h);
        _t._originalDesignResolutionSize = size(w, h);
        _t._viewPortRect = rect(0, 0, w, h);
        _t._visibleRect = rect(0, 0, w, h);
        _t._contentTranslateLeftTop = {left: 0, top: 0};
        _t._viewName = "Cocos2dHTML5";

        var sys = getSys();
        visibleRect && visibleRect.init(_t._visibleRect);

        // Setup system default resolution policies
        _t._rpExactFit = new ResolutionPolicy(_strategyer.EQUAL_TO_FRAME, _strategy.EXACT_FIT);
        _t._rpShowAll = new ResolutionPolicy(_strategyer.PROPORTION_TO_FRAME, _strategy.SHOW_ALL);
        _t._rpNoBorder = new ResolutionPolicy(_strategyer.EQUAL_TO_FRAME, _strategy.NO_BORDER);
        _t._rpFixedHeight = new ResolutionPolicy(_strategyer.EQUAL_TO_FRAME, _strategy.FIXED_HEIGHT);
        _t._rpFixedWidth = new ResolutionPolicy(_strategyer.EQUAL_TO_FRAME, _strategy.FIXED_WIDTH);

        _t._targetDensityDPI = DENSITYDPI_HIGH;

        if (sys.isMobile) {
            window.addEventListener('orientationchange', this._orientationChange);
        } else {
            this._orientationChanging = false;
        }
    },

    // Resize helper functions
    _resizeEvent: function () {
        var view: any;
        if (this.setDesignResolutionSize) {
            view = this;
        } else {
            view = view;
        }
        if (view._orientationChanging) {
            return;
        }

        // Check frame size changed or not
        var prevFrameW = view._frameSize.width, prevFrameH = view._frameSize.height, prevRotated = view._isRotated;
        if (sys.isMobile) {
            var containerStyle = game.container.style,
                margin = containerStyle.margin;
            containerStyle.margin = '0';
            containerStyle.display = 'none';
            view._initFrameSize();
            containerStyle.margin = margin;
            containerStyle.display = 'block';
        }
        else {
            view._initFrameSize();
        }
        if (view._isRotated === prevRotated && view._frameSize.width === prevFrameW && view._frameSize.height === prevFrameH)
            return;

        // Frame size changed, do resize works
        var width = view._originalDesignResolutionSize.width;
        var height = view._originalDesignResolutionSize.height;
        view._resizing = true;
        if (width > 0) {
            view.setDesignResolutionSize(width, height, view._resolutionPolicy);
        }
        view._resizing = false;

        eventManager.dispatchCustomEvent('canvas-resize');
        if (view._resizeCallback) {
            view._resizeCallback.call();
        }
    },

    _orientationChange: function () {
        view._orientationChanging = true;
        if (sys.isMobile) {
            game.container.style.display = "none";
        }
        setTimeout(function () {
            view._orientationChanging = false;
            view._resizeEvent();
        }, 300);
    },

    /**
     * <p>
     * Sets view's target-densitydpi for android mobile browser. it can be set to:           
     *   1. DENSITYDPI_DEVICE, value is "device-dpi"                                      
     *   2. DENSITYDPI_HIGH, value is "high-dpi"  (default value)                         
     *   3. DENSITYDPI_MEDIUM, value is "medium-dpi" (browser's default value)            
     *   4. DENSITYDPI_LOW, value is "low-dpi"                                            
     *   5. Custom value, e.g: "480"                                                         
     * </p>
     * @param value - densityDPI (Type: String)
     */
    setTargetDensityDPI: function (densityDPI: any) {
        this._targetDensityDPI = densityDPI;
        this._adjustViewportMeta();
    },

    /**
     * Returns the current target-densitydpi value of view.
     * @returns (Type: String)
     */
    getTargetDensityDPI: function () {
        return this._targetDensityDPI;
    },

    /**
     * Sets whether resize canvas automatically when browser's size changed.
     * Useful only on web.
     * @param value - enabled - Whether enable automatic resize with browser's resize event (Type: Boolean)
     */
    resizeWithBrowserSize: function (enabled: any) {
        if (enabled) {
            //enable
            if (!this.__resizeWithBrowserSize) {
                this.__resizeWithBrowserSize = true;
                window.addEventListener('resize', this._resizeEvent);
            }
        } else {
            //disable
            if (this.__resizeWithBrowserSize) {
                this.__resizeWithBrowserSize = false;
                window.removeEventListener('resize', this._resizeEvent);
            }
        }
    },

    /**
     * Sets the callback function for view's resize action,
     * this callback will be invoked before applying resolution policy, 
     * so you can do any additional modifications within the callback.
     * Useful only on web.
     * @param value - callback - The callback function (Type: Function|null)
     */
    setResizeCallback: function (callback: any) {
        if (typeof callback === 'function' || callback == null) {
            this._resizeCallback = callback;
        }
    },

    /**
     * Sets the orientation of the game, it can be landscape, portrait or auto.
     * When set it to landscape or portrait, and screen w/h ratio doesn't fit,
     * view will automatically rotate the game canvas using CSS.
     * Note that this function doesn't have any effect in native,
     * in native, you need to set the application orientation in native project settings
     * @param value - orientation - Possible values: ORIENTATION_LANDSCAPE | ORIENTATION_PORTRAIT | ORIENTATION_AUTO (Type: Number)
     */
    setOrientation: function (orientation: any) {
        orientation = orientation & ORIENTATION_AUTO;
        if (orientation && this._orientation !== orientation) {
            this._orientation = orientation;
            if (this._resolutionPolicy) {
                var designWidth = this._originalDesignResolutionSize.width;
                var designHeight = this._originalDesignResolutionSize.height;
                this.setDesignResolutionSize(designWidth, designHeight, this._resolutionPolicy);
            }
        }
    },

    setDocumentPixelWidth: function (width: any) {
        // Set viewport's width
        this._setViewportMeta({"width": width}, true);

        // Set body width to the exact pixel resolution
        document.documentElement.style.width = width + 'px';
        document.body.style.width = "100%";

        // Reset the resolution size and policy
        this.setDesignResolutionSize(this._designResolutionSize.width, this._designResolutionSize.height, this._resolutionPolicy);
    },

    _initFrameSize: function () {
        var locFrameSize = this._frameSize;
        var w = __BrowserGetter.availWidth(this._frame);
        var h = __BrowserGetter.availHeight(this._frame);
        var isLandscape = w >= h;

        if (!sys.isMobile ||
            (isLandscape && this._orientation & ORIENTATION_LANDSCAPE) ||
            (!isLandscape && this._orientation & ORIENTATION_PORTRAIT)) {
            locFrameSize.width = w;
            locFrameSize.height = h;
            container.style['-webkit-transform'] = 'rotate(0deg)';
            container.style.transform = 'rotate(0deg)';
            this._isRotated = false;
        }
        else {
            locFrameSize.width = h;
            locFrameSize.height = w;
            container.style['-webkit-transform'] = 'rotate(90deg)';
            container.style.transform = 'rotate(90deg)';
            container.style['-webkit-transform-origin'] = '0px 0px 0px';
            container.style.transformOrigin = '0px 0px 0px';
            this._isRotated = true;
        }
    },

    // hack
    _adjustSizeKeepCanvasSize: function () {
        var designWidth = this._originalDesignResolutionSize.width;
        var designHeight = this._originalDesignResolutionSize.height;
        if (designWidth > 0)
            this.setDesignResolutionSize(designWidth, designHeight, this._resolutionPolicy);
    },

    _setViewportMeta: function (metas: any, overwrite: any) {
        var vp: any = document.getElementById("cocosMetaElement");
        if (vp && overwrite) {
            document.head.removeChild(vp);
        }

        var elems = document.getElementsByName("viewport"),
            currentVP: any = elems ? elems[0] : null,
            content: any, key: any, pattern: any;

        content = currentVP ? currentVP.content : "";
        vp = vp || document.createElement("meta");
        vp.id = "cocosMetaElement";
        vp.name = "viewport";
        vp.content = "";

        for (key in metas) {
            if (content.indexOf(key) == -1) {
                content += "," + key + "=" + metas[key];
            }
            else if (overwrite) {
                pattern = new RegExp(key + "\s*=\s*[^,]+");
                content.replace(pattern, key + "=" + metas[key]);
            }
        }
        if (/^,/.test(content))
            content = content.substr(1);

        vp.content = content;
        // For adopting certain android devices which don't support second viewport
        if (currentVP)
            currentVP.content = content;

        document.head.appendChild(vp);
    },

    _adjustViewportMeta: function () {
        if (this._isAdjustViewPort) {
            this._setViewportMeta(__BrowserGetter.meta, false);
            // Only adjust viewport once
            this._isAdjustViewPort = false;
        }
    },

    // RenderTexture hacker
    _setScaleXYForRenderTexture: function () {
        //hack for RenderTexture on canvas mode when adapting multiple resolution resources
        var scaleFactor = contentScaleFactor();
        this._scaleX = scaleFactor;
        this._scaleY = scaleFactor;
    },

    // Other helper functions
    _resetScale: function () {
        this._scaleX = this._originalScaleX;
        this._scaleY = this._originalScaleY;
    },

    // Useless, just make sure the compatibility temporarily, should be removed
    _adjustSizeToBrowser: function () {
    },

    initialize: function () {
        this._initialized = true;
    },

    /**
     * Sets whether the engine modify the "viewport" meta in your web page.
     * It's enabled by default, we strongly suggest you not to disable it.
     * And even when it's enabled, you can still set your own "viewport" meta, it won't be overridden
     * Only useful on web
     * @param value - enabled - Enable automatic modification to "viewport" meta (Type: Boolean)
     */
    adjustViewPort: function (enabled: any) {
        this._isAdjustViewPort = enabled;
    },

    /**
     * Retina support is enabled by default for Apple device but disabled for other devices,
     * it takes effect only when you called setDesignResolutionPolicy
     * Only useful on web
     * @param value - enabled - Enable or disable retina display (Type: Boolean)
     */
    enableRetina: function (enabled: any) {
        this._retinaEnabled = !!enabled;
    },

    /**
     * Check whether retina display is enabled.
     * Only useful on web
     * @returns (Type: Boolean)
     */
    isRetinaEnabled: function () {
        return this._retinaEnabled;
    },

    /**
     * If enabled, the application will try automatically to enter full screen mode on mobile devices
     * You can pass true as parameter to enable it and disable it by passing false.
     * Only useful on web
     * @param value - enabled - Enable or disable auto full screen on mobile devices (Type: Boolean)
     */
    enableAutoFullScreen: function (enabled: any) {
        if (enabled && enabled !== this._autoFullScreen && sys.isMobile && this._frame === document.documentElement) {
            // Automatically full screen when user touches on mobile version
            this._autoFullScreen = true;
            screen.autoFullScreen(this._frame);
        }
        else {
            this._autoFullScreen = false;
        }
    },

    /**
     * Check whether auto full screen is enabled.
     * Only useful on web
     * @returns Auto full screen enabled or not
     */
    isAutoFullScreenEnabled: function () {
        return this._autoFullScreen;
    },

    /**
     * Get whether render system is ready(no matter opengl or canvas),
     * this name is for the compatibility with cocos2d-x, subclass must implement this method.
     * @returns (Type: Boolean)
     */
    isOpenGLReady: function () {
        return (game.canvas && _renderContext);
    },

    /*
     * Set zoom factor for frame. This method is for debugging big resolution (e.g.new ipad) app on desktop.
     * @param value - zoomFactor (Type: Number)
     */
    setFrameZoomFactor: function (zoomFactor: any) {
        this._frameZoomFactor = zoomFactor;
        this.centerWindow();
        director.setProjection(director.getProjection());
    },

    /**
     * Exchanges the front and back buffers, subclass must implement this method.
     */
    swapBuffers: function () {
    },

    /**
     * Open or close IME keyboard , subclass must implement this method.
     * @param value - isOpen (Type: Boolean)
     */
    setIMEKeyboardState: function (isOpen: any) {
    },

    /**
     * Sets the resolution translate on EGLView
     * @param value - offsetLeft (Type: Number)
     * @param value - offsetTop (Type: Number)
     */
    setContentTranslateLeftTop: function (offsetLeft: any, offsetTop: any) {
        this._contentTranslateLeftTop = {left: offsetLeft, top: offsetTop};
    },

    /**
     * Returns the resolution translate on EGLView
     * @returns (Type: Size|Object)
     */
    getContentTranslateLeftTop: function () {
        return this._contentTranslateLeftTop;
    },

    /**
     * Returns the canvas size of the view.
     * On web, it returns the size of the canvas element.
     * @returns (Type: Size)
     */
    getCanvasSize: function () {
        return size(_canvas.width, _canvas.height);
    },

    /**
     * Returns the frame size of the view.
     * On web, it returns the size of the canvas's outer DOM element.
     * @returns (Type: Size)
     */
    getFrameSize: function () {
        return size(this._frameSize.width, this._frameSize.height);
    },

    /**
     * On native, it sets the frame size of view.
     * On web, it sets the size of the canvas's outer DOM element.
     * @param value - width (Type: Number)
     * @param value - height (Type: Number)
     */
    setFrameSize: function (width: any, height: any) {
        this._frameSize.width = width;
        this._frameSize.height = height;
        this._frame.style.width = width + "px";
        this._frame.style.height = height + "px";
        this._resizeEvent();
        director.setProjection(director.getProjection());
    },

    /**
     * Returns the visible area size of the view port.
     * @returns (Type: Size)
     */
    getVisibleSize: function () {
        return size(this._visibleRect.width, this._visibleRect.height);
    },

    /**
     * Returns the visible area size of the view port.
     * @returns (Type: Size)
     */
    getVisibleSizeInPixel: function () {
        return size( this._visibleRect.width * this._scaleX,
                        this._visibleRect.height * this._scaleY );
    },

    /**
     * Returns the visible origin of the view port.
     * @returns (Type: Point)
     */
    getVisibleOrigin: function () {
        return p(this._visibleRect.x, this._visibleRect.y);
    },

    /**
     * Returns the visible origin of the view port.
     * @returns (Type: Point)
     */
    getVisibleOriginInPixel: function () {
        return p(this._visibleRect.x * this._scaleX, 
                    this._visibleRect.y * this._scaleY);
    },

    /**
     * Returns whether developer can set content's scale factor.
     * @returns (Type: Boolean)
     */
    canSetContentScaleFactor: function () {
        return true;
    },

    /**
     * Returns the current resolution policy
     * @see ResolutionPolicy
     * @returns (Type: ResolutionPolicy)
     */
    getResolutionPolicy: function () {
        return this._resolutionPolicy;
    },

    /**
     * Sets the current resolution policy
     * @see ResolutionPolicy
     * @param value - resolutionPolicy (Type: ResolutionPolicy|Number)
     */
    setResolutionPolicy: function (resolutionPolicy: any) {
        var _t = this;
        if (resolutionPolicy instanceof ResolutionPolicy) {
            _t._resolutionPolicy = resolutionPolicy;
        }
        // Fall back to the default resolution policy.
        else {
            var _locPolicy = ResolutionPolicy;
            if (resolutionPolicy === _locPolicy.EXACT_FIT)
                _t._resolutionPolicy = _t._rpExactFit;
            if (resolutionPolicy === _locPolicy.SHOW_ALL)
                _t._resolutionPolicy = _t._rpShowAll;
            if (resolutionPolicy === _locPolicy.NO_BORDER)
                _t._resolutionPolicy = _t._rpNoBorder;
            if (resolutionPolicy === _locPolicy.FIXED_HEIGHT)
                _t._resolutionPolicy = _t._rpFixedHeight;
            if (resolutionPolicy === _locPolicy.FIXED_WIDTH)
                _t._resolutionPolicy = _t._rpFixedWidth;
        }
    },

    /**
     * Sets the resolution policy with designed view size in points.
     * The resolution policy include: 
     * [1] ResolutionExactFit       Fill screen by stretch-to-fit: if the design resolution ratio of width to height is different from the screen resolution ratio, your game view will be stretched.
     * [2] ResolutionNoBorder       Full screen without black border: if the design resolution ratio of width to height is different from the screen resolution ratio, two areas of your game view will be cut.
     * [3] ResolutionShowAll        Full screen with black border: if the design resolution ratio of width to height is different from the screen resolution ratio, two black borders will be shown.
     * [4] ResolutionFixedHeight    Scale the content's height to screen's height and proportionally scale its width
     * [5] ResolutionFixedWidth     Scale the content's width to screen's width and proportionally scale its height
     * [ResolutionPolicy]        [Web only feature] Custom resolution policy, constructed by ResolutionPolicy
     * @param value - width - Design resolution width. (Type: Number)
     * @param value - height - Design resolution height. (Type: Number)
     * @param value - resolutionPolicy - The resolution policy desired (Type: ResolutionPolicy|Number)
     */
    setDesignResolutionSize: function (width: any, height: any, resolutionPolicy: any) {
        // Defensive code
        if (!(width > 0 || height > 0)) {
            log(_LogInfos.EGLView_setDesignResolutionSize);
            return;
        }

        this.setResolutionPolicy(resolutionPolicy);
        var policy = this._resolutionPolicy;
        if (policy) {
            policy.preApply(this);
        }

        // Reinit frame size
        if (sys.isMobile)
            this._adjustViewportMeta();

        // If resizing, then frame size is already initialized, this logic should be improved
        if (!this._resizing)
            this._initFrameSize();

        if (!policy) {
            log(_LogInfos.EGLView_setDesignResolutionSize_2);
            return;
        }

        this._originalDesignResolutionSize.width = this._designResolutionSize.width = width;
        this._originalDesignResolutionSize.height = this._designResolutionSize.height = height;

        var result = policy.apply(this, this._designResolutionSize);

        if (result.scale && result.scale.length === 2) {
            this._scaleX = result.scale[0];
            this._scaleY = result.scale[1];
        }

        if (result.viewport) {
            var vp = this._viewPortRect,
                vb = this._visibleRect,
                rv = result.viewport;

            vp.x = rv.x;
            vp.y = rv.y;
            vp.width = rv.width;
            vp.height = rv.height;

            vb.x = -vp.x / this._scaleX;
            vb.y = -vp.y / this._scaleY;
            vb.width = _canvas.width / this._scaleX;
            vb.height = _canvas.height / this._scaleY;
            _renderContext.setOffset && _renderContext.setOffset(vp.x, -vp.y);
        }

        // reset director's member variables to fit visible rect
director._winSizeInPoints.width = this._designResolutionSize.width;
        director._winSizeInPoints.height = this._designResolutionSize.height;
        policy.postApply(this);
        winSize.width = director._winSizeInPoints.width;
        winSize.height = director._winSizeInPoints.height;

        if (_renderType === game.RENDER_TYPE_WEBGL) {
            // reset director's member variables to fit visible rect
            director.setGLDefaultValues();
        }
        else if (_renderType === game.RENDER_TYPE_CANVAS) {
            renderer._allNeedDraw = true;
        }

        this._originalScaleX = this._scaleX;
        this._originalScaleY = this._scaleY;
        visibleRect && visibleRect.init(this._visibleRect);
    },

    /**
     * Returns the designed size for the view.
     * Default resolution size is the same as 'getFrameSize'.
     * @returns (Type: Size)
     */
    getDesignResolutionSize: function () {
        return size(this._designResolutionSize.width, this._designResolutionSize.height);
    },

    /**
     * Sets the document body to desired pixel resolution and fit the game content to it.
     * This function is very useful for adaptation in mobile browsers.
     * In some HD android devices, the resolution is very high, but its browser performance may not be very good.
     * In this case, enabling retina display is very costy and not suggested, and if retina is disabled, the image may be blurry.
     * But this API can be helpful to set a desired pixel resolution which is in between.
     * This API will do the following:
     *     1. Set viewport's width to the desired width in pixel
     *     2. Set body width to the exact pixel resolution
     *     3. The resolution policy will be reset with designed view size in points.
     * @param value - width - Design resolution width. (Type: Number)
     * @param value - height - Design resolution height. (Type: Number)
     * @param value - resolutionPolicy - The resolution policy desired (Type: ResolutionPolicy|Number)
     */
    setRealPixelResolution: function (width: any, height: any, resolutionPolicy: any) {
        // Set viewport's width
        this._setViewportMeta({"width": width}, true);

        // Set body width to the exact pixel resolution
        document.documentElement.style.width = width + "px";
        document.body.style.width = width + "px";
        document.body.style.left = "0px";
        document.body.style.top = "0px";

        // Reset the resolution size and policy
        this.setDesignResolutionSize(width, height, resolutionPolicy);
    },

    /**
     * Sets view port rectangle with points.
     * @param value - x (Type: Number)
     * @param value - y (Type: Number)
     * @param value - w - width (Type: Number)
     * @param value - h - height (Type: Number)
     */
    setViewPortInPoints: function (x: any, y: any, w: any, h: any) {
        var locFrameZoomFactor = this._frameZoomFactor, locScaleX = this._scaleX, locScaleY = this._scaleY;
        _renderContext.viewport((x * locScaleX * locFrameZoomFactor + this._viewPortRect.x * locFrameZoomFactor),
            (y * locScaleY * locFrameZoomFactor + this._viewPortRect.y * locFrameZoomFactor),
            (w * locScaleX * locFrameZoomFactor),
            (h * locScaleY * locFrameZoomFactor));
    },

    /**
     * Sets Scissor rectangle with points.
     * @param value - x (Type: Number)
     * @param value - y (Type: Number)
     * @param value - w (Type: Number)
     * @param value - h (Type: Number)
     */
    setScissorInPoints: function (x: any, y: any, w: any, h: any) {
        var locFrameZoomFactor = this._frameZoomFactor, locScaleX = this._scaleX, locScaleY = this._scaleY;
        var sx = Math.ceil(x * locScaleX * locFrameZoomFactor + this._viewPortRect.x * locFrameZoomFactor);
        var sy = Math.ceil(y * locScaleY * locFrameZoomFactor + this._viewPortRect.y * locFrameZoomFactor);
        var sw = Math.ceil(w * locScaleX * locFrameZoomFactor);
        var sh = Math.ceil(h * locScaleY * locFrameZoomFactor);

        if (!_scissorRect) {
            var boxArr = gl.getParameter(gl.SCISSOR_BOX);
            _scissorRect = rect(boxArr[0], boxArr[1], boxArr[2], boxArr[3]);
        }

        if (_scissorRect.x != sx || _scissorRect.y != sy || _scissorRect.width != sw || _scissorRect.height != sh) {
            _scissorRect.x = sx;
            _scissorRect.y = sy;
            _scissorRect.width = sw;
            _scissorRect.height = sh;
            _renderContext.scissor(sx, sy, sw, sh);
        }
    },

    /**
     * Returns whether GL_SCISSOR_TEST is enable
     * @returns (Type: Boolean)
     */
    isScissorEnabled: function () {
        return _renderContext.isEnabled(gl.SCISSOR_TEST);
    },

    /**
     * Returns the current scissor rectangle
     * @returns (Type: Rect)
     */
    getScissorRect: function () {
        if (!_scissorRect) {
            var boxArr = gl.getParameter(gl.SCISSOR_BOX);
            _scissorRect = rect(boxArr[0], boxArr[1], boxArr[2], boxArr[3]);
        }
        var scaleXFactor = 1 / this._scaleX;
        var scaleYFactor = 1 / this._scaleY;
        return rect(
            (_scissorRect.x - this._viewPortRect.x) * scaleXFactor,
            (_scissorRect.y - this._viewPortRect.y) * scaleYFactor,
            _scissorRect.width * scaleXFactor,
            _scissorRect.height * scaleYFactor
        );
    },

    /**
     * Sets the name of the view
     * @param value - viewName (Type: String)
     */
    setViewName: function (viewName: any) {
        if (viewName != null && viewName.length > 0) {
            this._viewName = viewName;
        }
    },

    /**
     * Returns the name of the view
     * @returns (Type: String)
     */
    getViewName: function () {
        return this._viewName;
    },

    /**
     * Returns the view port rectangle.
     * @returns (Type: Rect)
     */
    getViewPortRect: function () {
        return this._viewPortRect;
    },

    /**
     * Returns scale factor of the horizontal direction (X axis).
     * @returns (Type: Number)
     */
    getScaleX: function () {
        return this._scaleX;
    },

    /**
     * Returns scale factor of the vertical direction (Y axis).
     * @returns (Type: Number)
     */
    getScaleY: function () {
        return this._scaleY;
    },

    /**
     * Returns device pixel ratio for retina display.
     * @returns (Type: Number)
     */
    getDevicePixelRatio: function () {
        return this._devicePixelRatio;
    },

    /**
     * Returns the real location in view for a translation based on a related position
     * @param value - tx - The X axis translation (Type: Number)
     * @param value - ty - The Y axis translation (Type: Number)
     * @param value - relatedPos - The related position object including "left", "top", "width", "height" informations (Type: Object)
     * @returns (Type: Point)
     */
    convertToLocationInView: function (tx: any, ty: any, relatedPos: any) {
        var x = this._devicePixelRatio * (tx - relatedPos.left);
        var y = this._devicePixelRatio * (relatedPos.top + relatedPos.height - ty);
        return this._isRotated ? {x: this._viewPortRect.width - y, y: x} : {x: x, y: y};
    },

    _convertMouseToLocationInView: function (point: any, relatedPos: any) {
        var viewport = this._viewPortRect, _t = this;
        point.x = ((_t._devicePixelRatio * (point.x - relatedPos.left)) - viewport.x) / _t._scaleX;
        point.y = (_t._devicePixelRatio * (relatedPos.top + relatedPos.height - point.y) - viewport.y) / _t._scaleY;
    },

    _convertPointWithScale: function (point: any) {
        var viewport = this._viewPortRect;
        point.x = (point.x - viewport.x) / this._scaleX;
        point.y = (point.y - viewport.y) / this._scaleY;
    },

    _convertTouchesWithScale: function (touches: any) {
        var viewport = this._viewPortRect, scaleX = this._scaleX, scaleY = this._scaleY,
            selTouch: any, selPoint: any, selPrePoint: any;
        for (var i = 0; i < touches.length; i++) {
            selTouch = touches[i];
            selPoint = selTouch._point;
            selPrePoint = selTouch._prevPoint;

            selPoint.x = (selPoint.x - viewport.x) / scaleX;
            selPoint.y = (selPoint.y - viewport.y) / scaleY;
            selPrePoint.x = (selPrePoint.x - viewport.x) / scaleX;
            selPrePoint.y = (selPrePoint.y - viewport.y) / scaleY;
        }
    }
});

/**
 * @returns (Type: EGLView)
 * @private
 */
EGLView._getInstance = function () {
    if (!this._instance) {
        this._instance = this._instance || new EGLView();
        this._instance.initialize();
    }
    return this._instance;
};

/**
 * <p>ContainerStrategy class is the root strategy class of container's scale strategy,
 * it controls the behavior of how to scale the container and _canvas object</p>
 *
 * Extends: Class.
 */
ContainerStrategy = Class.extend({
    /**
     * Manipulation before appling the strategy
     * @param value - The - target view (Type: view)
     */
    preApply: function (view: any) {
    },

    /**
     * Function to apply this strategy
     * @param value - view (Type: view)
     * @param value - designedResolution (Type: Size)
     */
    apply: function (view: any, designedResolution: any) {
    },

    /**
     * Manipulation after applying the strategy
     * @param value - view - The target view (Type: view)
     */
    postApply: function (view: any) {

    },

    _setupContainer: function (view: any, w: any, h: any) {
        var locCanvas = game.canvas, locContainer = game.container;
        if (sys.os === sys.OS_ANDROID) {
            document.body.style.width = (view._isRotated ? h : w) + 'px';
            document.body.style.height = (view._isRotated ? w : h) + 'px';
        }

        // Setup style
        locContainer.style.width = locCanvas.style.width = w + 'px';
        locContainer.style.height = locCanvas.style.height = h + 'px';
        // Setup pixel ratio for retina display
        var devicePixelRatio = view._devicePixelRatio = 1;
        if (view.isRetinaEnabled())
            devicePixelRatio = view._devicePixelRatio = Math.min(2, window.devicePixelRatio || 1);
        // Setup canvas
        locCanvas.width = w * devicePixelRatio;
        locCanvas.height = h * devicePixelRatio;
        _renderContext.resetCache && _renderContext.resetCache();
    },

    _fixContainer: function () {
        // Add container to document body
        document.body.insertBefore(container, document.body.firstChild);
        // Set body's width height to window's size, and forbid overflow, so that game will be centered
        var bs = document.body.style;
        bs.width = window.innerWidth + "px";
        bs.height = window.innerHeight + "px";
        bs.overflow = "hidden";
        // Body size solution doesn't work on all mobile browser so this is the aleternative: fixed container
        var contStyle = container.style;
        contStyle.position = "fixed";
        contStyle.left = contStyle.top = "0px";
        // Reposition body
        document.body.scrollTop = 0;
    }
});

/**
 * <p>ContentStrategy class is the root strategy class of content's scale strategy,
 * it controls the behavior of how to scale the scene and setup the viewport for the game</p>
 *
 * Extends: Class.
 */
ContentStrategy = Class.extend({

    _result: {
        scale: [1, 1],
        viewport: null
    },

    _buildResult: function (containerW: any, containerH: any, contentW: any, contentH: any, scaleX: any, scaleY: any) {
        // Makes content fit better the canvas
        Math.abs(containerW - contentW) < 2 && (contentW = containerW);
        Math.abs(containerH - contentH) < 2 && (contentH = containerH);

        var viewport = rect(Math.round((containerW - contentW) / 2),
                               Math.round((containerH - contentH) / 2),
                               contentW, contentH);

        // Translate the content
        if (_renderType === game.RENDER_TYPE_CANVAS) {
            //TODO: modify something for setTransform
            //_renderContext.translate(viewport.x, viewport.y + contentH);
        }

        this._result.scale = [scaleX, scaleY];
        this._result.viewport = viewport;
        return this._result;
    },

    /**
     * Manipulation before applying the strategy
     * @param value - view - The target view (Type: view)
     */
    preApply: function (view: any) {
    },

    /**
     * Function to apply this strategy
     * The return value is {scale: [scaleX, scaleY], viewport: {Rect}},
     * The target view can then apply these value to itself, it's preferred not to modify directly its private variables
     * @param value - view (Type: view)
     * @param value - designedResolution (Type: Size)
     * @returns scaleAndViewportRect
     */
    apply: function (view: any, designedResolution: any) {
        return {"scale": [1, 1]};
    },

    /**
     * Manipulation after applying the strategy
     * @param value - view - The target view (Type: view)
     */
    postApply: function (view: any) {
    }
});

(function () {

// Container scale strategys
    /**
     * Extends: ContainerStrategy.
     */
    var EqualToFrame = ContainerStrategy.extend({
        apply: function (view: any) {
            var frameH = view._frameSize.height, containerStyle = container.style;
            this._setupContainer(view, view._frameSize.width, view._frameSize.height);
            // Setup container's margin and padding
            if (view._isRotated) {
                containerStyle.margin = '0 0 0 ' + frameH + 'px';
            }
            else {
                containerStyle.margin = '0px';
            }
        }
    });

    /**
     * Extends: ContainerStrategy.
     */
    var ProportionalToFrame = ContainerStrategy.extend({
        apply: function (view: any, designedResolution: any) {
            var frameW = view._frameSize.width, frameH = view._frameSize.height, containerStyle = container.style,
                designW = designedResolution.width, designH = designedResolution.height,
                scaleX = frameW / designW, scaleY = frameH / designH,
                containerW: any, containerH: any;

            scaleX < scaleY ? (containerW = frameW, containerH = designH * scaleX) : (containerW = designW * scaleY, containerH = frameH);

            // Adjust container size with integer value
            var offx = Math.round((frameW - containerW) / 2);
            var offy = Math.round((frameH - containerH) / 2);
            containerW = frameW - 2 * offx;
            containerH = frameH - 2 * offy;

            this._setupContainer(view, containerW, containerH);
            // Setup container's margin and padding
            if (view._isRotated) {
                containerStyle.margin = '0 0 0 ' + frameH + 'px';
            }
            else {
                containerStyle.margin = '0px';
            }
            containerStyle.paddingLeft = offx + "px";
            containerStyle.paddingRight = offx + "px";
            containerStyle.paddingTop = offy + "px";
            containerStyle.paddingBottom = offy + "px";
        }
    });

    /**
     * Extends: EqualToFrame.
     */
    var EqualToWindow = EqualToFrame.extend({
        preApply: function (view: any) {
            this._super(view);
            view._frame = document.documentElement;
        },

        apply: function (view: any) {
            this._super(view);
            this._fixContainer();
        }
    });

    /**
     * Extends: ProportionalToFrame.
     */
    var ProportionalToWindow = ProportionalToFrame.extend({
        preApply: function (view: any) {
            this._super(view);
            view._frame = document.documentElement;
        },

        apply: function (view: any, designedResolution: any) {
            this._super(view, designedResolution);
            this._fixContainer();
        }
    });

    /**
     * Extends: ContainerStrategy.
     */
    var OriginalContainer = ContainerStrategy.extend({
        apply: function (view: any) {
            this._setupContainer(view, _canvas.width, _canvas.height);
        }
    });

// #NOT STABLE on Android# Alias: Strategy that makes the container's size equals to the window's size
//    ContainerStrategy.EQUAL_TO_WINDOW = new EqualToWindow();
// #NOT STABLE on Android# Alias: Strategy that scale proportionally the container's size to window's size
//    ContainerStrategy.PROPORTION_TO_WINDOW = new ProportionalToWindow();
// Alias: Strategy that makes the container's size equals to the frame's size
    ContainerStrategy.EQUAL_TO_FRAME = new EqualToFrame();
// Alias: Strategy that scale proportionally the container's size to frame's size
    ContainerStrategy.PROPORTION_TO_FRAME = new ProportionalToFrame();
// Alias: Strategy that keeps the original container's size
    ContainerStrategy.ORIGINAL_CONTAINER = new OriginalContainer();

// Content scale strategys
    var ExactFit = ContentStrategy.extend({
        apply: function (view: any, designedResolution: any) {
            var containerW = _canvas.width, containerH = _canvas.height,
                scaleX = containerW / designedResolution.width, scaleY = containerH / designedResolution.height;

            return this._buildResult(containerW, containerH, containerW, containerH, scaleX, scaleY);
        }
    });

    var ShowAll = ContentStrategy.extend({
        apply: function (view: any, designedResolution: any) {
            var containerW = _canvas.width, containerH = _canvas.height,
                designW = designedResolution.width, designH = designedResolution.height,
                scaleX = containerW / designW, scaleY = containerH / designH, scale = 0,
                contentW: any, contentH: any;

            scaleX < scaleY ? (scale = scaleX, contentW = containerW, contentH = designH * scale)
                : (scale = scaleY, contentW = designW * scale, contentH = containerH);

            return this._buildResult(containerW, containerH, contentW, contentH, scale, scale);
        }
    });

    var NoBorder = ContentStrategy.extend({
        apply: function (view: any, designedResolution: any) {
            var containerW = _canvas.width, containerH = _canvas.height,
                designW = designedResolution.width, designH = designedResolution.height,
                scaleX = containerW / designW, scaleY = containerH / designH, scale: any,
                contentW: any, contentH: any;

            scaleX < scaleY ? (scale = scaleY, contentW = designW * scale, contentH = containerH)
                : (scale = scaleX, contentW = containerW, contentH = designH * scale);

            return this._buildResult(containerW, containerH, contentW, contentH, scale, scale);
        }
    });

    var FixedHeight = ContentStrategy.extend({
        apply: function (view: any, designedResolution: any) {
            var containerW = _canvas.width, containerH = _canvas.height,
                designH = designedResolution.height, scale = containerH / designH,
                contentW = containerW, contentH = containerH;

            return this._buildResult(containerW, containerH, contentW, contentH, scale, scale);
        },

        postApply: function (view: any) {
            director._winSizeInPoints = view.getVisibleSize();
        }
    });

    var FixedWidth = ContentStrategy.extend({
        apply: function (view: any, designedResolution: any) {
            var containerW = _canvas.width, containerH = _canvas.height,
                designW = designedResolution.width, scale = containerW / designW,
                contentW = containerW, contentH = containerH;

            return this._buildResult(containerW, containerH, contentW, contentH, scale, scale);
        },

        postApply: function (view: any) {
            director._winSizeInPoints = view.getVisibleSize();
        }
    });

// Alias: Strategy to scale the content's size to container's size, non proportional
    ContentStrategy.EXACT_FIT = new ExactFit();
// Alias: Strategy to scale the content's size proportionally to maximum size and keeps the whole content area to be visible
    ContentStrategy.SHOW_ALL = new ShowAll();
// Alias: Strategy to scale the content's size proportionally to fill the whole container area
    ContentStrategy.NO_BORDER = new NoBorder();
// Alias: Strategy to scale the content's height to container's height and proportionally scale its width
    ContentStrategy.FIXED_HEIGHT = new FixedHeight();
// Alias: Strategy to scale the content's width to container's width and proportionally scale its height
    ContentStrategy.FIXED_WIDTH = new FixedWidth();

})();

/**
 * <p>ResolutionPolicy class is the root strategy class of scale strategy,
 * its main task is to maintain the compatibility with Cocos2d-x</p>
 *
 * Extends: Class.
 * @param value - containerStg - The container strategy (Type: ContainerStrategy)
 * @param value - contentStg - The content strategy (Type: ContentStrategy)
 */
ResolutionPolicy = Class.extend({
    _containerStrategy: null,
    _contentStrategy: null,

    /**
     * Constructor of ResolutionPolicy
     * @param value - containerStg (Type: ContainerStrategy)
     * @param value - contentStg (Type: ContentStrategy)
     */
    ctor: function (containerStg: any, contentStg: any) {
        this.setContainerStrategy(containerStg);
        this.setContentStrategy(contentStg);
    },

    /**
     * Manipulation before applying the resolution policy
     * @param value - view - The target view (Type: view)
     */
    preApply: function (view: any) {
        this._containerStrategy.preApply(view);
        this._contentStrategy.preApply(view);
    },

    /**
     * Function to apply this resolution policy
     * The return value is {scale: [scaleX, scaleY], viewport: {Rect}},
     * The target view can then apply these value to itself, it's preferred not to modify directly its private variables
     * @param value - view - The target view (Type: view)
     * @param value - designedResolution - The user defined design resolution (Type: Size)
     * @returns An object contains the scale X/Y values and the viewport rect
     */
    apply: function (view: any, designedResolution: any) {
        this._containerStrategy.apply(view, designedResolution);
        return this._contentStrategy.apply(view, designedResolution);
    },

    /**
     * Manipulation after appyling the strategy
     * @param value - view - The target view (Type: view)
     */
    postApply: function (view: any) {
        this._containerStrategy.postApply(view);
        this._contentStrategy.postApply(view);
    },

    /**
     * Setup the container's scale strategy
     * @param value - containerStg (Type: ContainerStrategy)
     */
    setContainerStrategy: function (containerStg: any) {
        if (containerStg instanceof ContainerStrategy)
            this._containerStrategy = containerStg;
    },

    /**
     * Setup the content's scale strategy
     * @param value - contentStg (Type: ContentStrategy)
     */
    setContentStrategy: function (contentStg: any) {
        if (contentStg instanceof ContentStrategy)
            this._contentStrategy = contentStg;
    }
});

/**
 * Type: Number.
 * @static
 * The entire application is visible in the specified area without trying to preserve the original aspect ratio.
 * Distortion can occur, and the application may appear stretched or compressed.
 */
ResolutionPolicy.EXACT_FIT = 0;

/**
 * Type: Number.
 * @static
 * The entire application fills the specified area, without distortion but possibly with some cropping,
 * while maintaining the original aspect ratio of the application.
 */
ResolutionPolicy.NO_BORDER = 1;

/**
 * Type: Number.
 * @static
 * The entire application is visible in the specified area without distortion while maintaining the original
 * aspect ratio of the application. Borders can appear on two sides of the application.
 */
ResolutionPolicy.SHOW_ALL = 2;

/**
 * Type: Number.
 * @static
 * The application takes the height of the design resolution size and modifies the width of the internal
 * canvas so that it fits the aspect ratio of the device
 * no distortion will occur however you must make sure your application works on different
 * aspect ratios
 */
ResolutionPolicy.FIXED_HEIGHT = 3;

/**
 * Type: Number.
 * @static
 * The application takes the width of the design resolution size and modifies the height of the internal
 * canvas so that it fits the aspect ratio of the device
 * no distortion will occur however you must make sure your application works on different
 * aspect ratios
 */
ResolutionPolicy.FIXED_WIDTH = 4;

/**
 * Type: Number.
 * @static
 * Unknow policy
 */
ResolutionPolicy.UNKNOWN = 5;
