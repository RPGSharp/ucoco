export let TransitionPageTurn
import { TransitionScene } from './CCTransition.js'
import { NodeGrid } from '../node-grid/CCNodeGrid.js'
import { reverseTime } from '../actions/CCActionInterval.js'
import { pageTurn3D } from '../actions3d/CCActionPageTurn3D.js'
import { director } from '../../CCBoot.js'
import { size } from '../core/cocoa/CCGeometry.js'
import { Node } from '../core/base-nodes/CCNode.js'
import { sequence } from '../actions/CCActionInterval.js'
import { callFunc } from '../actions/CCActionInstant.js'
import { stopGrid } from '../actions3d/CCActionGrid.js'
import { show } from '../actions/CCActionInstant.js'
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
 *<p> A transition which peels back the bottom right hand corner of a scene<br/>
 * to transition to the scene beneath it simulating a page turn.<br/></p>
 *
 * <p>This uses a 3DAction so it's strongly recommended that depth buffering<br/>
 * is turned on in cc.director using:</p>
 *
 * <p>cc.director.setDepthBufferFormat(kDepthBuffer16);</p>
 * @class
 * @extends cc.TransitionScene
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @param {Boolean} backwards
 * @example
 * var trans = new cc.TransitionPageTurn(t, scene, backwards);
 */
TransitionPageTurn = TransitionScene.extend(/** @lends cc.TransitionPageTurn# */{

    /**
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     * @param {Boolean} backwards
     */
    ctor: function (t, scene, backwards) {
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
     * @param {Number} t time in seconds
     * @param {cc.Scene} scene
     * @param {Boolean} backwards
     * @return {Boolean}
     */
    initWithDuration: function (t, scene, backwards) {
        // XXX: needed before [super init]
        this._back = backwards;

        if (TransitionScene.prototype.initWithDuration.call(this, t, scene)) {
            // do something
        }
        return true;
    },

    /**
     * @param {cc.Size} vector
     * @return {cc.ReverseTime|cc.TransitionScene}
     */
    actionWithSize: function (vector) {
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
        var x, y;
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
        //cc.TransitionScene.prototype.visit.call(this);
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
 * @deprecated since v3.0,please use new cc.TransitionPageTurn(t, scene, backwards) instead.
 * @param {Number} t time in seconds
 * @param {cc.Scene} scene
 * @param {Boolean} backwards
 * @return {cc.TransitionPageTurn}
 */
TransitionPageTurn.create = function (t, scene, backwards) {
    return new TransitionPageTurn(t, scene, backwards);
};
