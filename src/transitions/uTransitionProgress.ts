export let SCENE_RADIAL: any
export let TransitionProgress: any
export let TransitionProgressRadialCCW: any
export let TransitionProgressRadialCW: any
export let TransitionProgressHorizontal: any
export let TransitionProgressVertical: any
export let TransitionProgressInOut: any
export let TransitionProgressOutIn: any
import { TransitionScene } from './uTransition.js'
import { director } from '../components/uBoot.js'
import { RenderTexture } from '../render-texture/uRenderTexture.js'
import { sequence } from '../actions/uActionInterval.js'
import { progressFromTo } from '../progress-timer/uActionProgressTimer.js'
import { callFunc } from '../actions/uActionInstant.js'
import { log } from '../components/uDebugger.js'
import { ProgressTimer } from '../progress-timer/uProgressTimer.js'
import { _renderType } from '../components/uBoot.js'
import { game } from '../components/uBoot.js'
import { p } from '../core/cocoa/uGeometry.js'
/**
 * tag for scene redial
 * @constant
 * @type Number
 */
SCENE_RADIAL = 0xc001;

/**
 * TransitionProgress transition.
 * @class * @extends TransitionScene
 * @param t - time
 * @param scene - * @example
 * var trans = new TransitionProgress(time,scene);
 */
TransitionProgress = TransitionScene.extend(/** @lends TransitionProgress# */{
    _to:0,
    _from:0,
    _sceneToBeModified:null,
    _className:"TransitionProgress",

    /**
     * @param t - time
     * @param scene - */
    ctor:function (t: any, scene: any) {
        TransitionScene.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },

	_setAttrs: function(node: any, x: any, y: any) {
		node.attr({
			x: x,
			y: y,
			anchorX: 0.5,
			anchorY: 0.5
		});
	},

    /**
     * Custom on enter.
     * @override
     */
    onEnter:function () {
        TransitionScene.prototype.onEnter.call(this);
        this._setupTransition();

        // create a transparent color layer
        // in which we are going to add our rendertextures
        var winSize = director.getWinSize();

        // create the second render texture for outScene
        var texture = new RenderTexture(winSize.width, winSize.height);
        texture.sprite.anchorX = 0.5;
	    texture.sprite.anchorY = 0.5;
        this._setAttrs(texture, winSize.width / 2, winSize.height / 2);

        // render outScene to its texturebuffer
        texture.clear(0, 0, 0, 1);
        texture.begin();
        this._sceneToBeModified.visit();
        texture.end();

        //    Since we've passed the outScene to the texture we don't need it.
        if (this._sceneToBeModified === this._outScene)
            this.hideOutShowIn();

        //    We need the texture in RenderTexture.
        var pNode = this._progressTimerNodeWithRenderTexture(texture);

        // create the blend action
        var layerAction = sequence(
            progressFromTo(this._duration, this._from, this._to),
            callFunc(this.finish, this));
        // run the blend action
        pNode.runAction(layerAction);

        // add the layer (which contains our two rendertextures) to the scene
        this.addChild(pNode, 2, SCENE_RADIAL);
    },

    /**
     * custom on exit
     * @override
     */
    onExit:function () {
        // remove our layer and release all containing objects
        this.removeChildByTag(SCENE_RADIAL, true);
        TransitionScene.prototype.onExit.call(this);
    },

    _setupTransition:function () {
        this._sceneToBeModified = this._outScene;
        this._from = 100;
        this._to = 0;
    },

    _progressTimerNodeWithRenderTexture:function (texture: any) {
        log("TransitionProgress._progressTimerNodeWithRenderTexture(): should be overridden in subclass");
        return null;
    },

    _sceneOrder:function () {
        this._isInSceneOnTop = false;
    }
});

/**
 * create a TransitionProgress object
 * @deprecated since v3.0,please use new TransitionProgress(t, scene) instead.
 * @function
 * @param t - time
 * @param scene - * @returns {TransitionProgress}
 */
TransitionProgress.create = function (t: any, scene: any) {
    return new TransitionProgress(t, scene);
};

/**
 *  TransitionRadialCCW transition.<br/>
 *  A counter clock-wise radial transition to the next scene
 * @class * @extends TransitionProgress
 * @param t - time
 * @param scene - * @example
 * var trans = new TransitionProgressRadialCCW(t, scene);
 */
TransitionProgressRadialCCW = TransitionProgress.extend(/** @lends TransitionProgressRadialCCW# */{

    /**
     * @param t - time
     * @param scene - */
    ctor:function (t: any, scene: any) {
        TransitionProgress.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },

    _progressTimerNodeWithRenderTexture:function (texture: any) {
        var size = director.getWinSize();

        var pNode = new ProgressTimer(texture.sprite);
        // but it is flipped upside down so we flip the sprite
        if (_renderType === game.RENDER_TYPE_WEBGL)
            pNode.sprite.flippedY = true;
        pNode.type = ProgressTimer.TYPE_RADIAL;

        //    Return the radial type that we want to use
        pNode.reverseDir = false;
        pNode.percentage = 100;
        this._setAttrs(pNode, size.width / 2, size.height / 2);

        return pNode;
    }
});

/**
 * create a TransitionProgressRadialCCW object
 * @deprecated since v3.0,please use new TransitionProgressRadialCCW(t, scene) instead.
 * @param t - time
 * @param scene - * @returns {TransitionProgressRadialCCW}
 * @example
 * var trans = new TransitionProgressRadialCCW(time,scene);
 */
TransitionProgressRadialCCW.create = function (t: any, scene: any) {
    return new TransitionProgressRadialCCW(t, scene);
};

/**
 * TransitionRadialCW transition.<br/>
 * A counter colock-wise radial transition to the next scene
 * @class * @extends TransitionProgress
 * @param t - time
 * @param scene - * @example
 * var trans = new TransitionProgressRadialCW(t, scene);
 */
TransitionProgressRadialCW = TransitionProgress.extend(/** @lends TransitionProgressRadialCW# */{
    /**
     * @param t - time
     * @param scene - */
    ctor:function (t: any, scene: any) {
        TransitionProgress.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },

    _progressTimerNodeWithRenderTexture:function (texture: any) {
        var size = director.getWinSize();

        var pNode = new ProgressTimer(texture.sprite);
        // but it is flipped upside down so we flip the sprite
        if (_renderType === game.RENDER_TYPE_WEBGL)
            pNode.sprite.flippedY = true;
        pNode.type = ProgressTimer.TYPE_RADIAL;

        //    Return the radial type that we want to use
        pNode.reverseDir = true;
        pNode.percentage = 100;
        this._setAttrs(pNode, size.width / 2, size.height / 2);

        return pNode;
    }
});

/**
 * create a TransitionProgressRadialCW object
 * @deprecated since v3.0,please use TransitionProgressRadialCW(t, scene) instead.
 * @param t - time
 * @param scene - * @returns {TransitionProgressRadialCW}
 */
TransitionProgressRadialCW.create = function (t: any, scene: any) {
    var tempScene = new TransitionProgressRadialCW();
    if ((tempScene !== null) && (tempScene.initWithDuration(t, scene))) {
        return tempScene;
    }
    return new TransitionProgressRadialCW(t, scene);
};

/**
 * TransitionProgressHorizontal transition.<br/>
 * A  colock-wise radial transition to the next scene
 * @class * @extends TransitionProgress
 * @param t - time
 * @param scene - * @example
 * var trans = new TransitionProgressHorizontal(t, scene);
 */
TransitionProgressHorizontal = TransitionProgress.extend(/** @lends TransitionProgressHorizontal# */{
    /**
     * @param t - time
     * @param scene - */
    ctor:function (t: any, scene: any) {
        TransitionProgress.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },

    _progressTimerNodeWithRenderTexture:function (texture: any) {
        var size = director.getWinSize();

        var pNode = new ProgressTimer(texture.sprite);
        // but it is flipped upside down so we flip the sprite
        if (_renderType === game.RENDER_TYPE_WEBGL)
            pNode.sprite.flippedY = true;
        pNode.type = ProgressTimer.TYPE_BAR;

        pNode.midPoint = p(1, 0);
        pNode.barChangeRate = p(1, 0);

        pNode.percentage = 100;
        this._setAttrs(pNode, size.width / 2, size.height / 2);

        return pNode;
    }
});

/**
 * create a TransitionProgressHorizontal object
 * @deprecated since v3.0,please use new TransitionProgressHorizontal(t, scene) instead.
 * @param t - time
 * @param scene - * @returns {TransitionProgressHorizontal}
 */
TransitionProgressHorizontal.create = function (t: any, scene: any) {
    return new TransitionProgressHorizontal(t, scene);
};

/**
 * TransitionProgressVertical transition.
 * @class * @extends TransitionProgress
 * @param t - time
 * @param scene - * @example
 * var trans = new TransitionProgressVertical(t, scene);
 */
TransitionProgressVertical = TransitionProgress.extend(/** @lends TransitionProgressVertical# */{

    /**
     * @param t - time
     * @param scene - */
    ctor:function (t: any, scene: any) {
        TransitionProgress.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },

    _progressTimerNodeWithRenderTexture:function (texture: any) {
        var size = director.getWinSize();

        var pNode = new ProgressTimer(texture.sprite);
        // but it is flipped upside down so we flip the sprite
        if (_renderType === game.RENDER_TYPE_WEBGL)
            pNode.sprite.flippedY = true;
        pNode.type = ProgressTimer.TYPE_BAR;

        pNode.midPoint = p(0, 0);
        pNode.barChangeRate = p(0, 1);

        pNode.percentage = 100;
        this._setAttrs(pNode, size.width / 2, size.height / 2);

        return pNode;
    }
});

/**
 * create a TransitionProgressVertical object
 * @deprecated since v3.0,please use new TransitionProgressVertical(t, scene) instead.
 * @param t - time
 * @param scene - * @returns {TransitionProgressVertical}
 */
TransitionProgressVertical.create = function (t: any, scene: any) {
    return new TransitionProgressVertical(t, scene);
};

/**
 * TransitionProgressInOut transition.
 * @class * @extends TransitionProgress
 */
TransitionProgressInOut = TransitionProgress.extend(/** @lends TransitionProgressInOut# */{

    /**
     * The constructor of TransitionProgressInOut. override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param t - time
     * @param scene - */
    ctor:function (t: any, scene: any) {
        TransitionProgress.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },

    _progressTimerNodeWithRenderTexture:function (texture: any) {
        var size = director.getWinSize();
        var pNode = new ProgressTimer(texture.sprite);
        // but it is flipped upside down so we flip the sprite
        if (_renderType === game.RENDER_TYPE_WEBGL)
            pNode.sprite.flippedY = true;
        pNode.type = ProgressTimer.TYPE_BAR;

        pNode.midPoint = p(0.5, 0.5);
        pNode.barChangeRate = p(1, 1);

        pNode.percentage = 0;
        this._setAttrs(pNode, size.width / 2, size.height / 2);

        return pNode;
    },
    _sceneOrder:function () {
        this._isInSceneOnTop = false;
    },
    _setupTransition:function () {
        this._sceneToBeModified = this._inScene;
        this._from = 0;
        this._to = 100;
    }
});

/**
 * create a TransitionProgressInOut object
 * @function
 * @deprecated
 * @param t - time
 * @param scene - * @returns {TransitionProgressInOut}
 */
TransitionProgressInOut.create = function (t: any, scene: any) {
    return new TransitionProgressInOut(t, scene);
};

/**
 * TransitionProgressOutIn transition.
 * @class * @extends TransitionProgress
 */
TransitionProgressOutIn = TransitionProgress.extend(/** @lends TransitionProgressOutIn# */{

    /**
     * The constructor of TransitionProgressOutIn. override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param t - time
     * @param scene - */
    ctor:function (t: any, scene: any) {
        TransitionProgress.prototype.ctor.call(this);
        scene && this.initWithDuration(t, scene);
    },

    _progressTimerNodeWithRenderTexture:function (texture: any) {
        var size = director.getWinSize();
        var pNode = new ProgressTimer(texture.sprite);
        // but it is flipped upside down so we flip the sprite
        if (_renderType === game.RENDER_TYPE_WEBGL)
            pNode.sprite.flippedY = true;
        pNode.type = ProgressTimer.TYPE_BAR;

        pNode.midPoint = p(0.5, 0.5);
        pNode.barChangeRate = p(1, 1);

        pNode.percentage = 100;
        this._setAttrs(pNode, size.width / 2, size.height / 2);

        return pNode;
    }
});

/**
 * create a TransitionProgressOutIn object
 * @function
 * @deprecated
 * @param t - time
 * @param scene - * @returns {TransitionProgressOutIn}
 */
TransitionProgressOutIn.create = function (t: any, scene: any) {
    return new TransitionProgressOutIn(t, scene);
};
