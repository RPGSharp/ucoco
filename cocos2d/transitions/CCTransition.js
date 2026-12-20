import { color as color$cc } from '../core/platform/CCTypes.js'
import { director } from '../../CCBoot.js'
export let SCENE_FADE
export let TRANSITION_ORIENTATION_LEFT_OVER
export let TRANSITION_ORIENTATION_RIGHT_OVER
export let TRANSITION_ORIENTATION_UP_OVER
export let TRANSITION_ORIENTATION_DOWN_OVER
export let TransitionScene
export let TransitionSceneOriented
export let TransitionRotoZoom
export let TransitionJumpZoom
export let TransitionMoveInL
export let TransitionMoveInR
export let TransitionMoveInT
export let TransitionMoveInB
export let ADJUST_FACTOR
export let TransitionSlideInL
export let TransitionSlideInR
export let TransitionSlideInB
export let TransitionSlideInT
export let TransitionShrinkGrow
export let TransitionFade
export let TransitionCrossFade
export let TransitionTurnOffTiles
export let TransitionSplitCols
export let TransitionSplitRows
export let TransitionFadeTR
export let TransitionFadeBL
export let TransitionFadeUp
export let TransitionFadeDown
import { Scene } from '../core/scenes/CCScene.js'
import { eventManager } from '../core/event-manager/CCEventManager.js'
import { Node } from '../core/base-nodes/CCNode.js'
import { sequence } from '../actions/CCActionInterval.js'
import { spawn } from '../actions/CCActionInterval.js'
import { scaleBy } from '../actions/CCActionInterval.js'
import { rotateBy } from '../actions/CCActionInterval.js'
import { delayTime } from '../actions/CCActionInterval.js'
import { callFunc } from '../actions/CCActionInstant.js'
import { jumpBy } from '../actions/CCActionInterval.js'
import { p } from '../core/cocoa/CCGeometry.js'
import { scaleTo } from '../actions/CCActionInterval.js'
import { moveTo } from '../actions/CCActionInterval.js'
import { EaseOut } from '../actions/CCActionEase.js'
import { moveBy } from '../actions/CCActionInterval.js'
import { EaseInOut } from '../actions/CCActionEase.js'
import { LayerColor } from '../core/layers/CCLayer.js'
import { fadeIn } from '../actions/CCActionInterval.js'
import { fadeOut } from '../actions/CCActionInterval.js'
import { RenderTexture } from '../render-texture/CCRenderTexture.js'
import { ONE } from '../core/platform/CCMacro.js'
import { SRC_ALPHA } from '../core/platform/CCMacro.js'
import { ONE_MINUS_SRC_ALPHA } from '../core/platform/CCMacro.js'
import { fadeTo } from '../actions/CCActionInterval.js'
import { NodeGrid } from '../node-grid/CCNodeGrid.js'
import { turnOffTiles } from '../actions3d/CCActionTiledGrid.js'
import { size } from '../core/cocoa/CCGeometry.js'
import { stopGrid } from '../actions3d/CCActionGrid.js'
import { splitCols } from '../actions3d/CCActionTiledGrid.js'
import { splitRows } from '../actions3d/CCActionTiledGrid.js'
import { fadeOutTRTiles } from '../actions3d/CCActionTiledGrid.js'
import { fadeOutBLTiles } from '../actions3d/CCActionTiledGrid.js'
import { FadeOutUpTiles } from '../actions3d/CCActionTiledGrid.js'
import { fadeOutDownTiles } from '../actions3d/CCActionTiledGrid.js'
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
 * @class
 * @extends cc.Scene
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene the scene to transit with
 * @example
 * var trans = new TransitionScene(time,scene);
 */
TransitionScene = Scene.extend(/** @lends cc.TransitionScene# */{
    _inScene: null,
    _outScene: null,
    _duration: null,
    _isInSceneOnTop: false,
    _isSendCleanupToScene: false,
    _className: "TransitionScene",

    /**
     * creates a base transition with duration and incoming scene
     * Constructor of cc.TransitionScene
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene the scene to transit with
     */
    ctor: function (t, scene) {
        Scene.prototype.ctor.call(this);
        if (t !== undefined && scene !== undefined)
            this.initWithDuration(t, scene);
    },

    //private
    _setNewScene: function (dt) {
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
     *     Event callback that is invoked every time when cc.TransitionScene enters the 'stage'.                                   <br/>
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
     * callback that is called every time the cc.TransitionScene leaves the 'stage'.                                         <br/>
     * If the cc.TransitionScene leaves the 'stage' with a transition, this callback is called when the transition finishes. <br/>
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
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene a scene to transit to
     * @return {Boolean} return false if error
     */
    initWithDuration: function (t, scene) {
        if (!scene)
            throw new Error("cc.TransitionScene.initWithDuration(): Argument scene must be non-nil");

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
                throw new Error("cc.TransitionScene.initWithDuration(): Incoming scene must be different from the outgoing scene");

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
 * @deprecated since v3.0, please use new cc.TransitionScene(t,scene) instead
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene the scene to transit with
 * @return {cc.TransitionScene|Null}
 */
TransitionScene.create = function (t, scene) {
    return new TransitionScene(t, scene);
};

/**
 * A cc.Transition that supports orientation like.<br/>
 * Possible orientation: LeftOver, RightOver, UpOver, DownOver<br/>
 * useful for when you want to make a transition happen between 2 orientations
 * @class
 * @extends cc.TransitionScene
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @param {cc.TRANSITION_ORIENTATION_LEFT_OVER|cc.TRANSITION_ORIENTATION_RIGHT_OVER|cc.TRANSITION_ORIENTATION_UP_OVER|cc.TRANSITION_ORIENTATION_DOWN_OVER} orientation
 * @example
 * var trans = new cc.TransitionSceneOriented(time,scene,orientation);
 */
TransitionSceneOriented = TransitionScene.extend(/** @lends cc.TransitionSceneOriented# */{
    _orientation: 0,

    /**
     * Constructor of TransitionSceneOriented
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     * @param {cc.TRANSITION_ORIENTATION_LEFT_OVER|cc.TRANSITION_ORIENTATION_RIGHT_OVER|cc.TRANSITION_ORIENTATION_UP_OVER|cc.TRANSITION_ORIENTATION_DOWN_OVER} orientation
     */
    ctor: function (t, scene, orientation) {
        TransitionScene.prototype.ctor.call(this);
        orientation != undefined && this.initWithDuration(t, scene, orientation);
    },
    /**
     * initialize the transition
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     * @param {cc.TRANSITION_ORIENTATION_LEFT_OVER|cc.TRANSITION_ORIENTATION_RIGHT_OVER|cc.TRANSITION_ORIENTATION_UP_OVER|cc.TRANSITION_ORIENTATION_DOWN_OVER} orientation
     * @return {Boolean}
     */
    initWithDuration: function (t, scene, orientation) {
        if (TransitionScene.prototype.initWithDuration.call(this, t, scene)) {
            this._orientation = orientation;
        }
        return true;
    }
});

/**
 * creates a base transition with duration and incoming scene
 * @deprecated since v3.0 ,please use new cc.TransitionSceneOriented(t, scene, orientation) instead.
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @param {cc.TRANSITION_ORIENTATION_LEFT_OVER|cc.TRANSITION_ORIENTATION_RIGHT_OVER|cc.TRANSITION_ORIENTATION_UP_OVER|cc.TRANSITION_ORIENTATION_DOWN_OVER} orientation
 * @return {cc.TransitionSceneOriented}
 */
TransitionSceneOriented.create = function (t, scene, orientation) {
    return new TransitionSceneOriented(t, scene, orientation);
};

/**
 *  Rotate and zoom out the outgoing scene, and then rotate and zoom in the incoming
 * @class
 * @extends cc.TransitionScene
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @example
 * var trans = new cc.TransitionRotoZoom(t, scene);
 */
TransitionRotoZoom = TransitionScene.extend(/** @lends cc.TransitionRotoZoom# */{

    /**
     * Constructor of TransitionRotoZoom
     * @function
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     */
    ctor: function (t, scene) {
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
 * @deprecated since v3.0,please use new cc.TransitionRotoZoom(t, scene) instead
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene the scene to work with
 * @return {cc.TransitionRotoZoom}
 */
TransitionRotoZoom.create = function (t, scene) {
    return new TransitionRotoZoom(t, scene);
};

/**
 * Zoom out and jump the outgoing scene, and then jump and zoom in the incoming
 * @class
 * @extends cc.TransitionScene
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @example
 * var trans = new cc.TransitionJumpZoom(t, scene);
 */
TransitionJumpZoom = TransitionScene.extend(/** @lends cc.TransitionJumpZoom# */{
    /**
     * Constructor of TransitionJumpZoom
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     */
    ctor: function (t, scene) {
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
 * @deprecated since v3.0,please use new cc.TransitionJumpZoom(t, scene);
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @return {cc.TransitionJumpZoom}
 */
TransitionJumpZoom.create = function (t, scene) {
    return new TransitionJumpZoom(t, scene);
};

/**
 * Move in from to the left the incoming scene.
 * @class
 * @extends cc.TransitionScene
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @example
 * var trans = new cc.TransitionMoveInL(time,scene);
 */
TransitionMoveInL = TransitionScene.extend(/** @lends cc.TransitionMoveInL# */{
    /**
     * Constructor of TransitionMoveInL
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     */
    ctor: function (t, scene) {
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
     * @param {cc.ActionInterval} action
     * @return {cc.EaseOut}
     */
    easeActionWithAction: function (action) {
        return new EaseOut(action, 2.0);
    }
});

/**
 * creates an action that  Move in from to the left the incoming scene.
 * @deprecated since v3.0,please use new cc.TransitionMoveInL(t, scene) instead
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @return {cc.TransitionMoveInL}
 */
TransitionMoveInL.create = function (t, scene) {
    return new TransitionMoveInL(t, scene);
};

/**
 * Move in from to the right the incoming scene.
 * @class
 * @extends cc.TransitionMoveInL
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @example
 * var trans = new cc.TransitionMoveInR(time,scene);
 */
TransitionMoveInR = TransitionMoveInL.extend(/** @lends cc.TransitionMoveInR# */{
    /**
     * Constructor of TransitionMoveInR
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     */
    ctor: function (t, scene) {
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
 * @deprecated since v3.0,please use new cc.TransitionMoveInR(t, scene) instead
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @return {cc.TransitionMoveInR}
 */
TransitionMoveInR.create = function (t, scene) {
    return new TransitionMoveInR(t, scene);
};

/**
 * Move in from to the top the incoming scene.
 * @class
 * @extends cc.TransitionMoveInL
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @example
 * var trans = new cc.TransitionMoveInT(time,scene);
 */
TransitionMoveInT = TransitionMoveInL.extend(/** @lends cc.TransitionMoveInT# */{
    /**
     * Constructor of TransitionMoveInT
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     */
    ctor: function (t, scene) {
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
 * @deprecated since v3.0,please use new cc.TransitionMoveInT(t, scene) instead
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @return {cc.TransitionMoveInT}
 */
TransitionMoveInT.create = function (t, scene) {
    return new TransitionMoveInT(t, scene);
};

/**
 *  Move in from to the bottom the incoming scene.
 * @class
 * @extends cc.TransitionMoveInL
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @example
 * var trans = new cc.TransitionMoveInB(time,scene);
 */
TransitionMoveInB = TransitionMoveInL.extend(/** @lends cc.TransitionMoveInB# */{
    /**
     * Constructor of TransitionMoveInB
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     */
    ctor: function (t, scene) {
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
 * @deprecated since v3.0,please use new cc.TransitionMoveInB(t, scene) instead
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @return {cc.TransitionMoveInB}
 */
TransitionMoveInB.create = function (t, scene) {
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
 * @class
 * @extends cc.TransitionScene
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @example
 * var trans = cc.TransitionSlideInL(time,scene);
 */
TransitionSlideInL = TransitionScene.extend(/** @lends cc.TransitionSlideInL# */{
    /**
     * Constructor of TransitionSlideInL
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     */
    ctor: function (t, scene) {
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
     * @return {cc.MoveBy}
     */
    action: function () {
        return moveBy(this._duration, p(director.getWinSize().width - ADJUST_FACTOR, 0));
    },

    /**
     * @param {cc.ActionInterval} action
     * @return {*}
     */
    easeActionWithAction: function (action) {
        return new EaseInOut(action, 2.0);
    }
});

/**
 * create a transition that a new scene is slided from left
 * @deprecated since v3.0,please use new cc.TransitionSlideInL(t, scene) instead
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @return {cc.TransitionSlideInL}
 */
TransitionSlideInL.create = function (t, scene) {
    return new TransitionSlideInL(t, scene);
};

/**
 *  Slide in the incoming scene from the right border.
 * @class
 * @extends cc.TransitionSlideInL
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @example
 * var trans = new cc.TransitionSlideInR(time,scene);
 */
TransitionSlideInR = TransitionSlideInL.extend(/** @lends cc.TransitionSlideInR# */{
    /**
     * Constructor of TransitionSlideInR
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     */
    ctor: function (t, scene) {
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
     * @return {cc.MoveBy}
     */
    action: function () {
        return moveBy(this._duration, p(-(director.getWinSize().width - ADJUST_FACTOR), 0));
    }
});

/**
 * create Slide in the incoming scene from the right border.
 * @deprecated since v3.0,please use new cc.TransitionSlideInR(t, scene) instead
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @return {cc.TransitionSlideInR}
 */
TransitionSlideInR.create = function (t, scene) {
    return new TransitionSlideInR(t, scene);
};

/**
 * Slide in the incoming scene from the bottom border.
 * @class
 * @extends cc.TransitionSlideInL
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @example
 * var trans = new cc.TransitionSlideInB(time,scene);
 */
TransitionSlideInB = TransitionSlideInL.extend(/** @lends cc.TransitionSlideInB# */{
    /**
     * Constructor of TransitionSlideInB
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     */
    ctor: function (t, scene) {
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
     * @return {cc.MoveBy}
     */
    action: function () {
        return moveBy(this._duration, p(0, director.getWinSize().height - ADJUST_FACTOR));
    }
});

/**
 * create a Slide in the incoming scene from the bottom border.
 * @deprecated since v3.0,please use new cc.TransitionSlideInB(t, scene) instead.
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @return {cc.TransitionSlideInB}
 */
TransitionSlideInB.create = function (t, scene) {
    return new TransitionSlideInB(t, scene);
};

/**
 *  Slide in the incoming scene from the top border.
 *  @class
 *  @extends cc.TransitionSlideInL
 *  @param {Number} t time in seconds
 *  @param {cc.Scene} scene
 *  @example
 *  var trans = new cc.TransitionSlideInT(time,scene);
 */
TransitionSlideInT = TransitionSlideInL.extend(/** @lends cc.TransitionSlideInT# */{
    /**
     * Constructor of TransitionSlideInT
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     */
    ctor: function (t, scene) {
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
     * @return {cc.MoveBy}
     */
    action: function () {
        return moveBy(this._duration, p(0, -(director.getWinSize().height - ADJUST_FACTOR)));
    }
});

/**
 * create a Slide in the incoming scene from the top border.
 * @deprecated since v3.0,please use new cc.TransitionSlideInT(t, scene) instead.
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @return {cc.TransitionSlideInT}
 */
TransitionSlideInT.create = function (t, scene) {
    return new TransitionSlideInT(t, scene);
};

/**
 * Shrink the outgoing scene while grow the incoming scene
 * @class
 * @extends cc.TransitionScene
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @example
 * var trans = new cc.TransitionShrinkGrow(time,scene);
 */
TransitionShrinkGrow = TransitionScene.extend(/** @lends cc.TransitionShrinkGrow# */{
    /**
     * Constructor of TransitionShrinkGrow
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     */
    ctor: function (t, scene) {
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
     * @return {cc.EaseOut}
     */
    easeActionWithAction: function (action) {
        return new EaseOut(action, 2.0);
    }
});

/**
 * Shrink the outgoing scene while grow the incoming scene
 * @deprecated since v3.0,please use new cc.TransitionShrinkGrow(t, scene) instead.
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @return {cc.TransitionShrinkGrow}
 */
TransitionShrinkGrow.create = function (t, scene) {
    return new TransitionShrinkGrow(t, scene);
};

/**
 * Fade out the outgoing scene and then fade in the incoming scene.
 * @class
 * @extends cc.TransitionScene
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @param {cc.TRANSITION_ORIENTATION_LEFT_OVER|cc.TRANSITION_ORIENTATION_RIGHT_OVER|cc.TRANSITION_ORIENTATION_UP_OVER|cc.TRANSITION_ORIENTATION_DOWN_OVER} o
 * @example
 * var trans = new cc.TransitionFade(time,scene,color)
 */
TransitionFade = TransitionScene.extend(/** @lends cc.TransitionFade# */{
    _color: null,

    /**
     * Constructor of TransitionFade
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     * @param {cc.TRANSITION_ORIENTATION_LEFT_OVER|cc.TRANSITION_ORIENTATION_RIGHT_OVER|cc.TRANSITION_ORIENTATION_UP_OVER|cc.TRANSITION_ORIENTATION_DOWN_OVER} o
     */
    ctor: function (t, scene, color) {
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
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     * @param {cc.Color} color
     * @return {Boolean}
     */
    initWithDuration: function (t, scene, color) {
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
 * @deprecated since v3.0,please use new cc.TransitionFade(time,scene,color) instead.
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @param {cc.Color} color
 * @return {cc.TransitionFade}
 */
TransitionFade.create = function (t, scene, color) {
    return new TransitionFade(t, scene, color);
};

/**
 * Cross fades two scenes using the cc.RenderTexture object.
 * @class
 * @extends cc.TransitionScene
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @example
 * var trans = new cc.TransitionCrossFade(time,scene);
 */
TransitionCrossFade = TransitionScene.extend(/** @lends cc.TransitionCrossFade# */{
    /**
     * Constructor of TransitionCrossFade
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     */
    ctor: function (t, scene) {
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
        var color = color$cc(0, 0, 0, 0);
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
 * Cross fades two scenes using the cc.RenderTexture object.
 * @deprecated since v3.0,please use new cc.TransitionCrossFade(t, scene) instead.
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @return {cc.TransitionCrossFade}
 */
TransitionCrossFade.create = function (t, scene) {
    return new TransitionCrossFade(t, scene);
};

/**
 *  Turn off the tiles of the outgoing scene in random order
 * @class
 * @extends cc.TransitionScene
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @example
 * var trans = new cc.TransitionTurnOffTiles(time,scene);
 */
TransitionTurnOffTiles = TransitionScene.extend(/** @lends cc.TransitionTurnOffTiles# */{
    _gridProxy: null,
    /**
     * Constructor of TransitionCrossFade
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     */
    ctor: function (t, scene) {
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
     * @param {cc.ActionInterval} action
     * @return {cc.ActionInterval}
     */
    easeActionWithAction: function (action) {
        return action;
    }
});

/**
 *  Turn off the tiles of the outgoing scene in random order
 * @deprecated since v3.0,please use new cc.TransitionTurnOffTiles(t, scene) instead.
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @return {cc.TransitionTurnOffTiles}
 */
TransitionTurnOffTiles.create = function (t, scene) {
    return new TransitionTurnOffTiles(t, scene);
};

/**
 *  The odd columns goes upwards while the even columns goes downwards.
 * @class
 * @extends cc.TransitionScene
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @example
 * var trans = new cc.TransitionSplitCols(time,scene);
 */
TransitionSplitCols = TransitionScene.extend(/** @lends cc.TransitionSplitCols# */{
    _gridProxy: null,

    _switchTargetToInscene: function () {
        this._gridProxy.setTarget(this._inScene);
    },

    /**
     * Constructor of TransitionSplitCols
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     */
    ctor: function (t, scene) {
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
     * @param {cc.ActionInterval} action
     * @return {cc.EaseInOut}
     */
    easeActionWithAction: function (action) {
        return new EaseInOut(action, 3.0);
    },

    /**
     * @return {*}
     */
    action: function () {
        return splitCols(this._duration / 2.0, 3);
    }
});

/**
 * The odd columns goes upwards while the even columns goes downwards.
 * @deprecated since v3.0,please use new cc.TransitionSplitCols(t, scene) instead.
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @return {cc.TransitionSplitCols}
 */
TransitionSplitCols.create = function (t, scene) {
    return new TransitionSplitCols(t, scene);
};

/**
 *  The odd rows goes to the left while the even rows goes to the right.
 * @class
 * @extends cc.TransitionSplitCols
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @example
 * var trans = new cc.TransitionSplitRows(time,scene);
 */
TransitionSplitRows = TransitionSplitCols.extend(/** @lends cc.TransitionSplitRows# */{

    /**
     * Constructor of TransitionSplitRows
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     */
    ctor: function (t, scene) {
        TransitionSplitCols.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },
    /**
     * @return {*}
     */
    action: function () {
        return splitRows(this._duration / 2.0, 3);
    }
});

/**
 * The odd rows goes to the left while the even rows goes to the right.
 * @deprecated since v3.0,please use new cc.TransitionSplitRows(t, scene) instead.
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @return {cc.TransitionSplitRows}
 */
TransitionSplitRows.create = function (t, scene) {
    return new TransitionSplitRows(t, scene);
};

/**
 *  Fade the tiles of the outgoing scene from the left-bottom corner the to top-right corner.
 * @class
 * @extends cc.TransitionScene
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @example
 * var trans = new cc.TransitionFadeTR(time,scene);
 */
TransitionFadeTR = TransitionScene.extend(/** @lends cc.TransitionFadeTR# */{
    _gridProxy: null,
    /**
     * Constructor of TransitionFadeTR
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     */
    ctor: function (t, scene) {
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
     * @param {cc.ActionInterval} action
     * @return {cc.ActionInterval}
     */
    easeActionWithAction: function (action) {
        return action;
    },

    /**
     * @param {cc.Size} size
     * @return {*}
     */
    actionWithSize: function (size) {
        return fadeOutTRTiles(this._duration, size);
    }
});

/**
 *  Fade the tiles of the outgoing scene from the left-bottom corner the to top-right corner.
 * @deprecated since v3.0 please use new cc.TransitionFadeTR(t, scene) instead.
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @return {cc.TransitionFadeTR}
 */
TransitionFadeTR.create = function (t, scene) {
    return new TransitionFadeTR(t, scene);
};

/**
 *  Fade the tiles of the outgoing scene from the top-right corner to the bottom-left corner.
 * @class
 * @extends cc.TransitionFadeTR
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @example
 * var trans = new cc.TransitionFadeBL(time,scene)
 */
TransitionFadeBL = TransitionFadeTR.extend(/** @lends cc.TransitionFadeBL# */{
    /**
     * Constructor of TransitionFadeBL
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     */
    ctor: function (t, scene) {
        TransitionFadeTR.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },

    /**
     * @param {cc.Size} size
     * @return {*}
     */
    actionWithSize: function (size) {
        return fadeOutBLTiles(this._duration, size);
    }
});

/**
 * Fade the tiles of the outgoing scene from the top-right corner to the bottom-left corner.
 * @deprecated since v3.0,please use new cc.TransitionFadeBL(t, scene);
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @return {cc.TransitionFadeBL}
 */
TransitionFadeBL.create = function (t, scene) {
    return new TransitionFadeBL(t, scene);
};

/**
 * Fade the tiles of the outgoing scene from the top-right corner to the bottom-left corner.
 * @class
 * @extends cc.TransitionFadeTR
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @example
 * var trans = new cc.TransitionFadeUp(time,scene);
 */
TransitionFadeUp = TransitionFadeTR.extend(/** @lends cc.TransitionFadeUp# */{

    /**
     * Constructor of TransitionFadeUp
     * @function
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     */
    ctor: function (t, scene) {
        TransitionFadeTR.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },

    /**
     * @param {cc.Size} size
     * @return {cc.FadeOutUpTiles}
     */
    actionWithSize: function (size) {
        return new FadeOutUpTiles(this._duration, size);
    }
});

/**
 * Fade the tiles of the outgoing scene from the top-right corner to the bottom-left corner.
 * @deprecated since v3.0,please use new cc.TransitionFadeUp(t, scene) instead.
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @return {cc.TransitionFadeUp}
 */
TransitionFadeUp.create = function (t, scene) {
    return new TransitionFadeUp(t, scene);
};

/**
 * Fade the tiles of the outgoing scene from the top to the bottom.
 * @class
 * @extends cc.TransitionFadeTR
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @example
 * var trans = new cc.TransitionFadeDown(time,scene);
 */
TransitionFadeDown = TransitionFadeTR.extend(/** @lends cc.TransitionFadeDown# */{

    /**
     * Constructor of TransitionFadeDown
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     */
    ctor: function (t, scene) {
        TransitionFadeTR.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },

    /**
     * @param {cc.Size} size
     * @return {*}
     */
    actionWithSize: function (size) {
        return fadeOutDownTiles(this._duration, size);
    }
});

/**
 * Fade the tiles of the outgoing scene from the top to the bottom.
 * @deprecated since v3.0,please use new cc.TransitionFadeDown(t, scene) instead.
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @return {cc.TransitionFadeDown}
 */
TransitionFadeDown.create = function (t, scene) {
    return new TransitionFadeDown(t, scene);
};
