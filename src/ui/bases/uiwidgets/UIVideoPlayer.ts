// Legacy globals kept for type checking only; runtime behavior is unchanged.
declare const video: any
import { container } from '../../../components/uBoot.js'
import { eventManager } from '../../../core/event-manager/uEventManager.js'
import { game } from '../../../components/uBoot.js'
import { log } from '../../../components/uDebugger.js'
import { screen } from '../../../core/platform/uScreen.js'
import { sys } from '../../../components/uBoot.js'
import { _renderType } from '../../../components/uBoot.js'
import { Node } from '../../../core/base-nodes/uNode.js'
import { view } from '../../../components/uBoot.js'
import { loader } from '../../../components/uBoot.js'
import { path } from '../../../components/uBoot.js'
import { uUI } from '../system/CocosGUI.js'
/**
 * @class * @extends uUI.Widget
 * @brief Displays a video file.
 *
 * @note VideoPlayer displays a video file based on DOM element
 * VideoPlayer will be rendered above all other graphical elements.
 *
 * @property path - - The video path
 */
uUI.VideoPlayer = uUI.Widget.extend(/** @lends uUI.VideoPlayer# */{

    _played: false,
    _playing: false,
    _stopped: true,

    ctor: function (path: any) {
        uUI.Widget.prototype.ctor.call(this);
        this._EventList = {};
        if (path)
            this.setURL(path);
    },

    _createRenderCmd: function () {
        return new uUI.VideoPlayer.RenderCmd(this);
    },

    visit: function () {
        var cmd = this._renderCmd,
            div = cmd._div;
        if (this._visible) {
            container.appendChild(cmd._video);
            if (this._listener === null)
                this._listener = eventManager.addCustomListener(game.EVENT_RESIZE, function () {
                    cmd.resize();
                });
        } else {
            var hasChild = false;
            if ('contains' in container) {
                hasChild = container.contains(cmd._video);
            } else {
                hasChild = container.compareDocumentPosition(cmd._video) % 16 as any;
            }
            if (hasChild)
                container.removeChild(cmd._video);
            eventManager.removeListener(cmd._listener);
            cmd._listener = null;
        }
        cmd.updateStatus();
        cmd.resize();
    },

    /**
     * Set the video address
     * Automatically replace extname
     * All supported video formats will be added to the video
     * @param address - */
    setURL: function (address: any) {
        this._renderCmd.updateURL(address);
    },

    /**
     * Get the video path
     * @returns {String}
     */
    getURL: function () {
        return this._renderCmd._url;
    },

    /**
     * Play the video
     */
    play: function () {
        var self = this,
            video = this._renderCmd._video;
        if (video) {
            this._played = true;
            video.pause();
            if (this._stopped !== false || this._playing !== false || this._played !== true)
                video.currentTime = 0;
            if (uUI.VideoPlayer._polyfill.autoplayAfterOperation) {
                setTimeout(function () {
                    video.play();
                    self._playing = true;
                    self._stopped = false;
                }, 20);
            } else {
                video.play();
                this._playing = true;
                this._stopped = false;
            }
        }
    },

    /**
     * Pause the video
     */
    pause: function () {
        var video = this._renderCmd._video;
        if (video && this._playing === true && this._stopped === false) {
            video.pause();
            this._playing = false;
        }
    },

    /**
     * Resume the video
     */
    resume: function () {
        if (this._stopped === false && this._playing === false && this._played === true) {
            this.play();
        }
    },

    /**
     * Stop the video
     */
    stop: function () {
        var self = this,
            video = this._renderCmd._video;
        if (video) {
            video.pause();
            video.currentTime = 0;
            this._playing = false;
            this._stopped = true;
        }

        setTimeout(function () {
            self._dispatchEvent(uUI.VideoPlayer.EventType.STOPPED);
        }, 0);
    },
    /**
     * Jump to the specified point in time
     * @param sec - */
    seekTo: function (sec: any) {
        var video = this._renderCmd._video;
        if (video) {
            video.currentTime = sec;
            if (uUI.VideoPlayer._polyfill.autoplayAfterOperation && this.isPlaying()) {
                setTimeout(function () {
                    video.play();
                }, 20);
            }
        }
    },

    /**
     * Whether the video is playing
     * @returns {boolean}
     */
    isPlaying: function () {
        if (uUI.VideoPlayer._polyfill.autoplayAfterOperation && this._playing) {
            setTimeout(function () {
                video.play();
            }, 20);
        }
        return this._playing;
    },

    /**
     * Whether to keep the aspect ratio
     */
    setKeepAspectRatioEnabled: function (enable: any) {
        log("On the web is always keep the aspect ratio");
    },
    isKeepAspectRatioEnabled: function () {
        return false;
    },

    /**
     * Set whether the full screen
     * May appear inconsistent in different browsers
     * @param enable - */
    setFullScreenEnabled: function (enable: any) {
        var video = this._renderCmd._video;
        if (video) {
            if (enable)
                screen.requestFullScreen(video);
            else
                screen.exitFullScreen(video);
        }
    },

    /**
     * Determine whether already full screen
     */
    isFullScreenEnabled: function () {
        log("Can't know status");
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
            callback.call(this, this, this._renderCmd._video.src);
    },

    /**
     * Trigger playing events
     */
    onPlayEvent: function () {
        var list = this._EventList[uUI.VideoPlayer.EventType.PLAYING];
        if (list)
            for (var i = 0; i < list.length; i++)
                list[i].call(this, this, this._renderCmd._video.src);
    },

    setContentSize: function (w: any, h: any) {
        uUI.Widget.prototype.setContentSize.call(this, w, h);
        if (h === undefined) {
            h = w.height;
            w = w.width;
        }
        this._renderCmd.changeSize(w, h);
    },

    cleanup: function () {
        this._renderCmd.removeDom();
        this.stopAllActions();
        this.unscheduleAllCallbacks();
    },

    onEnter: function () {
        uUI.Widget.prototype.onEnter.call(this);
        var list = uUI.VideoPlayer.elements;
        if (list.indexOf(this) === -1)
            list.push(this);
    },

    onExit: function () {
        uUI.Widget.prototype.onExit.call(this);
        var list = uUI.VideoPlayer.elements;
        var index = list.indexOf(this);
        if (index !== -1)
            list.splice(index, 1);
    }

});

// VideoHTMLElement list
uUI.VideoPlayer.elements = [];
uUI.VideoPlayer.pauseElements = [];

eventManager.addCustomListener(game.EVENT_HIDE, function () {
    var list = uUI.VideoPlayer.elements;
    for (var node: any, i = 0; i < list.length; i++) {
        node = list[i];
        if (list[i]._playing) {
            node.pause();
            uUI.VideoPlayer.pauseElements.push(node);
        }
    }
});
eventManager.addCustomListener(game.EVENT_SHOW, function () {
    var list = uUI.VideoPlayer.pauseElements;
    var node = list.pop();
    while (node) {
        node.play();
        node = list.pop();
    }
});

/**
 * The VideoPlayer support list of events
 * @type {{PLAYING: string, PAUSED: string, STOPPED: string, COMPLETED: string}}
 */
uUI.VideoPlayer.EventType = {
    PLAYING: "play",
    PAUSED: "pause",
    STOPPED: "stop",
    COMPLETED: "complete"
};

(function (video: any) {
    /**
     * Adapter various machines
     * @devicePixelRatio Whether you need to consider devicePixelRatio calculated position
     * @event To get the data using events
     */
    video._polyfill = {
        devicePixelRatio: false,
        event: "canplay",
        canPlayType: []
    };

    (function () {
        /**
         * Some old browser only supports Theora encode video
         * But native does not support this encode,
         * so it is best to provide mp4 and webm or ogv file
         */
        var dom = document.createElement("video");
        if (dom.canPlayType("video/ogg")) {
            video._polyfill.canPlayType.push(".ogg");
            video._polyfill.canPlayType.push(".ogv");
        }
        if (dom.canPlayType("video/mp4"))
            video._polyfill.canPlayType.push(".mp4");
        if (dom.canPlayType("video/webm"))
            video._polyfill.canPlayType.push(".webm");
    })();

    if (sys.OS_IOS === sys.os) {
        video._polyfill.devicePixelRatio = true;
        video._polyfill.event = "progress";
    }
    if (sys.browserType === sys.BROWSER_TYPE_FIREFOX) {
        video._polyfill.autoplayAfterOperation = true;
    }

    var style = document.createElement("style");
    style.innerHTML = ".cocosVideo:-moz-full-screen{transform:matrix(1,0,0,1,0,0) !important;}" +
        ".cocosVideo:full-screen{transform:matrix(1,0,0,1,0,0) !important;}" +
        ".cocosVideo:-webkit-full-screen{transform:matrix(1,0,0,1,0,0) !important;}";
    document.head.appendChild(style);

})(uUI.VideoPlayer);

(function (polyfill: any) {

    var RenderCmd = null;
    if (_renderType === game.RENDER_TYPE_WEBGL) {
        RenderCmd = Node.WebGLRenderCmd;
    } else {
        RenderCmd = Node.CanvasRenderCmd;
    }

    uUI.VideoPlayer.RenderCmd = function (node: any) {
        this._rootCtor(node);
        this._listener = null;
        this._url = "";
        this.initStyle();
    };
    
    var proto = uUI.VideoPlayer.RenderCmd.prototype = Object.create(RenderCmd.prototype);
    proto.constructor = uUI.VideoPlayer.RenderCmd;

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
            eventManager.removeListener(this._listener);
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
        this._video.style["transform"] = matrix;
        this._video.style["-webkit-transform"] = matrix;
    };

    proto.updateURL = function (path: any) {
        var source: any, video: any, hasChild: any, container: any, extname: any;
        var node = this._node;

        if (this._url == path)
            return;

        this._url = path;

        if (loader.resPath && !/^http/.test(path))
            path = path.join(loader.resPath, path);

        hasChild = false;
        container = container;
        if ('contains' in container) {
            hasChild = container.contains(this._video);
        } else {
            hasChild = container.compareDocumentPosition(this._video) % 16;
        }
        if (hasChild)
            container.removeChild(this._video);

        this._video = document.createElement("video");
        video = this._video;
        this.bindEvent();
        var self = this;

        var cb = function () {
            if (self._loaded == true)
                return;
            self._loaded = true;
            self.changeSize();
            self.setDirtyFlag(Node._dirtyFlags.transformDirty);
            video.removeEventListener(polyfill.event, cb);
            video.currentTime = 0;
            video.style["visibility"] = "visible";
            //IOS does not display video images
            video.play();
            if (!node._played) {
                video.pause();
                video.currentTime = 0;
            }
        };
        video.addEventListener(polyfill.event, cb);

        //video.controls = "controls";
        video.preload = "metadata";
        video.style["visibility"] = "hidden";
        this._loaded = false;
        node._played = false;
        node._playing = false;
        node._stopped = true;
        this.initStyle();
        this._node.visit();

        source = document.createElement("source");
        source.src = path;
        video.appendChild(source);

        extname = path.extname(path);
        for (var i = 0; i < polyfill.canPlayType.length; i++) {
            if (extname !== polyfill.canPlayType[i]) {
                source = document.createElement("source");
                source.src = path.replace(extname, polyfill.canPlayType[i]);
                video.appendChild(source);
            }
        }
    };

    proto.bindEvent = function () {
        var self = this,
            node = this._node,
            video = this._video;
        //binding event
        video.addEventListener("ended", function () {
            node._renderCmd.updateMatrix(self._worldTransform, view._scaleX, view._scaleY);
            node._playing = false;
            node._dispatchEvent(uUI.VideoPlayer.EventType.COMPLETED);
        });
        video.addEventListener("play", function () {
            node._dispatchEvent(uUI.VideoPlayer.EventType.PLAYING);
        });
        video.addEventListener("pause", function () {
            node._dispatchEvent(uUI.VideoPlayer.EventType.PAUSED);
        });
    };

    proto.initStyle = function () {
        if (!this._video)  return;
        var video = this._video;
        video.style.position = "absolute";
        video.style.bottom = "0px";
        video.style.left = "0px";
        video.className = "cocosVideo";
    };

    proto.changeSize = function (w: any, h: any) {
        var contentSize = this._node._contentSize;
        w = w || contentSize.width;
        h = h || contentSize.height;
        var video = this._video;
        if (video) {
            if (w !== 0)
                video.width = w;
            if (h !== 0)
                video.height = h;
        }
    };

    proto.removeDom = function () {
        var video = this._video;
        if (video) {
            var hasChild = false;
            if ('contains' in container) {
                hasChild = container.contains(video);
            } else {
                hasChild = container.compareDocumentPosition(video) % 16 as any;
            }
            if (hasChild)
                container.removeChild(video);
        }
    };

})(uUI.VideoPlayer._polyfill);
