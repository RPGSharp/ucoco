import { color as _uColor } from '../core/platform/uTypes.js'
import { director } from '../components/uBoot.js'
export let SCENE_FADE: any
export let TRANSITION_ORIENTATION_LEFT_OVER: any
export let TRANSITION_ORIENTATION_RIGHT_OVER: any
export let TRANSITION_ORIENTATION_UP_OVER: any
export let TRANSITION_ORIENTATION_DOWN_OVER: any
export let TransitionScene: any
export let TransitionSceneOriented: any
export let TransitionRotoZoom: any
export let TransitionJumpZoom: any
export let TransitionMoveInL: any
export let TransitionMoveInR: any
export let TransitionMoveInT: any
export let TransitionMoveInB: any
export let ADJUST_FACTOR: any
export let TransitionSlideInL: any
export let TransitionSlideInR: any
export let TransitionSlideInB: any
export let TransitionSlideInT: any
export let TransitionShrinkGrow: any
export let TransitionFade: any
export let TransitionCrossFade: any
export let TransitionTurnOffTiles: any
export let TransitionSplitCols: any
export let TransitionSplitRows: any
export let TransitionFadeTR: any
export let TransitionFadeBL: any
export let TransitionFadeUp: any
export let TransitionFadeDown: any
import { Scene } from '../core/scenes/uScene.js'
import { eventManager } from '../core/event-manager/uEventManager.js'
import { Node } from '../core/base-nodes/uNode.js'
import { sequence } from '../actions/uActionInterval.js'
import { spawn } from '../actions/uActionInterval.js'
import { scaleBy } from '../actions/uActionInterval.js'
import { rotateBy } from '../actions/uActionInterval.js'
import { delayTime } from '../actions/uActionInterval.js'
import { callFunc } from '../actions/uActionInstant.js'
import { jumpBy } from '../actions/uActionInterval.js'
import { p } from '../core/cocoa/uGeometry.js'
import { scaleTo } from '../actions/uActionInterval.js'
import { moveTo } from '../actions/uActionInterval.js'
import { EaseOut } from '../actions/uActionEase.js'
import { moveBy } from '../actions/uActionInterval.js'
import { EaseInOut } from '../actions/uActionEase.js'
import { LayerColor } from '../core/layers/uLayer.js'
import { fadeIn } from '../actions/uActionInterval.js'
import { fadeOut } from '../actions/uActionInterval.js'
import { RenderTexture } from '../render-texture/uRenderTexture.js'
import { ONE } from '../core/platform/uMacro.js'
import { SRC_ALPHA } from '../core/platform/uMacro.js'
import { ONE_MINUS_SRC_ALPHA } from '../core/platform/uMacro.js'
import { fadeTo } from '../actions/uActionInterval.js'
import { NodeGrid } from '../node-grid/uNodeGrid.js'
import { turnOffTiles } from '../actions3d/uActionTiledGrid.js'
import { size } from '../core/cocoa/uGeometry.js'
import { stopGrid } from '../actions3d/uActionGrid.js'
import { splitCols } from '../actions3d/uActionTiledGrid.js'
import { splitRows } from '../actions3d/uActionTiledGrid.js'
import { fadeOutTRTiles } from '../actions3d/uActionTiledGrid.js'
import { fadeOutBLTiles } from '../actions3d/uActionTiledGrid.js'
import { FadeOutUpTiles } from '../actions3d/uActionTiledGrid.js'
import { fadeOutDownTiles } from '../actions3d/uActionTiledGrid.js'
/**
 * A tag constant for identifying fade scenes
 * @constant
 * @type Number
 */
SCENE_FADE = 4208917214;

/**
 * horizontal orientation Type where the Left is nearer
 * @constant
 * @type Number
 */
TRANSITION_ORIENTATION_LEFT_OVER = 0;
/**
 * horizontal orientation type where the Right is nearer
 * @constant
 * @type Number
 */
TRANSITION_ORIENTATION_RIGHT_OVER = 1;
/**
 * vertical orientation type where the Up is nearer
 * @constant
 * @type Number
 */
TRANSITION_ORIENTATION_UP_OVER = 0;
/**
 * vertical orientation type where the Bottom is nearer
 * @constant
 * @type Number
 */
TRANSITION_ORIENTATION_DOWN_OVER = 1;

/**
 * @class * @extends Scene
 * @param t - time in seconds
 * @param scene - the scene to transit with
 * @example
 * var trans = new TransitionScene(time,scene);
 */
TransitionScene = Scene.extend(/** @lends TransitionScene# */{
    _inScene: null,
    _outScene: null,
    _duration: null,
    _isInSceneOnTop: false,
    _isSendCleanupToScene: false,
    _className: "TransitionScene",

    /**
     * creates a base transition with duration and incoming scene
     * Constructor of TransitionScene
     * @param t - time in seconds
     * @param scene - the scene to transit with
     */
    ctor: function (t: any, scene: any) {
        Scene.prototype.ctor.call(this);
        if (t !== undefined && scene !== undefined)
            this.initWithDuration(t, scene);
    },

    //private
    _setNewScene: function (dt: any) {
        this.unschedule(this._setNewScene);
        // Before replacing, save the "send cleanup to scene"
this._isSendCleanupToScene = director.isSendCleanupToScene();
        director.runScene(this._inScene);

        // enable events while transitions
        eventManager.setEnabled(true);

        // issue #267
        this._outScene.visible = true;
    },

    //protected
    _sceneOrder: function () {
        this._isInSceneOnTop = true;
    },

    /**
     * stuff gets drawn here
     */
    visit: function () {
        if (this._isInSceneOnTop) {
            this._outScene.visit();
            this._inScene.visit();
        } else {
            this._inScene.visit();
            this._outScene.visit();
        }
        Node.prototype.visit.call(this);
    },

    /**
     *  <p>
     *     Event callback that is invoked every time when TransitionScene enters the 'stage'.                                   <br/>
     *     If the TransitionScene enters the 'stage' with a transition, this event is called when the transition starts.        <br/>
     *     During onEnter you can't access a "sister/brother" node.                                                    <br/>
     *     If you override onEnter, you must call its parent's onEnter function with this._super().
     * </p>
     */
    onEnter: function () {
        Node.prototype.onEnter.call(this);

        // disable events while transitions
        eventManager.setEnabled(false);

        // outScene should not receive the onEnter callback
        // only the onExitTransitionDidStart
        this._outScene._performRecursive(Node._stateCallbackType.onExitTransitionDidStart);

        this._inScene._performRecursive(Node._stateCallbackType.onEnter);
    },

    /**
     *  <p>
     * callback that is called every time the TransitionScene leaves the 'stage'.                                         <br/>
     * If the TransitionScene leaves the 'stage' with a transition, this callback is called when the transition finishes. <br/>
     * During onExit you can't access a sibling node.                                                             <br/>
     * If you override onExit, you shall call its parent's onExit with this._super().
     * </p>
     */
    onExit: function () {
        Node.prototype.onExit.call(this);

        // enable events while transitions
        eventManager.setEnabled(true);

        this._outScene._performRecursive(Node._stateCallbackType.onExit);

        // _inScene should not receive the onEnter callback
        // only the onEnterTransitionDidFinish
        this._inScene._performRecursive(Node._stateCallbackType.onEnterTransitionDidFinish);
    },

    /**
     * custom cleanup
     */
    cleanup: function () {
        Node.prototype.cleanup.call(this);

        if (this._isSendCleanupToScene)
            this._outScene._performRecursive(Node._stateCallbackType.cleanup);
    },

    /**
     * initializes a transition with duration and incoming scene
     * @param t - time in seconds
     * @param scene - a scene to transit to
     * @returns {Boolean} return false if error
     */
    initWithDuration: function (t: any, scene: any) {
        if (!scene)
            throw new Error("TransitionScene.initWithDuration(): Argument scene must be non-nil");

        if (this.init()) {
            this._duration = t;
            this.attr({
                x: 0,
                y: 0,
                anchorX: 0,
                anchorY: 0
            });
            // retain
            this._inScene = scene;
            this._outScene = director.getRunningScene();
            if (!this._outScene) {
                this._outScene = new Scene();
                this._outScene.init();
            }

            if (this._inScene === this._outScene)
                throw new Error("TransitionScene.initWithDuration(): Incoming scene must be different from the outgoing scene");

            this._sceneOrder();
            return true;
        } else {
            return false;
        }
    },

    /**
     * called after the transition finishes
     */
    finish: function () {
        // clean up
        this._inScene.attr({
            visible: true,
            x: 0,
            y: 0,
            scale: 1.0,
            rotation: 0.0
        });

        this._outScene.attr({
            visible: false,
            x: 0,
            y: 0,
            scale: 1.0,
            rotation: 0.0
        });

        //[self schedule:@selector(setNewScene:) interval:0];
        this.schedule(this._setNewScene, 0);
    },

    /**
     * set hide the out scene and show in scene
     */
    hideOutShowIn: function () {
        this._inScene.visible = true;
        this._outScene.visible = false;
    }
});
/**
 * creates a base transition with duration and incoming scene
 * @deprecated since v3.0, please use new TransitionScene(t,scene) instead
 * @param t - time in seconds
 * @param scene - the scene to transit with
 * @returns {TransitionScene|Null}
 */
TransitionScene.create = function (t: any, scene: any) {
    return new TransitionScene(t, scene);
};

/**
 * A Transition that supports orientation like.<br/>
 * Possible orientation: LeftOver, RightOver, UpOver, DownOver<br/>
 * useful for when you want to make a transition happen between 2 orientations
 * @class * @extends TransitionScene
 * @param t - time in seconds
 * @param scene - * @param orientation - * @example
 * var trans = new TransitionSceneOriented(time,scene,orientation);
 */
TransitionSceneOriented = TransitionScene.extend(/** @lends TransitionSceneOriented# */{
    _orientation: 0,

    /**
     * Constructor of TransitionSceneOriented
     * @param t - time in seconds
     * @param scene - * @param orientation - */
    ctor: function (t: any, scene: any, orientation: any) {
        TransitionScene.prototype.ctor.call(this);
        orientation != undefined && this.initWithDuration(t, scene, orientation);
    },
    /**
     * initialize the transition
     * @param t - time in seconds
     * @param scene - * @param orientation - * @returns {Boolean}
     */
    initWithDuration: function (t: any, scene: any, orientation: any) {
        if (TransitionScene.prototype.initWithDuration.call(this, t, scene)) {
            this._orientation = orientation;
        }
        return true;
    }
});

/**
 * creates a base transition with duration and incoming scene
 * @deprecated since v3.0 ,please use new TransitionSceneOriented(t, scene, orientation) instead.
 * @param t - time in seconds
 * @param scene - * @param orientation - * @returns {TransitionSceneOriented}
 */
TransitionSceneOriented.create = function (t: any, scene: any, orientation: any) {
    return new TransitionSceneOriented(t, scene, orientation);
};

/**
 *  Rotate and zoom out the outgoing scene, and then rotate and zoom in the incoming
 * @class * @extends TransitionScene
 * @param t - time in seconds
 * @param scene - * @example
 * var trans = new TransitionRotoZoom(t, scene);
 */
TransitionRotoZoom = TransitionScene.extend(/** @lends TransitionRotoZoom# */{

    /**
     * Constructor of TransitionRotoZoom
     * @function
     * @param t - time in seconds
     * @param scene - */
    ctor: function (t: any, scene: any) {
        TransitionScene.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },
    /**
     * Custom On Enter callback
     * @override
     */
    onEnter: function () {
        TransitionScene.prototype.onEnter.call(this);

        this._inScene.attr({
            scale: 0.001,
            anchorX: 0.5,
            anchorY: 0.5
        });
        this._outScene.attr({
            scale: 1.0,
            anchorX: 0.5,
            anchorY: 0.5
        });

        var rotoZoom = sequence(
            spawn(scaleBy(this._duration / 2, 0.001),
                rotateBy(this._duration / 2, 360 * 2)),
            delayTime(this._duration / 2));

        this._outScene.runAction(rotoZoom);
        this._inScene.runAction(
            sequence(rotoZoom.reverse(),
                callFunc(this.finish, this)));
    }
});

/**
 * Creates a Transition rotation and zoom
 * @deprecated since v3.0,please use new TransitionRotoZoom(t, scene) instead
 * @param t - time in seconds
 * @param scene - the scene to work with
 * @returns {TransitionRotoZoom}
 */
TransitionRotoZoom.create = function (t: any, scene: any) {
    return new TransitionRotoZoom(t, scene);
};

/**
 * Zoom out and jump the outgoing scene, and then jump and zoom in the incoming
 * @class * @extends TransitionScene
 * @param t - time in seconds
 * @param scene - * @example
 * var trans = new TransitionJumpZoom(t, scene);
 */
TransitionJumpZoom = TransitionScene.extend(/** @lends TransitionJumpZoom# */{
    /**
     * Constructor of TransitionJumpZoom
     * @param t - time in seconds
     * @param scene - */
    ctor: function (t: any, scene: any) {
        TransitionScene.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },
    /**
     * Custom on enter
     */
    onEnter: function () {
        TransitionScene.prototype.onEnter.call(this);
        var winSize = director.getWinSize();

        this._inScene.attr({
            scale: 0.5,
            x: winSize.width,
            y: 0,
            anchorX: 0.5,
            anchorY: 0.5
        });
        this._outScene.anchorX = 0.5;
        this._outScene.anchorY = 0.5;

        var jump = jumpBy(this._duration / 4, p(-winSize.width, 0), winSize.width / 4, 2);
        var scaleIn = scaleTo(this._duration / 4, 1.0);
        var scaleOut = scaleTo(this._duration / 4, 0.5);

        var jumpZoomOut = sequence(scaleOut, jump);
        var jumpZoomIn = sequence(jump, scaleIn);

        var delay = delayTime(this._duration / 2);
        this._outScene.runAction(jumpZoomOut);
        this._inScene.runAction(sequence(delay, jumpZoomIn, callFunc(this.finish, this)));
    }
});

/**
 * creates a scene transition that zooms then jump across the screen, the same for the incoming scene
 * @deprecated since v3.0,please use new TransitionJumpZoom(t, scene);
 * @param t - time in seconds
 * @param scene - * @returns {TransitionJumpZoom}
 */
TransitionJumpZoom.create = function (t: any, scene: any) {
    return new TransitionJumpZoom(t, scene);
};

/**
 * Move in from to the left the incoming scene.
 * @class * @extends TransitionScene
 * @param t - time in seconds
 * @param scene - * @example
 * var trans = new TransitionMoveInL(time,scene);
 */
TransitionMoveInL = TransitionScene.extend(/** @lends TransitionMoveInL# */{
    /**
     * Constructor of TransitionMoveInL
     * @param t - time in seconds
     * @param scene - */
    ctor: function (t: any, scene: any) {
        TransitionScene.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },
    /**
     * Custom on enter
     */
    onEnter: function () {
        TransitionScene.prototype.onEnter.call(this);
        this.initScenes();

        var action = this.action();
        this._inScene.runAction(
            sequence(this.easeActionWithAction(action), callFunc(this.finish, this))
        );
    },

    /**
     * initializes the scenes
     */
    initScenes: function () {
        this._inScene.setPosition(-director.getWinSize().width, 0);
    },

    /**
     * returns the action that will be performed
     */
    action: function () {
        return moveTo(this._duration, p(0, 0));
    },

    /**
     * creates an ease action from action
     * @param action - * @returns {EaseOut}
     */
    easeActionWithAction: function (action: any) {
        return new EaseOut(action, 2.0);
    }
});

/**
 * creates an action that  Move in from to the left the incoming scene.
 * @deprecated since v3.0,please use new TransitionMoveInL(t, scene) instead
 * @param t - time in seconds
 * @param scene - * @returns {TransitionMoveInL}
 */
TransitionMoveInL.create = function (t: any, scene: any) {
    return new TransitionMoveInL(t, scene);
};

/**
 * Move in from to the right the incoming scene.
 * @class * @extends TransitionMoveInL
 * @param t - time in seconds
 * @param scene - * @example
 * var trans = new TransitionMoveInR(time,scene);
 */
TransitionMoveInR = TransitionMoveInL.extend(/** @lends TransitionMoveInR# */{
    /**
     * Constructor of TransitionMoveInR
     * @param t - time in seconds
     * @param scene - */
    ctor: function (t: any, scene: any) {
        TransitionMoveInL.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },
    /**
     * Init function
     */
    initScenes: function () {
        this._inScene.setPosition(director.getWinSize().width, 0);
    }
});

/**
 * create a scene transition that Move in from to the right the incoming scene.
 * @deprecated since v3.0,please use new TransitionMoveInR(t, scene) instead
 * @param t - time in seconds
 * @param scene - * @returns {TransitionMoveInR}
 */
TransitionMoveInR.create = function (t: any, scene: any) {
    return new TransitionMoveInR(t, scene);
};

/**
 * Move in from to the top the incoming scene.
 * @class * @extends TransitionMoveInL
 * @param t - time in seconds
 * @param scene - * @example
 * var trans = new TransitionMoveInT(time,scene);
 */
TransitionMoveInT = TransitionMoveInL.extend(/** @lends TransitionMoveInT# */{
    /**
     * Constructor of TransitionMoveInT
     * @param t - time in seconds
     * @param scene - */
    ctor: function (t: any, scene: any) {
        TransitionMoveInL.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },
    /**
     * init function
     */
    initScenes: function () {
        this._inScene.setPosition(0, director.getWinSize().height);
    }
});

/**
 * Move in from to the top the incoming scene.
 * @deprecated since v3.0,please use new TransitionMoveInT(t, scene) instead
 * @param t - time in seconds
 * @param scene - * @returns {TransitionMoveInT}
 */
TransitionMoveInT.create = function (t: any, scene: any) {
    return new TransitionMoveInT(t, scene);
};

/**
 *  Move in from to the bottom the incoming scene.
 * @class * @extends TransitionMoveInL
 * @param t - time in seconds
 * @param scene - * @example
 * var trans = new TransitionMoveInB(time,scene);
 */
TransitionMoveInB = TransitionMoveInL.extend(/** @lends TransitionMoveInB# */{
    /**
     * Constructor of TransitionMoveInB
     * @param t - time in seconds
     * @param scene - */
    ctor: function (t: any, scene: any) {
        TransitionMoveInL.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },

    /**
     * init function
     */
    initScenes: function () {
        this._inScene.setPosition(0, -director.getWinSize().height);
    }
});

/**
 * create a scene transition that Move in from to the bottom the incoming scene.
 * @deprecated since v3.0,please use new TransitionMoveInB(t, scene) instead
 * @param t - time in seconds
 * @param scene - * @returns {TransitionMoveInB}
 */
TransitionMoveInB.create = function (t: any, scene: any) {
    return new TransitionMoveInB(t, scene);
};

/**
 * The adjust factor is needed to prevent issue #442<br/>
 * One solution is to use DONT_RENDER_IN_SUBPIXELS images, but NO<br/>
 * The other issue is that in some transitions (and I don't know why)<br/>
 * the order should be reversed (In in top of Out or vice-versa).
 * @constant
 * @type Number
 */
ADJUST_FACTOR = 0.5;

/**
 * a transition that a new scene is slided from left
 * @class * @extends TransitionScene
 * @param t - time in seconds
 * @param scene - * @example
 * var trans = TransitionSlideInL(time,scene);
 */
TransitionSlideInL = TransitionScene.extend(/** @lends TransitionSlideInL# */{
    /**
     * Constructor of TransitionSlideInL
     * @param t - time in seconds
     * @param scene - */
    ctor: function (t: any, scene: any) {
        TransitionScene.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },
    _sceneOrder: function () {
        this._isInSceneOnTop = false;
    },

    /**
     * custom on enter
     */
    onEnter: function () {
        TransitionScene.prototype.onEnter.call(this);
        this.initScenes();

        var inA = this.action();
        var outA = this.action();

        var inAction = sequence(this.easeActionWithAction(inA), callFunc(this.finish, this));
        var outAction = this.easeActionWithAction(outA);
        this._inScene.runAction(inAction);
        this._outScene.runAction(outAction);
    },

    /**
     * initializes the scenes
     */
    initScenes: function () {
        this._inScene.setPosition(-director.getWinSize().width + ADJUST_FACTOR, 0);
    },
    /**
     * returns the action that will be performed by the incoming and outgoing scene
     * @returns {MoveBy}
     */
    action: function () {
        return moveBy(this._duration, p(director.getWinSize().width - ADJUST_FACTOR, 0));
    },

    /**
     * @param action - * @returns {*}
     */
    easeActionWithAction: function (action: any) {
        return new EaseInOut(action, 2.0);
    }
});

/**
 * create a transition that a new scene is slided from left
 * @deprecated since v3.0,please use new TransitionSlideInL(t, scene) instead
 * @param t - time in seconds
 * @param scene - * @returns {TransitionSlideInL}
 */
TransitionSlideInL.create = function (t: any, scene: any) {
    return new TransitionSlideInL(t, scene);
};

/**
 *  Slide in the incoming scene from the right border.
 * @class * @extends TransitionSlideInL
 * @param t - time in seconds
 * @param scene - * @example
 * var trans = new TransitionSlideInR(time,scene);
 */
TransitionSlideInR = TransitionSlideInL.extend(/** @lends TransitionSlideInR# */{
    /**
     * Constructor of TransitionSlideInR
     * @param t - time in seconds
     * @param scene - */
    ctor: function (t: any, scene: any) {
        TransitionSlideInL.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },
    _sceneOrder: function () {
        this._isInSceneOnTop = true;
    },
    /**
     * initializes the scenes
     */
    initScenes: function () {
        this._inScene.setPosition(director.getWinSize().width - ADJUST_FACTOR, 0);
    },
    /**
     *  returns the action that will be performed by the incoming and outgoing scene
     * @returns {MoveBy}
     */
    action: function () {
        return moveBy(this._duration, p(-(director.getWinSize().width - ADJUST_FACTOR), 0));
    }
});

/**
 * create Slide in the incoming scene from the right border.
 * @deprecated since v3.0,please use new TransitionSlideInR(t, scene) instead
 * @param t - time in seconds
 * @param scene - * @returns {TransitionSlideInR}
 */
TransitionSlideInR.create = function (t: any, scene: any) {
    return new TransitionSlideInR(t, scene);
};

/**
 * Slide in the incoming scene from the bottom border.
 * @class * @extends TransitionSlideInL
 * @param t - time in seconds
 * @param scene - * @example
 * var trans = new TransitionSlideInB(time,scene);
 */
TransitionSlideInB = TransitionSlideInL.extend(/** @lends TransitionSlideInB# */{
    /**
     * Constructor of TransitionSlideInB
     * @param t - time in seconds
     * @param scene - */
    ctor: function (t: any, scene: any) {
        TransitionSlideInL.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },
    _sceneOrder: function () {
        this._isInSceneOnTop = false;
    },

    /**
     * initializes the scenes
     */
    initScenes: function () {
        this._inScene.setPosition(0, -(director.getWinSize().height - ADJUST_FACTOR));
    },

    /**
     * returns the action that will be performed by the incoming and outgoing scene
     * @returns {MoveBy}
     */
    action: function () {
        return moveBy(this._duration, p(0, director.getWinSize().height - ADJUST_FACTOR));
    }
});

/**
 * create a Slide in the incoming scene from the bottom border.
 * @deprecated since v3.0,please use new TransitionSlideInB(t, scene) instead.
 * @param t - time in seconds
 * @param scene - * @returns {TransitionSlideInB}
 */
TransitionSlideInB.create = function (t: any, scene: any) {
    return new TransitionSlideInB(t, scene);
};

/**
 *  Slide in the incoming scene from the top border.
 *  @class *  @extends TransitionSlideInL
 *  @param t - time in seconds
 *  @param scene - *  @example
 *  var trans = new TransitionSlideInT(time,scene);
 */
TransitionSlideInT = TransitionSlideInL.extend(/** @lends TransitionSlideInT# */{
    /**
     * Constructor of TransitionSlideInT
     * @param t - time in seconds
     * @param scene - */
    ctor: function (t: any, scene: any) {
        TransitionSlideInL.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },
    _sceneOrder: function () {
        this._isInSceneOnTop = true;
    },

    /**
     * initializes the scenes
     */
    initScenes: function () {
        this._inScene.setPosition(0, director.getWinSize().height - ADJUST_FACTOR);
    },

    /**
     * returns the action that will be performed by the incoming and outgoing scene
     * @returns {MoveBy}
     */
    action: function () {
        return moveBy(this._duration, p(0, -(director.getWinSize().height - ADJUST_FACTOR)));
    }
});

/**
 * create a Slide in the incoming scene from the top border.
 * @deprecated since v3.0,please use new TransitionSlideInT(t, scene) instead.
 * @param t - time in seconds
 * @param scene - * @returns {TransitionSlideInT}
 */
TransitionSlideInT.create = function (t: any, scene: any) {
    return new TransitionSlideInT(t, scene);
};

/**
 * Shrink the outgoing scene while grow the incoming scene
 * @class * @extends TransitionScene
 * @param t - time in seconds
 * @param scene - * @example
 * var trans = new TransitionShrinkGrow(time,scene);
 */
TransitionShrinkGrow = TransitionScene.extend(/** @lends TransitionShrinkGrow# */{
    /**
     * Constructor of TransitionShrinkGrow
     * @param t - time in seconds
     * @param scene - */
    ctor: function (t: any, scene: any) {
        TransitionScene.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },
    /**
     * Custom on enter
     */
    onEnter: function () {
        TransitionScene.prototype.onEnter.call(this);

        this._inScene.attr({
            scale: 0.001,
            anchorX: 2 / 3.0,
            anchorY: 0.5
        });
        this._outScene.attr({
            scale: 1.0,
            anchorX: 1 / 3.0,
            anchorY: 0.5
        });

        var scaleOut = scaleTo(this._duration, 0.01);
        var scaleIn = scaleTo(this._duration, 1.0);

        this._inScene.runAction(sequence(this.easeActionWithAction(scaleIn), callFunc(this.finish, this)));
        this._outScene.runAction(this.easeActionWithAction(scaleOut));
    },

    /**
     * @param action
     * @returns {EaseOut}
     */
    easeActionWithAction: function (action: any) {
        return new EaseOut(action, 2.0);
    }
});

/**
 * Shrink the outgoing scene while grow the incoming scene
 * @deprecated since v3.0,please use new TransitionShrinkGrow(t, scene) instead.
 * @param t - time in seconds
 * @param scene - * @returns {TransitionShrinkGrow}
 */
TransitionShrinkGrow.create = function (t: any, scene: any) {
    return new TransitionShrinkGrow(t, scene);
};

/**
 * Fade out the outgoing scene and then fade in the incoming scene.
 * @class * @extends TransitionScene
 * @param t - time in seconds
 * @param scene - * @param o - * @example
 * var trans = new TransitionFade(time,scene,color)
 */
TransitionFade = TransitionScene.extend(/** @lends TransitionFade# */{
    _color: null,

    /**
     * Constructor of TransitionFade
     * @param t - time in seconds
     * @param scene - * @param o - */
    ctor: function (t: any, scene: any, color: any) {
        TransitionScene.prototype.ctor.call(this);
        this._color = color();
        scene && this.initWithDuration(t, scene, color);
    },

    /**
     * custom on enter
     */
    onEnter: function () {
        TransitionScene.prototype.onEnter.call(this);

        var l = new LayerColor(this._color);
        this._inScene.visible = false;

        this.addChild(l, 2, SCENE_FADE);
        var f = this.getChildByTag(SCENE_FADE);

        var a = sequence(
            fadeIn(this._duration / 2),
            callFunc(this.hideOutShowIn, this),
            fadeOut(this._duration / 2),
            callFunc(this.finish, this)
        );
        f.runAction(a);
    },

    /**
     * custom on exit
     */
    onExit: function () {
        TransitionScene.prototype.onExit.call(this);
        this.removeChildByTag(SCENE_FADE, false);
    },

    /**
     * initializes the transition with a duration and with an RGB color
     * @param t - time in seconds
     * @param scene - * @param color - * @returns {Boolean}
     */
    initWithDuration: function (t: any, scene: any, color: any) {
        color = color || color.BLACK;
        if (TransitionScene.prototype.initWithDuration.call(this, t, scene)) {
            this._color.r = color.r;
            this._color.g = color.g;
            this._color.b = color.b;
            this._color.a = 0;
        }
        return true;
    }
});


/**
 * Fade out the outgoing scene and then fade in the incoming scene.
 * @deprecated since v3.0,please use new TransitionFade(time,scene,color) instead.
 * @param t - time in seconds
 * @param scene - * @param color - * @returns {TransitionFade}
 */
TransitionFade.create = function (t: any, scene: any, color: any) {
    return new TransitionFade(t, scene, color);
};

/**
 * Cross fades two scenes using the RenderTexture object.
 * @class * @extends TransitionScene
 * @param t - time in seconds
 * @param scene - * @example
 * var trans = new TransitionCrossFade(time,scene);
 */
TransitionCrossFade = TransitionScene.extend(/** @lends TransitionCrossFade# */{
    /**
     * Constructor of TransitionCrossFade
     * @param t - time in seconds
     * @param scene - */
    ctor: function (t: any, scene: any) {
        TransitionScene.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },
    /**
     * custom on enter
     */
    onEnter: function () {
        TransitionScene.prototype.onEnter.call(this);

        // create a transparent color layer
        // in which we are going to add our rendertextures
        var color = _uColor(0, 0, 0, 0);
        var winSize = director.getWinSize();
        var layer = new LayerColor(color);

        // create the first render texture for inScene
        var inTexture = new RenderTexture(winSize.width, winSize.height);

        inTexture.sprite.anchorX = 0.5;
        inTexture.sprite.anchorY = 0.5;
        inTexture.attr({
            x: winSize.width / 2,
            y: winSize.height / 2,
            anchorX: 0.5,
            anchorY: 0.5
        });

        // render inScene to its texturebuffer
        inTexture.begin();
        this._inScene.visit();
        inTexture.end();

        // create the second render texture for outScene
        var outTexture = new RenderTexture(winSize.width, winSize.height);
        outTexture.setPosition(winSize.width / 2, winSize.height / 2);
        outTexture.sprite.anchorX = outTexture.anchorX = 0.5;
        outTexture.sprite.anchorY = outTexture.anchorY = 0.5;

        // render outScene to its texturebuffer
        outTexture.begin();
        this._outScene.visit();
        outTexture.end();

        inTexture.sprite.setBlendFunc(ONE, ONE);                                             // inScene will lay on background and will not be used with alpha
        outTexture.sprite.setBlendFunc(SRC_ALPHA, ONE_MINUS_SRC_ALPHA);                      // we are going to blend outScene via alpha

        // add render textures to the layer
        layer.addChild(inTexture);
        layer.addChild(outTexture);

        // initial opacity:
        inTexture.sprite.opacity = 255;
        outTexture.sprite.opacity = 255;

        // create the blend action
        var layerAction = sequence(
            fadeTo(this._duration, 0), callFunc(this.hideOutShowIn, this),
            callFunc(this.finish, this)
        );

        // run the blend action
        outTexture.sprite.runAction(layerAction);

        // add the layer (which contains our two rendertextures) to the scene
        this.addChild(layer, 2, SCENE_FADE);
    },

    /**
     * custom on exit
     */
    onExit: function () {
        this.removeChildByTag(SCENE_FADE, false);
        TransitionScene.prototype.onExit.call(this);
    },
});

/**
 * Cross fades two scenes using the RenderTexture object.
 * @deprecated since v3.0,please use new TransitionCrossFade(t, scene) instead.
 * @param t - time in seconds
 * @param scene - * @returns {TransitionCrossFade}
 */
TransitionCrossFade.create = function (t: any, scene: any) {
    return new TransitionCrossFade(t, scene);
};

/**
 *  Turn off the tiles of the outgoing scene in random order
 * @class * @extends TransitionScene
 * @param t - time in seconds
 * @param scene - * @example
 * var trans = new TransitionTurnOffTiles(time,scene);
 */
TransitionTurnOffTiles = TransitionScene.extend(/** @lends TransitionTurnOffTiles# */{
    _gridProxy: null,
    /**
     * Constructor of TransitionCrossFade
     * @param t - time in seconds
     * @param scene - */
    ctor: function (t: any, scene: any) {
        TransitionScene.prototype.ctor.call(this);
        this._gridProxy = new NodeGrid();
        scene && this.initWithDuration(t, scene);
    },

    _sceneOrder: function () {
        this._isInSceneOnTop = false;
    },

    /**
     * custom on enter
     */
    onEnter: function () {
        TransitionScene.prototype.onEnter.call(this);
        this._gridProxy.setTarget(this._outScene);
        this._gridProxy._performRecursive(Node._stateCallbackType.onEnter);

        var winSize = director.getWinSize();
        var aspect = winSize.width / winSize.height;
        var x = 0 | (12 * aspect);
        var y = 12;
        var toff = turnOffTiles(this._duration, size(x, y));
        var action = this.easeActionWithAction(toff);
        this._gridProxy.runAction(sequence(action, callFunc(this.finish, this), stopGrid()));
    },

    visit: function () {
        this._inScene.visit();
        this._gridProxy.visit();
    },

    /**
     * @param action - * @returns {ActionInterval}
     */
    easeActionWithAction: function (action: any) {
        return action;
    }
});

/**
 *  Turn off the tiles of the outgoing scene in random order
 * @deprecated since v3.0,please use new TransitionTurnOffTiles(t, scene) instead.
 * @param t - time in seconds
 * @param scene - * @returns {TransitionTurnOffTiles}
 */
TransitionTurnOffTiles.create = function (t: any, scene: any) {
    return new TransitionTurnOffTiles(t, scene);
};

/**
 *  The odd columns goes upwards while the even columns goes downwards.
 * @class * @extends TransitionScene
 * @param t - time in seconds
 * @param scene - * @example
 * var trans = new TransitionSplitCols(time,scene);
 */
TransitionSplitCols = TransitionScene.extend(/** @lends TransitionSplitCols# */{
    _gridProxy: null,

    _switchTargetToInscene: function () {
        this._gridProxy.setTarget(this._inScene);
    },

    /**
     * Constructor of TransitionSplitCols
     * @param t - time in seconds
     * @param scene - */
    ctor: function (t: any, scene: any) {
        TransitionScene.prototype.ctor.call(this);
        this._gridProxy = new NodeGrid();
        scene && this.initWithDuration(t, scene);
    },
    /**
     * custom on enter
     */
    onEnter: function () {
        TransitionScene.prototype.onEnter.call(this);
        //this._inScene.visible = false;
        this._gridProxy.setTarget(this._outScene);
        this._gridProxy._performRecursive(Node._stateCallbackType.onEnter);

        var split = this.action();
        var seq = sequence(
            split, callFunc(this._switchTargetToInscene, this), split.reverse());

        this._gridProxy.runAction(
            sequence(this.easeActionWithAction(seq), callFunc(this.finish, this), stopGrid())
        );
    },

    onExit: function () {
        this._gridProxy.setTarget(null);
        this._gridProxy._performRecursive(Node._stateCallbackType.onExit);
        TransitionScene.prototype.onExit.call(this);
    },

    visit: function () {
        this._gridProxy.visit();
    },

    /**
     * @param action - * @returns {EaseInOut}
     */
    easeActionWithAction: function (action: any) {
        return new EaseInOut(action, 3.0);
    },

    /**
     * @returns {*}
     */
    action: function () {
        return splitCols(this._duration / 2.0, 3);
    }
});

/**
 * The odd columns goes upwards while the even columns goes downwards.
 * @deprecated since v3.0,please use new TransitionSplitCols(t, scene) instead.
 * @param t - time in seconds
 * @param scene - * @returns {TransitionSplitCols}
 */
TransitionSplitCols.create = function (t: any, scene: any) {
    return new TransitionSplitCols(t, scene);
};

/**
 *  The odd rows goes to the left while the even rows goes to the right.
 * @class * @extends TransitionSplitCols
 * @param t - time in seconds
 * @param scene - * @example
 * var trans = new TransitionSplitRows(time,scene);
 */
TransitionSplitRows = TransitionSplitCols.extend(/** @lends TransitionSplitRows# */{

    /**
     * Constructor of TransitionSplitRows
     * @param t - time in seconds
     * @param scene - */
    ctor: function (t: any, scene: any) {
        TransitionSplitCols.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },
    /**
     * @returns {*}
     */
    action: function () {
        return splitRows(this._duration / 2.0, 3);
    }
});

/**
 * The odd rows goes to the left while the even rows goes to the right.
 * @deprecated since v3.0,please use new TransitionSplitRows(t, scene) instead.
 * @param t - time in seconds
 * @param scene - * @returns {TransitionSplitRows}
 */
TransitionSplitRows.create = function (t: any, scene: any) {
    return new TransitionSplitRows(t, scene);
};

/**
 *  Fade the tiles of the outgoing scene from the left-bottom corner the to top-right corner.
 * @class * @extends TransitionScene
 * @param t - time in seconds
 * @param scene - * @example
 * var trans = new TransitionFadeTR(time,scene);
 */
TransitionFadeTR = TransitionScene.extend(/** @lends TransitionFadeTR# */{
    _gridProxy: null,
    /**
     * Constructor of TransitionFadeTR
     * @param t - time in seconds
     * @param scene - */
    ctor: function (t: any, scene: any) {
        TransitionScene.prototype.ctor.call(this);
        this._gridProxy = new NodeGrid();
        scene && this.initWithDuration(t, scene);
    },
    _sceneOrder: function () {
        this._isInSceneOnTop = false;
    },

    /**
     * Custom on enter
     */
    onEnter: function () {
        TransitionScene.prototype.onEnter.call(this);

        this._gridProxy.setTarget(this._outScene);
        this._gridProxy._performRecursive(Node._stateCallbackType.onEnter);

        var winSize = director.getWinSize();
        var aspect = winSize.width / winSize.height;
        var x = 0 | (12 * aspect);
        var y = 12;

        var action = this.actionWithSize(size(x, y));
        this._gridProxy.runAction(
            sequence(this.easeActionWithAction(action), callFunc(this.finish, this), stopGrid())
        );
    },

    visit: function () {
        this._inScene.visit();
        this._gridProxy.visit();
    },

    /**
     * @param action - * @returns {ActionInterval}
     */
    easeActionWithAction: function (action: any) {
        return action;
    },

    /**
     * @param size - * @returns {*}
     */
    actionWithSize: function (size: any) {
        return fadeOutTRTiles(this._duration, size);
    }
});

/**
 *  Fade the tiles of the outgoing scene from the left-bottom corner the to top-right corner.
 * @deprecated since v3.0 please use new TransitionFadeTR(t, scene) instead.
 * @param t - time in seconds
 * @param scene - * @returns {TransitionFadeTR}
 */
TransitionFadeTR.create = function (t: any, scene: any) {
    return new TransitionFadeTR(t, scene);
};

/**
 *  Fade the tiles of the outgoing scene from the top-right corner to the bottom-left corner.
 * @class * @extends TransitionFadeTR
 * @param t - time in seconds
 * @param scene - * @example
 * var trans = new TransitionFadeBL(time,scene)
 */
TransitionFadeBL = TransitionFadeTR.extend(/** @lends TransitionFadeBL# */{
    /**
     * Constructor of TransitionFadeBL
     * @param t - time in seconds
     * @param scene - */
    ctor: function (t: any, scene: any) {
        TransitionFadeTR.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },

    /**
     * @param size - * @returns {*}
     */
    actionWithSize: function (size: any) {
        return fadeOutBLTiles(this._duration, size);
    }
});

/**
 * Fade the tiles of the outgoing scene from the top-right corner to the bottom-left corner.
 * @deprecated since v3.0,please use new TransitionFadeBL(t, scene);
 * @param t - time in seconds
 * @param scene - * @returns {TransitionFadeBL}
 */
TransitionFadeBL.create = function (t: any, scene: any) {
    return new TransitionFadeBL(t, scene);
};

/**
 * Fade the tiles of the outgoing scene from the top-right corner to the bottom-left corner.
 * @class * @extends TransitionFadeTR
 * @param t - time in seconds
 * @param scene - * @example
 * var trans = new TransitionFadeUp(time,scene);
 */
TransitionFadeUp = TransitionFadeTR.extend(/** @lends TransitionFadeUp# */{

    /**
     * Constructor of TransitionFadeUp
     * @function
     * @param t - time in seconds
     * @param scene - */
    ctor: function (t: any, scene: any) {
        TransitionFadeTR.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },

    /**
     * @param size - * @returns {FadeOutUpTiles}
     */
    actionWithSize: function (size: any) {
        return new FadeOutUpTiles(this._duration, size);
    }
});

/**
 * Fade the tiles of the outgoing scene from the top-right corner to the bottom-left corner.
 * @deprecated since v3.0,please use new TransitionFadeUp(t, scene) instead.
 * @param t - time in seconds
 * @param scene - * @returns {TransitionFadeUp}
 */
TransitionFadeUp.create = function (t: any, scene: any) {
    return new TransitionFadeUp(t, scene);
};

/**
 * Fade the tiles of the outgoing scene from the top to the bottom.
 * @class * @extends TransitionFadeTR
 * @param t - time in seconds
 * @param scene - * @example
 * var trans = new TransitionFadeDown(time,scene);
 */
TransitionFadeDown = TransitionFadeTR.extend(/** @lends TransitionFadeDown# */{

    /**
     * Constructor of TransitionFadeDown
     * @param t - time in seconds
     * @param scene - */
    ctor: function (t: any, scene: any) {
        TransitionFadeTR.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },

    /**
     * @param size - * @returns {*}
     */
    actionWithSize: function (size: any) {
        return fadeOutDownTiles(this._duration, size);
    }
});

/**
 * Fade the tiles of the outgoing scene from the top to the bottom.
 * @deprecated since v3.0,please use new TransitionFadeDown(t, scene) instead.
 * @param t - time in seconds
 * @param scene - * @returns {TransitionFadeDown}
 */
TransitionFadeDown.create = function (t: any, scene: any) {
    return new TransitionFadeDown(t, scene);
};
