import { director } from '../../CCBoot.js'
import { onGameReady } from '../../src/runtime-state.js'
export let DirectorDelegate
import { _renderType } from '../../CCBoot.js'
import { Class } from './platform/CCClass.js'
import { Director } from './CCDirector.js'
import { Node } from './base-nodes/CCNode.js'
import { eventManager } from './event-manager/CCEventManager.js'
import { kmGLMatrixMode } from '../kazmath/gl/matrix.js'
import { KM_GL_PROJECTION } from '../kazmath/gl/matrix.js'
import { kmGLLoadIdentity } from '../kazmath/gl/matrix.js'
import { math } from '../kazmath/utility.js'
import { kmGLMultMatrix } from '../kazmath/gl/matrix.js'
import { KM_GL_MODELVIEW } from '../kazmath/gl/matrix.js'
import { log } from '../../CCDebugger.js'
import { _LogInfos } from '../../CCDebugger.js'
import { setProjectionMatrixDirty } from '../shaders/CCGLStateCache.js'
import { renderer } from '../../CCBoot.js'
import { _canvas } from '../../CCBoot.js'
import { configuration } from './CCConfiguration.js'
import { glBlendFunc } from '../shaders/CCGLStateCache.js'
import { BLEND_SRC } from './platform/CCMacro.js'
import { BLEND_DST } from './platform/CCMacro.js'
import { _renderContext } from '../../CCBoot.js'
/****************************************************************************
 Copyright (c) 2008-2010 Ricardo Quesada
 Copyright (c) 2011-2012 cocos2d-x.org
 Copyright (c) 2013-2014 Chukong Technologies Inc.

 http://www.cocos2d-x.org

 Permission is hereby granted, free of charge, to any person obtaining a copy
 of this software and associated documentation files (the "Software"), to deal
 in the Software without restriction, including without limitation the rights
 to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 copies of the Software, and to permit persons to whom the Software is
 furnished to do so, subject to the following conditions:

 The above copyright notice and this permission notice shall be included in
 all copies or substantial portions of the Software.

 THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 THE SOFTWARE.
 ****************************************************************************/

onGameReady(function (game) {
game.addEventListener(game.EVENT_RENDERER_INITED, function () {

    // Do nothing under other render mode
    if (_renderType !== game.RENDER_TYPE_WEBGL) {
        return;
    }

    /**
     * OpenGL projection protocol
     * @class
     * @extends cc.Class
     */
    DirectorDelegate = Class.extend(/** @lends cc.DirectorDelegate# */{
        /**
         * Called by CCDirector when the projection is updated, and "custom" projection is used
         */
        updateProjection: function () {
        }
    });

    var _p = Director.prototype;

    var recursiveChild = function(node){
        if(node && node._renderCmd){
            node._renderCmd.setDirtyFlag(Node._dirtyFlags.transformDirty);
            var i, children = node._children;
            for(i=0; i<children.length; i++){
                recursiveChild(children[i]);
            }
        }
    };

    eventManager.addCustomListener(Director.EVENT_PROJECTION_CHANGED, function(){
var stack = director._scenesStack;
        for(var  i=0; i<stack.length; i++)
            recursiveChild(stack[i]);
    });

    _p.setProjection = function (projection) {
        var _t = this;
        var size = _t._winSizeInPoints;

        _t.setViewport();

        var view = _t._openGLView,
            ox = view._viewPortRect.x / view._scaleX,
            oy = view._viewPortRect.y / view._scaleY;

        switch (projection) {
            case Director.PROJECTION_2D:
                kmGLMatrixMode(KM_GL_PROJECTION);
                kmGLLoadIdentity();
                var orthoMatrix = math.Matrix4.createOrthographicProjection(
                    0,
                    size.width,
                    0,
                    size.height,
                    -1024, 1024);
                kmGLMultMatrix(orthoMatrix);
                kmGLMatrixMode(KM_GL_MODELVIEW);
                kmGLLoadIdentity();
                break;
            case Director.PROJECTION_3D:
                var zeye = _t.getZEye();
                var matrixPerspective = new math.Matrix4(), matrixLookup = new math.Matrix4();
                kmGLMatrixMode(KM_GL_PROJECTION);
                kmGLLoadIdentity();

                // issue #1334
                matrixPerspective = math.Matrix4.createPerspectiveProjection(60, size.width / size.height, 0.1, zeye * 2);

                kmGLMultMatrix(matrixPerspective);

                var eye = new math.Vec3(-ox + size.width / 2, -oy + size.height / 2, zeye);
                var center = new math.Vec3( -ox + size.width / 2, -oy + size.height / 2, 0.0);
                var up = new math.Vec3( 0.0, 1.0, 0.0);
                matrixLookup.lookAt(eye, center, up);
                kmGLMultMatrix(matrixLookup);
                
                kmGLMatrixMode(KM_GL_MODELVIEW);
                kmGLLoadIdentity();
                break;
            case Director.PROJECTION_CUSTOM:
                if (_t._projectionDelegate)
                    _t._projectionDelegate.updateProjection();
                break;
            default:
                log(_LogInfos.Director_setProjection);
                break;
        }
        _t._projection = projection;
        eventManager.dispatchEvent(_t._eventProjectionChanged);
        setProjectionMatrixDirty();
        renderer.childrenOrderDirty = true;
    };

    _p.setDepthTest = function (on) {
        renderer.setDepthTest(on);
    };

    _p.setClearColor = function (clearColor) {
        renderer._clearColor = clearColor;
    };

    _p.setOpenGLView = function (openGLView) {
        var _t = this;
        // set size
        _t._winSizeInPoints.width = _canvas.width;      //_t._openGLView.getDesignResolutionSize();
        _t._winSizeInPoints.height = _canvas.height;
        _t._openGLView = openGLView || view;

        // Configuration. Gather GPU info
        var conf = configuration;
        conf.gatherGPUInfo();
        conf.dumpInfo();

        // set size
        //_t._winSizeInPoints = _t._openGLView.getDesignResolutionSize();
        //_t._winSizeInPixels = cc.size(_t._winSizeInPoints.width * _t._contentScaleFactor, _t._winSizeInPoints.height * _t._contentScaleFactor);

        //if (_t._openGLView != openGLView) {
        // because EAGLView is not kind of CCObject

        //if (_t._openGLView)
        _t.setGLDefaultValues();

        /* if (_t._contentScaleFactor != 1) {
         _t.updateContentScaleFactor();
         }*/

        //}
        if (eventManager)
            eventManager.setEnabled(true);
    };

    _p.getVisibleSize = function () {
        //if (this._openGLView) {
        return this._openGLView.getVisibleSize();
        //} else {
        //return this.getWinSize();
        //}
    };

    _p.getVisibleOrigin = function () {
        //if (this._openGLView) {
        return this._openGLView.getVisibleOrigin();
        //} else {
        //return cc.p(0,0);
        //}
    };

    _p.getZEye = function () {
        return (this._winSizeInPoints.height / 1.15469993750 );
    };

    _p.setViewport = function () {
        var view = this._openGLView;
        if (view) {
            var locWinSizeInPoints = this._winSizeInPoints;
            view.setViewPortInPoints(-view._viewPortRect.x/view._scaleX, -view._viewPortRect.y/view._scaleY, locWinSizeInPoints.width, locWinSizeInPoints.height);
        }
    };

    _p.getOpenGLView = function () {
        return this._openGLView;
    };

    _p.getProjection = function () {
        return this._projection;
    };

    _p.setAlphaBlending = function (on) {
        if (on)
            glBlendFunc(BLEND_SRC, BLEND_DST);
        else
            glBlendFunc(_renderContext.ONE, _renderContext.ZERO);
        //cc.checkGLErrorDebug();
    };

    _p.setGLDefaultValues = function () {
        var _t = this;
        _t.setAlphaBlending(true);
        _t.setProjection(_t._projection);

        // set other opengl default values
        _renderContext.clearColor(0.0, 0.0, 0.0, 0.0);
    };
});
})
