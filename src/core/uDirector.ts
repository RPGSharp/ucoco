import { renderer } from '../components/uBoot.js'
import { view } from '../components/uBoot.js'
export let g_NumberOfDraws: number
export let Director: ClassConstructor
export let DisplayLinkDirector: ClassConstructor
export let defaultFPS: number
import { Class } from './platform/uClass.js'
import { eventManager } from './event-manager/uEventManager.js'
import { game } from '../components/uBoot.js'
import { size } from './cocoa/uGeometry.js'
import { Scheduler } from './uScheduler.js'
import { ActionManager } from './uActionManager.js'
import { EventCustom } from './event-manager/uEvent.js'
import { _renderContext } from '../components/uBoot.js'
import { assert } from '../RuntimeState.js'
import { _LogInfos } from '../components/uDebugger.js'
import { animationCache } from './sprites/uAnimationCache.js'
import { spriteFrameCache } from './sprites/uSpriteFrameCache.js'
import { textureCache } from './textures/uTextureCache.js'
import { Node } from './base-nodes/uNode.js'
import { checkGLErrorDebug } from './platform/uMacro.js'
import { log } from '../components/uDebugger.js'
import { TransitionScene } from '../transitions/uTransition.js'
import { profiler } from './utils/uProfiler.js'
import type { ClassConstructor } from './platform/uClass.js'
g_NumberOfDraws = 0;

//----------------------------------------------------------------------------------------------------------------------

/**
 * <p>
 *    ATTENTION: USE director INSTEAD OF Director.<br/>
 *    director is a singleton object which manage your game's logic flow.<br/>
 *    Since the director is a singleton, you don't need to call any constructor or create functions,<br/>
 *    the standard way to use it is by calling:<br/>
 *      - director.methodName(); <br/>
 *
 *    It creates and handle the main Window and manages how and when to execute the Scenes.<br/>
 *    <br/>
 *    The director is also responsible for:<br/>
 *      - initializing the OpenGL context<br/>
 *      - setting the OpenGL pixel format (default on is RGB565)<br/>
 *      - setting the OpenGL pixel format (default on is RGB565)<br/>
 *      - setting the OpenGL buffer depth (default one is 0-bit)<br/>
 *      - setting the color for clear screen (default one is BLACK)<br/>
 *      - setting the projection (default one is 3D)<br/>
 *      - setting the orientation (default one is Portrait)<br/>
 *      <br/>
 *    <br/>
 *    The director also sets the default OpenGL context:<br/>
 *      - GL_TEXTURE_2D is enabled<br/>
 *      - GL_VERTEX_ARRAY is enabled<br/>
 *      - GL_COLOR_ARRAY is enabled<br/>
 *      - GL_TEXTURE_COORD_ARRAY is enabled<br/>
 * </p>
 * <p>
 *   director also synchronizes timers with the refresh rate of the display.<br/>
 *   Features and Limitations:<br/>
 *      - Scheduled timers & drawing are synchronizes with the refresh rate of the display<br/>
 *      - Only supports animation intervals of 1/60 1/30 & 1/15<br/>
 * </p>
 * @class * @name Director
 */
Director = Class.extend(/** @lends Director# */{
    //Variables
    _landscape: false,
    _nextDeltaTimeZero: false,
    _paused: false,
    _purgeDirectorInNextLoop: false,
    _sendCleanupToScene: false,
    _animationInterval: 0.0,
    _oldAnimationInterval: 0.0,
    _projection: 0,
    _contentScaleFactor: 1.0,

    _deltaTime: 0.0,

    _winSizeInPoints: null,

    _lastUpdate: null,
    _nextScene: null,
    _notificationNode: null,
    _openGLView: null,
    _scenesStack: null,
    _projectionDelegate: null,
    _runningScene: null,

    _totalFrames: 0,
    _secondsPerFrame: 0,

    _dirtyRegion: null,

    _scheduler: null,
    _actionManager: null,
    _eventProjectionChanged: null,
    _eventAfterUpdate: null,
    _eventAfterVisit: null,
    _eventAfterDraw: null,

    ctor: function () {
        var self = this;
        self._lastUpdate = Date.now();
        eventManager.addCustomListener(game.EVENT_SHOW, function () {
            self._lastUpdate = Date.now();
        });
    },

    init: function () {
        // scenes
        this._oldAnimationInterval = this._animationInterval = 1.0 / defaultFPS;
        this._scenesStack = [];
        // Set default projection (3D)
        this._projection = Director.PROJECTION_DEFAULT;
        // projection delegate if "Custom" projection is used
        this._projectionDelegate = null;

        // FPS
        this._totalFrames = 0;
        this._lastUpdate = Date.now();

        //Paused?
        this._paused = false;

        //purge?
        this._purgeDirectorInNextLoop = false;

        this._winSizeInPoints = size(0, 0);

        this._openGLView = null;
        this._contentScaleFactor = 1.0;

        //scheduler
        this._scheduler = new Scheduler();
        //action manager
        if (ActionManager) {
            this._actionManager = new ActionManager();
            this._scheduler.scheduleUpdate(this._actionManager, Scheduler.PRIORITY_SYSTEM, false);
        } else {
            this._actionManager = null;
        }

        this._eventAfterUpdate = new EventCustom(Director.EVENT_AFTER_UPDATE);
        this._eventAfterUpdate.setUserData(this);
        this._eventAfterVisit = new EventCustom(Director.EVENT_AFTER_VISIT);
        this._eventAfterVisit.setUserData(this);
        this._eventAfterDraw = new EventCustom(Director.EVENT_AFTER_DRAW);
        this._eventAfterDraw.setUserData(this);
        this._eventProjectionChanged = new EventCustom(Director.EVENT_PROJECTION_CHANGED);
        this._eventProjectionChanged.setUserData(this);

        return true;
    },

    /**
     * calculates delta time since last time it was called
     */
    calculateDeltaTime: function () {
        var now = Date.now();

        // new delta time.
        if (this._nextDeltaTimeZero) {
            this._deltaTime = 0;
            this._nextDeltaTimeZero = false;
        } else {
            this._deltaTime = (now - this._lastUpdate) / 1000;
        }

        if ((game.config[game.CONFIG_KEY.debugMode] > 0) && (this._deltaTime > 0.2))
            this._deltaTime = 1 / 60.0;

        this._lastUpdate = now;
    },

    /**
     * Converts a view coordinate to an WebGL coordinate<br/>
     * Useful to convert (multi) touches coordinates to the current layout (portrait or landscape)<br/>
     * Implementation can be found in CCDirectorWebGL
     * @function
     * @param uiPoint - * @returns {Point}
     */
    convertToGL: function (uiPoint: { x: number, y: number }) {
        var docElem = document.documentElement;
        var bounds = docElem.getBoundingClientRect();
        var box = {
            left: bounds.left + window.pageXOffset - docElem.clientLeft,
            top: bounds.top + window.pageYOffset - docElem.clientTop,
            height: bounds.height,
        };
        var x = view._devicePixelRatio * (uiPoint.x - box.left);
        var y = view._devicePixelRatio * (box.top + box.height - uiPoint.y);
        return view._isRotated ? {x: view._viewPortRect.width - y, y: x} : {x: x, y: y};
    },

    /**
     * Converts an WebGL coordinate to a view coordinate<br/>
     * Useful to convert node points to window points for calls such as glScissor<br/>
     * Implementation can be found in CCDirectorWebGL
     * @function
     * @param glPoint - * @returns {Point}
     */
    convertToUI: function (glPoint: { x: number, y: number }) {
        var docElem = document.documentElement;
        var bounds = docElem.getBoundingClientRect();
        var box = {
            left: bounds.left + window.pageXOffset - docElem.clientLeft,
            top: bounds.top + window.pageYOffset - docElem.clientTop,
            height: bounds.height,
        };
        var uiPoint = {x: 0, y: 0};
        if (view._isRotated) {
            uiPoint.x = box.left + glPoint.y / view._devicePixelRatio;
            uiPoint.y = box.top + box.height - (view._viewPortRect.width - glPoint.x) / view._devicePixelRatio;
        }
        else {
            uiPoint.x = box.left + glPoint.x / view._devicePixelRatio;
            uiPoint.y = box.top + box.height - glPoint.y / view._devicePixelRatio;
        }
        return uiPoint;
    },

    /**
     *  Draw the scene. This method is called every frame. Don't call it manually.
     */
    drawScene: function () {
// calculate "global" dt
        this.calculateDeltaTime();

        //tick before glClear: issue #533
        if (!this._paused) {
            this._scheduler.update(this._deltaTime);
            eventManager.dispatchEvent(this._eventAfterUpdate);
        }

        /* to avoid flickr, nextScene MUST be here: after tick and before draw.
         XXX: Which bug is this one. It seems that it can't be reproduced with v0.9 */
        if (this._nextScene) {
            this.setNextScene();
        }

        // draw the scene
        if (this._runningScene) {
            if (renderer.childrenOrderDirty) {
                renderer.clearRenderCommands();
                renderer.assignedZ = 0;
                this._runningScene._renderCmd._curLevel = 0;                          //level start from 0;
                this._runningScene.visit();
                renderer.resetFlag();
            } 
            else if (renderer.transformDirty()) {
                renderer.transform();
            }
        }

        renderer.clear();

        // draw the notifications node
        if (this._notificationNode)
            this._notificationNode.visit();

        eventManager.dispatchEvent(this._eventAfterVisit);
        g_NumberOfDraws = 0;

        renderer.rendering(_renderContext);
        this._totalFrames++;

        eventManager.dispatchEvent(this._eventAfterDraw);
        eventManager.frameUpdateListeners();

        this._calculateMPF();
    },

    /**
     * End the life of director in the next frame
     */
    end: function () {
        this._purgeDirectorInNextLoop = true;
    },

    /**
     * Returns the size in pixels of the surface. It could be different than the screen size.<br/>
     * High-res devices might have a higher surface size than the screen size.
     * @returns {Number}
     */
    getContentScaleFactor: function () {
        return this._contentScaleFactor;
    },

    /**
     * This object will be visited after the main scene is visited.<br/>
     * This object MUST implement the "visit" selector.<br/>
     * Useful to hook a notification object
     * @returns {Node}
     */
    getNotificationNode: function () {
        return this._notificationNode;
    },

    /**
     * Returns the size of the WebGL view in points.<br/>
     * It takes into account any possible rotation (device orientation) of the window
     * @returns {Size}
     */
    getWinSize: function () {
        // `_winSizeInPoints` is null until the director / view is initialized.
        // Guard against that early state so `new Scene()` before `game.run()`
        // cannot throw (size(null) dereferences null) — relevant to single-chunk
        // IIFE builds where module evaluation order differs from the ESM path.
        return this._winSizeInPoints ? size(this._winSizeInPoints) : size(0, 0);
    },

    /**
     * Returns the size of the OpenGL view in pixels.<br/>
     * It takes into account any possible rotation (device orientation) of the window.<br/>
     * On Mac winSize and winSizeInPixels return the same value.
     * @returns {Size}
     */
    getWinSizeInPixels: function () {
        return size(this._winSizeInPoints.width * this._contentScaleFactor, this._winSizeInPoints.height * this._contentScaleFactor);
    },

    /**
     * getVisibleSize/getVisibleOrigin move to CCDirectorWebGL/CCDirectorCanvas
     * getZEye move to CCDirectorWebGL
     */

    /**
     * Returns the visible size of the running scene
     * @function
     * @returns {Size}
     */
    getVisibleSize: null,

    /**
     * Returns the visible origin of the running scene
     * @function
     * @returns {Point}
     */
    getVisibleOrigin: null,

    /**
     * Returns the z eye, only available in WebGL mode
     * @function
     * @returns {Number}
     */
    getZEye: null,

    /**
     * Pause the director's ticker
     */
    pause: function () {
        if (this._paused)
            return;

        this._oldAnimationInterval = this._animationInterval;
        // when paused, don't consume CPU
        this.setAnimationInterval(1 / 4.0);
        this._paused = true;
    },

    /**
     * Pops out a scene from the queue.<br/>
     * This scene will replace the running one.<br/>
     * The running scene will be deleted. If there are no more scenes in the stack the execution is terminated.<br/>
     * ONLY call it if there is a running scene.
     */
    popScene: function () {

        assert(this._runningScene, _LogInfos.Director_popScene);

        this._scenesStack.pop();
        var c = this._scenesStack.length;

        if (c === 0)
            this.end();
        else {
            this._sendCleanupToScene = true;
            this._nextScene = this._scenesStack[c - 1];
        }
    },

    /**
     * Removes cached all cocos2d cached data. It will purge the textureCache, spriteFrameCache, animationCache
     */
    purgeCachedData: function () {
        animationCache._clear();
        spriteFrameCache._clear();
        textureCache._clear();
    },

    /**
     * Purge the director itself, including unschedule all schedule, remove all event listeners, clean up and exit the running scene, stops all animations, clear cached data.
     */
    purgeDirector: function () {
        //cleanup scheduler
        this.getScheduler().unscheduleAll();

        // Disable event dispatching
        if (eventManager)
            eventManager.setEnabled(false);

        // don't release the event handlers
        // They are needed in case the director is run again

        if (this._runningScene) {
            this._runningScene._performRecursive(Node._stateCallbackType.onExitTransitionDidStart);
            this._runningScene._performRecursive(Node._stateCallbackType.onExit);
            this._runningScene._performRecursive(Node._stateCallbackType.cleanup);
        }

        this._runningScene = null;
        this._nextScene = null;

        // remove all objects, but don't release it.
        // runScene might be executed after 'end'.
        this._scenesStack.length = 0;

        this.stopAnimation();

        // Clear all caches
        this.purgeCachedData();

        checkGLErrorDebug();
    },

    /**
     * Suspends the execution of the running scene, pushing it on the stack of suspended scenes.<br/>
     * The new scene will be executed.<br/>
     * Try to avoid big stacks of pushed scenes to reduce memory allocation.<br/>
     * ONLY call it if there is a running scene.
     * @param scene - */
    pushScene: function (scene: any) {

        assert(scene, _LogInfos.Director_pushScene);

        this._sendCleanupToScene = false;

        this._scenesStack.push(scene);
        this._nextScene = scene;
    },

    /**
     * Run a scene. Replaces the running scene with a new one or enter the first scene.
     * @param scene - */
    runScene: function (scene: any) {

        assert(scene, _LogInfos.Director_pushScene);

        if (!this._runningScene) {
            //start scene
            this.pushScene(scene);
            this.startAnimation();
        } else {
            //replace scene
            var i = this._scenesStack.length;
            if (i === 0) {
                this._sendCleanupToScene = true;
                this._scenesStack[i] = scene;
                this._nextScene = scene;
            } else {
                this._sendCleanupToScene = true;
                this._scenesStack[i - 1] = scene;
                this._nextScene = scene;
            }
        }
    },

    /**
     * Resume director after pause, if the current scene is not paused, nothing will happen.
     */
    resume: function () {
        if (!this._paused) {
            return;
        }

        this.setAnimationInterval(this._oldAnimationInterval);
        this._lastUpdate = Date.now();
        if (!this._lastUpdate) {
            log(_LogInfos.Director_resume);
        }

        this._paused = false;
        this._deltaTime = 0;
    },

    /**
     * The size in pixels of the surface. It could be different than the screen size.<br/>
     * High-res devices might have a higher surface size than the screen size.
     * @param scaleFactor - */
    setContentScaleFactor: function (scaleFactor: number) {
        if (scaleFactor !== this._contentScaleFactor) {
            this._contentScaleFactor = scaleFactor;
        }
    },

    /**
     * Enables or disables WebGL depth test.<br/>
     * Implementation can be found in CCDirectorCanvas.js/CCDirectorWebGL.js
     * @function
     * @param on - */
    setDepthTest: null,

    /**
     * set color for clear screen.<br/>
     * Implementation can be found in CCDirectorCanvas.js/CCDirectorWebGL.js
     * @function
     * @param clearColor - */
    setClearColor: null,
    /**
     * Sets the default values based on the CCConfiguration info
     */
    setDefaultValues: function () {

    },

    /**
     * Sets whether next delta time equals to zero
     * @param nextDeltaTimeZero - */
    setNextDeltaTimeZero: function (nextDeltaTimeZero: boolean) {
        this._nextDeltaTimeZero = nextDeltaTimeZero;
    },

    /**
     * Starts the registered next scene
     */
    setNextScene: function () {
        var runningIsTransition = false, newIsTransition = false;
        if (TransitionScene) {
            runningIsTransition = this._runningScene ? this._runningScene instanceof TransitionScene : false;
            newIsTransition = this._nextScene ? this._nextScene instanceof TransitionScene : false;
        }

        // If it is not a transition, call onExit/cleanup
        if (!newIsTransition) {
            var locRunningScene = this._runningScene;
            if (locRunningScene) {
                locRunningScene._performRecursive(Node._stateCallbackType.onExitTransitionDidStart);
                locRunningScene._performRecursive(Node._stateCallbackType.onExit);
            }

            // issue #709. the root node (scene) should receive the cleanup message too
            // otherwise it might be leaked.
            if (this._sendCleanupToScene && locRunningScene)
                locRunningScene._performRecursive(Node._stateCallbackType.cleanup);
        }

        this._runningScene = this._nextScene;
        renderer.childrenOrderDirty = true;

        this._nextScene = null;
        if ((!runningIsTransition) && (this._runningScene !== null)) {
            this._runningScene._performRecursive(Node._stateCallbackType.onEnter);
            this._runningScene._performRecursive(Node._stateCallbackType.onEnterTransitionDidFinish);
        }
    },

    /**
     * Sets Notification Node
     * @param node - */
    setNotificationNode: function (node: any) {
        renderer.childrenOrderDirty = true;
        if (this._notificationNode) {
            this._notificationNode._performRecursive(Node._stateCallbackType.onExitTransitionDidStart);
            this._notificationNode._performRecursive(Node._stateCallbackType.onExit);
            this._notificationNode._performRecursive(Node._stateCallbackType.cleanup);
        }
        this._notificationNode = node;
        if (!node)
            return;
        this._notificationNode._performRecursive(Node._stateCallbackType.onEnter);
        this._notificationNode._performRecursive(Node._stateCallbackType.onEnterTransitionDidFinish);
    },

    /**
     * Returns the director delegate.
     * @returns {DirectorDelegate}
     */
    getDelegate: function () {
        return this._projectionDelegate;
    },

    /**
     * Sets the director delegate. It shall implement the CCDirectorDelegate protocol
     * @returns {DirectorDelegate}
     */
    setDelegate: function (delegate: any) {
        this._projectionDelegate = delegate;
    },

    /**
     * Sets the view, where everything is rendered, do not call this function.<br/>
     * Implementation can be found in CCDirectorCanvas.js/CCDirectorWebGL.js.
     * @function
     * @param openGLView - */
    setOpenGLView: null,

    /**
     * Sets an OpenGL projection.<br/>
     * Implementation can be found in CCDirectorCanvas.js/CCDirectorWebGL.js.
     * @function
     * @param projection - */
    setProjection: null,

    /**
     * Update the view port.<br/>
     * Implementation can be found in CCDirectorCanvas.js/CCDirectorWebGL.js.
     * @function
     */
    setViewport: null,

    /**
     * Get the CCEGLView, where everything is rendered.<br/>
     * Implementation can be found in CCDirectorCanvas.js/CCDirectorWebGL.js.
     * @function
     * @returns {view}
     */
    getOpenGLView: null,

    /**
     * Sets an OpenGL projection.<br/>
     * Implementation can be found in CCDirectorCanvas.js/CCDirectorWebGL.js.
     * @function
     * @returns {Number}
     */
    getProjection: null,

    /**
     * Enables/disables OpenGL alpha blending.<br/>
     * Implementation can be found in CCDirectorCanvas.js/CCDirectorWebGL.js.
     * @function
     * @param on - */
    setAlphaBlending: null,

    /**
     * Returns whether or not the replaced scene will receive the cleanup message.<br>
     * If the new scene is pushed, then the old scene won't receive the "cleanup" message.<br/>
     * If the new scene replaces the old one, the it will receive the "cleanup" message.
     * @returns {Boolean}
     */
    isSendCleanupToScene: function () {
        return this._sendCleanupToScene;
    },

    /**
     * Returns current running Scene. Director can only run one Scene at the time
     * @returns {Scene}
     */
    getRunningScene: function () {
        return this._runningScene;
    },

    /**
     * Returns the FPS value
     * @returns {Number}
     */
    getAnimationInterval: function () {
        return this._animationInterval;
    },

    /**
     * Returns whether or not to display the FPS informations
     * @returns {Boolean}
     */
    isDisplayStats: function () {
        return profiler ? profiler.isShowingStats() : false;
    },

    /**
     * Sets whether display the FPS on the bottom-left corner
     * @param displayStats - */
    setDisplayStats: function (displayStats: boolean) {
        if (profiler) {
            displayStats ? profiler.showStats() : profiler.hideStats();
        }
    },

    /**
     * Returns seconds per frame
     * @returns {Number}
     */
    getSecondsPerFrame: function () {
        return this._secondsPerFrame;
    },

    /**
     * Returns whether next delta time equals to zero
     * @returns {Boolean}
     */
    isNextDeltaTimeZero: function () {
        return this._nextDeltaTimeZero;
    },

    /**
     * Returns whether or not the Director is paused
     * @returns {Boolean}
     */
    isPaused: function () {
        return this._paused;
    },

    /**
     * Returns how many frames were called since the director started
     * @returns {Number}
     */
    getTotalFrames: function () {
        return this._totalFrames;
    },

    /**
     * Pops out all scenes from the queue until the root scene in the queue. <br/>
     * This scene will replace the running one.  <br/>
     * Internally it will call "popToSceneStackLevel(1)"
     */
    popToRootScene: function () {
        this.popToSceneStackLevel(1);
    },

    /**
     * Pops out all scenes from the queue until it reaches "level".                             <br/>
     * If level is 0, it will end the director.                                                 <br/>
     * If level is 1, it will pop all scenes until it reaches to root scene.                    <br/>
     * If level is <= than the current stack level, it won't do anything.
     * @param level - */
    popToSceneStackLevel: function (level: number) {
        assert(this._runningScene, _LogInfos.Director_popToSceneStackLevel_2);

        var locScenesStack = this._scenesStack;
        var c = locScenesStack.length;

        if (level === 0) {
            this.end();
            return;
        }
        // stack overflow
        if (level >= c)
            return;

        // pop stack until reaching desired level
        while (c > level) {
            var current = locScenesStack.pop();
            if (current.running) {
                current._performRecursive(Node._stateCallbackType.onExitTransitionDidStart);
                current._performRecursive(Node._stateCallbackType.onExit);
            }
            current._performRecursive(Node._stateCallbackType.cleanup);
            c--;
        }
        this._nextScene = locScenesStack[locScenesStack.length - 1];
        this._sendCleanupToScene = true;
    },

    /**
     * Returns the Scheduler associated with this director
     * @returns {Scheduler}
     */
    getScheduler: function () {
        return this._scheduler;
    },

    /**
     * Sets the Scheduler associated with this director
     * @param scheduler - */
    setScheduler: function (scheduler: any) {
        if (this._scheduler !== scheduler) {
            this._scheduler = scheduler;
        }
    },

    /**
     * Returns the ActionManager associated with this director
     * @returns {ActionManager}
     */
    getActionManager: function () {
        return this._actionManager;
    },
    /**
     * Sets the ActionManager associated with this director
     * @param actionManager - */
    setActionManager: function (actionManager: any) {
        if (this._actionManager !== actionManager) {
            this._actionManager = actionManager;
        }
    },

    /**
     * Returns the delta time since last frame
     * @returns {Number}
     */
    getDeltaTime: function () {
        return this._deltaTime;
    },

    _calculateMPF: function () {
        var now = Date.now();
        this._secondsPerFrame = (now - this._lastUpdate) / 1000;
    }
});

/**
 * The event projection changed of Director
 * @constant
 * @type {string}
 * @example
 *   eventManager.addCustomListener(Director.EVENT_PROJECTION_CHANGED, function(event) {
 *           log("Projection changed.");
 *       });
 */
Director.EVENT_PROJECTION_CHANGED = "director_projection_changed";

/**
 * The event after update of Director
 * @constant
 * @type {string}
 * @example
 *   eventManager.addCustomListener(Director.EVENT_AFTER_UPDATE, function(event) {
 *           log("after update event.");
 *       });
 */
Director.EVENT_AFTER_UPDATE = "director_after_update";

/**
 * The event after visit of Director
 * @constant
 * @type {string}
 * @example
 *   eventManager.addCustomListener(Director.EVENT_AFTER_VISIT, function(event) {
 *           log("after visit event.");
 *       });
 */
Director.EVENT_AFTER_VISIT = "director_after_visit";

/**
 * The event after draw of Director
 * @constant
 * @type {string}
 * @example
 *   eventManager.addCustomListener(Director.EVENT_AFTER_DRAW, function(event) {
 *           log("after draw event.");
 *       });
 */
Director.EVENT_AFTER_DRAW = "director_after_draw";

/***************************************************
 * implementation of DisplayLinkDirector
 **************************************************/
DisplayLinkDirector = Director.extend(/** @lends Director# */{
    invalid: false,

    /**
     * Starts Animation
     */
    startAnimation: function () {
        this._nextDeltaTimeZero = true;
        this.invalid = false;
    },

    /**
     * Run main loop of director
     */
    mainLoop: function () {
        if (this._purgeDirectorInNextLoop) {
            this._purgeDirectorInNextLoop = false;
            this.purgeDirector();
        }
        else if (!this.invalid) {
            this.drawScene();
        }
    },

    /**
     * Stops animation
     */
    stopAnimation: function () {
        this.invalid = true;
    },

    /**
     * Sets animation interval
     * @param value - the animation interval desired
     */
    setAnimationInterval: function (value: number) {
        this._animationInterval = value;
        if (!this.invalid) {
            this.stopAnimation();
            this.startAnimation();
        }
    }
});

Director.sharedDirector = null;
Director.firstUseDirector = true;

Director._getInstance = function () {
    if (Director.firstUseDirector) {
        Director.firstUseDirector = false;
        Director.sharedDirector = new DisplayLinkDirector();
        Director.sharedDirector.init();
    }
    return Director.sharedDirector;
};

/**
 * Default fps is 60
 * @type {Number}
 */
defaultFPS = 60;

//Possible OpenGL projections used by director
/**
 * Constant for 2D projection (orthogonal projection)
 * @constant
 * @type {Number}
 */
Director.PROJECTION_2D = 0;

/**
 * Constant for 3D projection with a fovy=60, znear=0.5f and zfar=1500.
 * @constant
 * @type {Number}
 */
Director.PROJECTION_3D = 1;

/**
 * Constant for custom projection, if Director's projection set to it, it calls "updateProjection" on the projection delegate.
 * @constant
 * @type {Number}
 */
Director.PROJECTION_CUSTOM = 3;

/**
 * Constant for default projection of Director, default projection is 2D projection
 * @constant
 * @type {Number}
 */
Director.PROJECTION_DEFAULT = Director.PROJECTION_3D;

export function incGNumberOfDraws(step?: number): number {
  const old = g_NumberOfDraws
  g_NumberOfDraws += step === undefined ? 1 : step
  return old
}
