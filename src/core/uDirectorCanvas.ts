import { onGameReady } from '../RuntimeState.js'
import { _renderType } from '../components/uBoot.js'
import { Director } from './uDirector.js'
import { eventManager } from './event-manager/uEventManager.js'
import { renderer } from '../components/uBoot.js'
import { _canvas } from '../components/uBoot.js'
import { view } from '../components/uBoot.js'
import { p } from './cocoa/uGeometry.js'
import { _fpsImage } from '../components/Base64Images.js'
onGameReady(function (game: any) {
game.addEventListener(game.EVENT_RENDERER_INITED, function () {

    if (_renderType === game.RENDER_TYPE_CANVAS) {
        var _p = Director.prototype;

        _p.getProjection = function (projection: any) {
            return this._projection;
        };

        _p.setProjection = function (projection: any) {
            this._projection = projection;
            eventManager.dispatchEvent(this._eventProjectionChanged);
        };

        _p.setDepthTest = function () {
        };

        _p.setClearColor = function (clearColor: any) {
            renderer._clearColor = clearColor;
            renderer._clearFillStyle = 'rgb(' + clearColor.r + ',' + clearColor.g + ',' + clearColor.b +')' ;
        };

        _p.setOpenGLView = function (openGLView: any) {
            // set size
            this._winSizeInPoints.width = _canvas.width;      //this._openGLView.getDesignResolutionSize();
            this._winSizeInPoints.height = _canvas.height;
            this._openGLView = openGLView || view;
            if (eventManager)
                eventManager.setEnabled(true);
        };

        _p.getVisibleSize = function () {
            //if (this._openGLView) {
            //return this._openGLView.getVisibleSize();
            //} else {
            return this.getWinSize();
            //}
        };

        _p.getVisibleOrigin = function () {
            //if (this._openGLView) {
            //return this._openGLView.getVisibleOrigin();
            //} else {
            return p(0, 0);
            //}
        };
    } else {
        Director._fpsImage = new Image();
        Director._fpsImage.addEventListener("load", function () {
            Director._fpsImageLoaded = true;
        });
        if (_fpsImage) {
            Director._fpsImage.src = _fpsImage;
        }
    }
});
})
