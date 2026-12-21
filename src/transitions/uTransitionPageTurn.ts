export let TransitionPageTurn: any
import { TransitionScene } from './uTransition.js'
import { NodeGrid } from '../node-grid/uNodeGrid.js'
import { reverseTime } from '../actions/uActionInterval.js'
import { pageTurn3D } from '../actions3d/uActionPageTurn3D.js'
import { director } from '../components/uBoot.js'
import { size } from '../core/cocoa/uGeometry.js'
import { Node } from '../core/base-nodes/uNode.js'
import { sequence } from '../actions/uActionInterval.js'
import { callFunc } from '../actions/uActionInstant.js'
import { stopGrid } from '../actions3d/uActionGrid.js'
import { show } from '../actions/uActionInstant.js'
/**
 *<p> A transition which peels back the bottom right hand corner of a scene<br/>
 * to transition to the scene beneath it simulating a page turn.<br/></p>
 *
 * <p>This uses a 3DAction so it's strongly recommended that depth buffering<br/>
 * is turned on in director using:</p>
 *
 * <p>director.setDepthBufferFormat(kDepthBuffer16);</p>
 * @class * @extends TransitionScene
 * @param t - time in seconds
 * @param scene - * @param backwards - * @example
 * var trans = new TransitionPageTurn(t, scene, backwards);
 */
TransitionPageTurn = TransitionScene.extend(/** @lends TransitionPageTurn# */{

    /**
     * @param t - time in seconds
     * @param scene - * @param backwards - */
    ctor: function (t: any, scene: any, backwards: any) {
        TransitionScene.prototype.ctor.call(this);
        this._gridProxy = new NodeGrid();
        this.initWithDuration(t, scene, backwards);
    },

    /**
     * @type Boolean
     */
    _back: true,
    _gridProxy: null,
    _className: "TransitionPageTurn",

    /**
     * Creates a base transition with duration and incoming scene.<br/>
     * If back is true then the effect is reversed to appear as if the incoming<br/>
     * scene is being turned from left over the outgoing scene.
     * @param t - time in seconds
     * @param scene - * @param backwards - * @returns {Boolean}
     */
    initWithDuration: function (t: any, scene: any, backwards: any) {
        // XXX: needed before [super init]
        this._back = backwards;

        if (TransitionScene.prototype.initWithDuration.call(this, t, scene)) {
            // do something
        }
        return true;
    },

    /**
     * @param vector - * @returns {ReverseTime|TransitionScene}
     */
    actionWithSize: function (vector: any) {
        if (this._back)
            return reverseTime(pageTurn3D(this._duration, vector));        // Get hold of the PageTurn3DAction
        else
            return pageTurn3D(this._duration, vector);     // Get hold of the PageTurn3DAction
    },

    /**
     * custom on enter
     */
    onEnter: function () {
        TransitionScene.prototype.onEnter.call(this);
        var winSize = director.getWinSize();
        var x: any, y: any;
        if (winSize.width > winSize.height) {
            x = 16;
            y = 12;
        } else {
            x = 12;
            y = 16;
        }

        var action = this.actionWithSize(size(x, y)), gridProxy = this._gridProxy;

        if (!this._back) {
            gridProxy.setTarget(this._outScene);
            gridProxy._performRecursive(Node._stateCallbackType.onEnter);
            gridProxy.runAction(sequence(action, callFunc(this.finish, this), stopGrid()));
        } else {
            gridProxy.setTarget(this._inScene);
            gridProxy._performRecursive(Node._stateCallbackType.onEnter);
            // to prevent initial flicker
            this._inScene.visible = false;
            gridProxy.runAction(
                sequence(action, callFunc(this.finish, this), stopGrid())
            );
            this._inScene.runAction(show());
        }
    },

    visit: function () {
        //TransitionScene.prototype.visit.call(this);
        if (this._back)
            this._outScene.visit();
        else
            this._inScene.visit();
        this._gridProxy.visit();
    },

    _sceneOrder: function () {
        this._isInSceneOnTop = this._back;
    }
});

/**
 * Creates a base transition with duration and incoming scene.<br/>
 * If back is true then the effect is reversed to appear as if the incoming<br/>
 * scene is being turned from left over the outgoing scene.
 * @deprecated since v3.0,please use new TransitionPageTurn(t, scene, backwards) instead.
 * @param t - time in seconds
 * @param scene - * @param backwards - * @returns {TransitionPageTurn}
 */
TransitionPageTurn.create = function (t: any, scene: any, backwards: any) {
    return new TransitionPageTurn(t, scene, backwards);
};
