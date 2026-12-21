import '../core/base-nodes/uNodeCanvasRenderCmd.js'
import { RenderTexture } from './uRenderTexture.js'
import { CanvasContextWrapper } from '../core/renderer/RendererCanvas.js'
import { Node } from '../core/base-nodes/uNode.js'
import { contentScaleFactor } from '../core/platform/uMacro.js'
import { Texture2D } from '../core/textures/uTexture2D.js'
import { Sprite } from '../core/sprites/uSprite.js'
import { ONE } from '../core/platform/uMacro.js'
import { ONE_MINUS_SRC_ALPHA } from '../core/platform/uMacro.js'
import { renderer } from '../components/uBoot.js'
import { log } from '../components/uDebugger.js'
(function () {
    RenderTexture.CanvasRenderCmd = function (renderableObject: any) {
        this._rootCtor(renderableObject);
        this._needDraw = false;
        this._clearColorStr = "rgba(255,255,255,1)";

        this._cacheCanvas = document.createElement('canvas');
        this._cacheContext = new CanvasContextWrapper(this._cacheCanvas.getContext('2d'));
    };

    var proto = RenderTexture.CanvasRenderCmd.prototype = Object.create(Node.CanvasRenderCmd.prototype);
    proto.constructor = RenderTexture.CanvasRenderCmd;

    proto.cleanup = function () {
        this._cacheContext = null;
        this._cacheCanvas = null;
    };

    proto.clearStencil = function (stencilValue: any) {
    };

    proto.setVirtualViewport = function (rtBegin: any, fullRect: any, fullViewport: any) {
    };

    proto.updateClearColor = function (clearColor: any) {
        this._clearColorStr = "rgba(" + (0 | clearColor.r) + "," + (0 | clearColor.g) + "," + (0 | clearColor.b) + "," + clearColor.a / 255 + ")";
    };

    proto.initWithWidthAndHeight = function (width: any, height: any, format: any, depthStencilFormat: any) {
        var node = this._node;
        var locCacheCanvas = this._cacheCanvas, locScaleFactor = contentScaleFactor();
        locCacheCanvas.width = 0 | (width * locScaleFactor);
        locCacheCanvas.height = 0 | (height * locScaleFactor);

        var texture = new Texture2D();
        texture.initWithElement(locCacheCanvas);
        texture.handleLoadedTexture();

        var locSprite = node.sprite = new Sprite(texture);
        locSprite.setBlendFunc(ONE, ONE_MINUS_SRC_ALPHA);
        // Disabled by default.
        node.autoDraw = false;
        // add sprite for backward compatibility
        node.addChild(locSprite);
        return true;
    };

    proto.begin = function () {
    };

    proto._beginWithClear = function (r: any, g: any, b: any, a: any, depthValue: any, stencilValue: any, flags: any) {
        r = r || 0;
        g = g || 0;
        b = b || 0;
        a = isNaN(a) ? 255 : a;

        var context = this._cacheContext.getContext();
        var locCanvas = this._cacheCanvas;
        context.setTransform(1, 0, 0, 1, 0, 0);
        this._cacheContext.setFillStyle("rgba(" + (0 | r) + "," + (0 | g) + "," + (0 | b) + "," + a / 255 + ")");
        context.clearRect(0, 0, locCanvas.width, locCanvas.height);
        context.fillRect(0, 0, locCanvas.width, locCanvas.height);
    };

    proto.end = function () {
        var node = this._node;

        var scale = contentScaleFactor();
        renderer._renderingToCacheCanvas(this._cacheContext, node.__instanceId, scale, scale);
        var spriteRenderCmd = node.sprite._renderCmd;
        spriteRenderCmd._notifyRegionStatus && spriteRenderCmd._notifyRegionStatus(Node.CanvasRenderCmd.RegionStatus.Dirty);
    };

    proto.clearRect = function (x: any, y: any, width: any, height: any) {
        this._cacheContext.clearRect(x, y, width, -height);
    };

    proto.clearDepth = function (depthValue: any) {
        log("clearDepth isn't supported on Cocos2d-Html5");
    };
})();
