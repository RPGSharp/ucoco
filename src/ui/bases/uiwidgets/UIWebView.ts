import { container } from '../../../components/uBoot.js'
import { eventManager } from '../../../core/event-manager/uEventManager.js'
import { game } from '../../../components/uBoot.js'
import { view } from '../../../components/uBoot.js'
import { log } from '../../../components/uDebugger.js'
import { sys } from '../../../components/uBoot.js'
import { _renderType } from '../../../components/uBoot.js'
import { Node } from '../../../core/base-nodes/uNode.js'
import { uUI } from '../system/CocosGUI.js'
/**
 * @class * @extends uUI.Widget
 * @brief A View that displays web pages.
 *
 * @note WebView displays web pages based on DOM element
 * WebView will be rendered above all other graphical elements.
 *
 * @property path - - The url to be shown in the web view
 */
uUI.WebView = uUI.Widget.extend(/** @lends uUI.WebView# */{

    ctor: function (path: any) {
        uUI.Widget.prototype.ctor.call(this);
        this._EventList = {};
        if (path)
            this.loadURL(path);
    },

    visit: function () {
        var cmd = this._renderCmd,
            div = cmd._div;
        if (this._visible) {
            container.appendChild(div);
            if (this._listener === null)
                this._listener = eventManager.addCustomListener(game.EVENT_RESIZE, function () {
                    cmd.resize();
                });
        } else {
            var hasChild = false;
            if ('contains' in container) {
                hasChild = container.contains(div);
            } else {
                hasChild = container.compareDocumentPosition(div) % 16 as any;
            }
            if (hasChild)
                container.removeChild(div);
            var list = eventManager._listenersMap[game.EVENT_RESIZE].getFixedPriorityListeners();
            eventManager._removeListenerInVector(list, cmd._listener);
            cmd._listener = null;
        }
        cmd.updateStatus();
        cmd.resize(view);
    },

    setJavascriptInterfaceScheme: function (scheme: any) {
    },
    loadData: function (data: any, MIMEType: any, encoding: any, baseURL: any) {
    },
    loadHTMLString: function (string: any, baseURL: any) {
    },


    /**
     * Load an URL
     * @param url - */
    loadURL: function (url: any) {
        this._renderCmd.updateURL(url);
        this._dispatchEvent(uUI.WebView.EventType.LOADING);
    },

    /**
     * Stop loading
     */
    stopLoading: function () {
        log("Web does not support loading");
    },

    /**
     * Reload the WebView
     */
    reload: function () {
        var iframe = this._renderCmd._iframe;
        if (iframe) {
            var win = iframe.contentWindow;
            if (win && win.location)
                win.location.reload();
        }
    },

    /**
     * Determine whether to go back
     */
    canGoBack: function () {
        log("Web does not support query history");
        return true;
    },

    /**
     * Determine whether to go forward
     */
    canGoForward: function () {
        log("Web does not support query history");
        return true;
    },

    /**
     * go back
     */
    goBack: function () {
        try {
            if (uUI.WebView._polyfill.closeHistory)
                return log("The current browser does not support the GoBack");
            var iframe = this._renderCmd._iframe;
            if (iframe) {
                var win = iframe.contentWindow;
                if (win && win.location)
                    try {
                        win.history.back.call(win);
                    } catch (error: any) {
                        win.history.back();
                    }
            }
        } catch (err: any) {
            log(err);
        }
    },

    /**
     * go forward
     */
    goForward: function () {
        try {
            if (uUI.WebView._polyfill.closeHistory)
                return log("The current browser does not support the GoForward");
            var iframe = this._renderCmd._iframe;
            if (iframe) {
                var win = iframe.contentWindow;
                if (win && win.location)
                    try {
                        win.history.forward.call(win);
                    } catch (error: any) {
                        win.history.forward();
                    }
            }
        } catch (err: any) {
            log(err);
        }
    },

    /**
     * In the webview execution within a period of js string
     * @param str - */
    evaluateJS: function (str: any) {
        var iframe = this._renderCmd._iframe;
        if (iframe) {
            var win = iframe.contentWindow;
            try {
                win.eval(str);
                this._dispatchEvent(uUI.WebView.EventType.JS_EVALUATED);
            } catch (err: any) {
                console.error(err);
            }
        }
    },

    /**
     * Limited scale
     */
    setScalesPageToFit: function () {
        log("Web does not support zoom");
    },

    /**
     * The binding event
     * @param event - * @param callback - */
    setEventListener: function (event: any, callback: any) {
        this._EventList[event] = callback;
    },

    /**
     * Delete events
     * @param event - */
    removeEventListener: function (event: any) {
        this._EventList[event] = null;
    },

    _dispatchEvent: function (event: any) {
        var callback = this._EventList[event];
        if (callback)
            callback.call(this, this, this._renderCmd._iframe.src);
    },

    _createRenderCmd: function () {
        return new uUI.WebView.RenderCmd(this);
    },

    /**
     * Set the contentSize
     * @param w - * @param h - */
    setContentSize: function (w: any, h: any) {
        uUI.Widget.prototype.setContentSize.call(this, w, h);
        if (h === undefined) {
            h = w.height;
            w = w.width;
        }
        this._renderCmd.changeSize(w, h);
    },

    /**
     * remove node
     */
    cleanup: function () {
        this._renderCmd.removeDom();
        this.stopAllActions();
        this.unscheduleAllCallbacks();
    }
});

/**
 * The WebView support list of events
 * @type {{LOADING: string, LOADED: string, ERROR: string}}
 */
uUI.WebView.EventType = {
    LOADING: "loading",
    LOADED: "load",
    ERROR: "error",
    JS_EVALUATED: "js"
};

(function () {

    var polyfill = uUI.WebView._polyfill = {
        devicePixelRatio: false,
        enableDiv: false
    };

    if (sys.os === sys.OS_IOS)
        polyfill.enableDiv = true;

    if (sys.isMobile) {
        if (sys.browserType === sys.BROWSER_TYPE_FIREFOX) {
            (polyfill as any).enableBG = true;
        }
    } else {
        if (sys.browserType === sys.BROWSER_TYPE_IE) {
            (polyfill as any).closeHistory = true;
        }
    }


})();

(function (polyfill: any) {

    var RenderCmd = null;
    if (_renderType === game.RENDER_TYPE_WEBGL) {
        RenderCmd = Node.WebGLRenderCmd;
    } else {
        RenderCmd = Node.CanvasRenderCmd;
    }

    uUI.WebView.RenderCmd = function (node: any) {
        this._rootCtor(node);

        this._div = null;
        this._iframe = null;

        if (polyfill.enableDiv) {
            this._div = document.createElement("div");
            this._div.style["-webkit-overflow"] = "auto";
            this._div.style["-webkit-overflow-scrolling"] = "touch";
            this._iframe = document.createElement("iframe");
            this._iframe.style["width"] = "100%";
            this._iframe.style["height"] = "100%";
            this._div.appendChild(this._iframe);
        } else {
            this._div = this._iframe = document.createElement("iframe");
        }

        if (polyfill.enableBG)
            this._div.style["background"] = "#FFF";

        this._iframe.addEventListener("load", function () {
            node._dispatchEvent(uUI.WebView.EventType.LOADED);
        });
        this._iframe.addEventListener("error", function () {
            node._dispatchEvent(uUI.WebView.EventType.ERROR);
        });
        this._div.style["background"] = "#FFF";
        this._div.style.height = "200px";
        this._div.style.width = "300px";
        this._div.style.overflow = "scroll";
        this._div.style["border"] = "none";
        this._listener = null;
        this.initStyle();
    };

    var proto = uUI.WebView.RenderCmd.prototype = Object.create(RenderCmd.prototype);
    proto.constructor = uUI.WebView.RenderCmd;

    proto.transform = function (parentCmd: any, recursive: any) {
        this.originTransform(parentCmd, recursive);
        this.updateMatrix(this._worldTransform, view._scaleX, view._scaleY);
    };

    proto.updateStatus = function () {
        polyfill.devicePixelRatio = view.isRetinaEnabled();
        var flags = Node._dirtyFlags, locFlag = this._dirtyFlag;
        if (locFlag & flags.transformDirty) {
            //update the transform
            this.transform(this.getParentRenderCmd(), true);
            this.updateMatrix(this._worldTransform, view._scaleX, view._scaleY);
            this._dirtyFlag = this._dirtyFlag & Node._dirtyFlags.transformDirty ^ this._dirtyFlag;
        }

        if (locFlag & flags.orderDirty) {
            this._dirtyFlag = this._dirtyFlag & flags.orderDirty ^ this._dirtyFlag;
        }
    };

    proto.resize = function (view: any) {
        view = view || view;
        var node = this._node;
        if (node._parent && node._visible)
            this.updateMatrix(this._worldTransform, view._scaleX, view._scaleY);
        else {
            var list = eventManager._listenersMap[game.EVENT_RESIZE].getFixedPriorityListeners();
            eventManager._removeListenerInVector(list, this._listener);
            this._listener = null;
        }
    };

    proto.updateMatrix = function (t: any, scaleX: any, scaleY: any) {
        var node = this._node;
        if (polyfill.devicePixelRatio) {
            var dpr = view.getDevicePixelRatio();
            scaleX = scaleX / dpr;
            scaleY = scaleY / dpr;
        }
        if (this._loaded === false) return;
        var containerStyle = game.container.style,
            offsetX = parseInt(containerStyle.paddingLeft),
            offsetY = parseInt(containerStyle.paddingBottom),
            cw = node._contentSize.width,
            ch = node._contentSize.height;
        var a = t.a * scaleX,
            b = t.b,
            c = t.c,
            d = t.d * scaleY,
            tx = offsetX + t.tx * scaleX - cw / 2 + cw * node._scaleX / 2 * scaleX,
            ty = offsetY + t.ty * scaleY - ch / 2 + ch * node._scaleY / 2 * scaleY;
        var matrix = "matrix(" + a + "," + b + "," + c + "," + d + "," + tx + "," + -ty + ")";
        this._div.style["transform"] = matrix;
        this._div.style["-webkit-transform"] = matrix;
    };

    proto.initStyle = function () {
        if (!this._div)  return;
        var div = this._div;
        div.style.position = "absolute";
        div.style.bottom = "0px";
        div.style.left = "0px";
    };

    proto.updateURL = function (url: any) {
        var iframe = this._iframe;
        iframe.src = url;
        var self = this;
        var cb = function () {
            self._loaded = true;
            iframe.removeEventListener("load", cb);
        };
        iframe.addEventListener("load", cb);
    };

    proto.changeSize = function (w: any, h: any) {
        var div = this._div;
        if (div) {
            div.style["width"] = w + "px";
            div.style["height"] = h + "px";
        }
    };

    proto.removeDom = function () {
        var div = this._div;
        if (div) {
            var hasChild = false;
            if ('contains' in container) {
                hasChild = container.contains(div);
            } else {
                hasChild = container.compareDocumentPosition(div) % 16 as any;
            }
            if (hasChild)
                container.removeChild(div);
        }
    };

})(uUI.WebView._polyfill);
