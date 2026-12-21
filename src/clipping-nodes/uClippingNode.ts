import { renderer } from '../components/uBoot.js'
export let stencilBits: any
export let ClippingNode: any
import { Node } from '../core/base-nodes/uNode.js'
import { _renderType } from '../components/uBoot.js'
import { game } from '../components/uBoot.js'
import { defineGetterSetter } from '../core/platform/uClass.js'
/**
 * the value of stencil bits.
 * @type Number
 */
stencilBits = -1;

/**
 * <p>
 *     ClippingNode is a subclass of Node.                                                            <br/>
 *     It draws its content (children) clipped using a stencil.                                               <br/>
 *     The stencil is an other Node that will not be drawn.                                               <br/>
 *     The clipping is done using the alpha part of the stencil (adjusted with an alphaThreshold).
 * </p>
 * @class * @extends Node
 * @param {Node} [stencil=null]
 *
 * @property alphaThreshold - - Threshold for alpha value.
 * @property inverted - - Indicate whether in inverted mode.
 * @property stencil - - he Node to use as a stencil to do the clipping.
 */
ClippingNode = Node.extend(/** @lends ClippingNode# */{
    inverted: false,
    _alphaThreshold: 0,

    _stencil: null,
    _className: "ClippingNode",

    _originStencilProgram: null,

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @param {Node} [stencil=null]
     */
    ctor: function (stencil: any) {
        stencil = stencil || null;
        Node.prototype.ctor.call(this);
        this._stencil = stencil;
        if (stencil) {
            this._originStencilProgram = stencil.getShaderProgram();
        }
        this.alphaThreshold = 1;
        this.inverted = false;
        this._renderCmd.initStencilBits();
    },

    /**
     * <p>
     *     Event callback that is invoked every time when node enters the 'stage'.                                   <br/>
     *     If the CCNode enters the 'stage' with a transition, this event is called when the transition starts.        <br/>
     *     During onEnter you can't access a "sister/brother" node.                                                    <br/>
     *     If you override onEnter, you must call its parent's onEnter function with this._super().
     * </p>
     * @function
     */
    onEnter: function () {
        Node.prototype.onEnter.call(this);
        if (this._stencil)
            this._stencil._performRecursive(Node._stateCallbackType.onEnter);
    },

    /**
     * <p>
     *     Event callback that is invoked when the node enters in the 'stage'.                                                        <br/>
     *     If the node enters the 'stage' with a transition, this event is called when the transition finishes.                       <br/>
     *     If you override onEnterTransitionDidFinish, you shall call its parent's onEnterTransitionDidFinish with this._super()
     * </p>
     * @function
     */
    onEnterTransitionDidFinish: function () {
        Node.prototype.onEnterTransitionDidFinish.call(this);
        if (this._stencil)
            this._stencil._performRecursive(Node._stateCallbackType.onEnterTransitionDidFinish);
    },

    /**
     * <p>
     *     callback that is called every time the node leaves the 'stage'.  <br/>
     *     If the node leaves the 'stage' with a transition, this callback is called when the transition starts. <br/>
     *     If you override onExitTransitionDidStart, you shall call its parent's onExitTransitionDidStart with this._super()
     * </p>
     * @function
     */
    onExitTransitionDidStart: function () {
        this._stencil._performRecursive(Node._stateCallbackType.onExitTransitionDidStart);
        Node.prototype.onExitTransitionDidStart.call(this);
    },

    /**
     * <p>
     * callback that is called every time the node leaves the 'stage'. <br/>
     * If the node leaves the 'stage' with a transition, this callback is called when the transition finishes. <br/>
     * During onExit you can't access a sibling node.                                                             <br/>
     * If you override onExit, you shall call its parent's onExit with this._super().
     * </p>
     * @function
     */
    onExit: function () {
        this._stencil._performRecursive(Node._stateCallbackType.onExit);
        Node.prototype.onExit.call(this);
    },

    visit: function (parent: any) {
        this._renderCmd.clippingVisit(parent && parent._renderCmd);
    },

    _visitChildren: function () {
if (this._reorderChildDirty) {
            this.sortAllChildren();
        }
        var children = this._children, child: any;
        for (var i = 0, len = children.length; i < len; i++) {
            child = children[i];
            if (child && child._visible) {
                child.visit(this);
            }
        }
        this._renderCmd._dirtyFlag = 0;
    },

    /**
     * <p>
     * The alpha threshold.                                                                                   <br/>
     * The content is drawn only where the stencil have pixel with alpha greater than the alphaThreshold.     <br/>
     * Should be a float between 0 and 1.                                                                     <br/>
     * This default to 1 (so alpha test is disabled).
     * </P>
     * @returns {Number}
     */
    getAlphaThreshold: function () {
        return this._alphaThreshold;
    },

    /**
     * set alpha threshold.
     * @param alphaThreshold - */
    setAlphaThreshold: function (alphaThreshold: any) {
        if (alphaThreshold === 1 && alphaThreshold !== this._alphaThreshold) {
            // should reset program used by _stencil
            this._renderCmd.resetProgramByStencil();
        }
        this._alphaThreshold = alphaThreshold;
    },

    /**
     * <p>
     *     Inverted. If this is set to YES,                                                                 <br/>
     *     the stencil is inverted, so the content is drawn where the stencil is NOT drawn.                 <br/>
     *     This default to NO.
     * </p>
     * @returns {Boolean}
     */
    isInverted: function () {
        return this.inverted;
    },

    /**
     * set whether or not invert of stencil
     * @param inverted - */
    setInverted: function (inverted: any) {
        this.inverted = inverted;
    },

    /**
     * The Node to use as a stencil to do the clipping.                                   <br/>
     * The stencil node will be retained. This default to nil.
     * @returns {Node}
     */
    getStencil: function () {
        return this._stencil;
    },

    /**
     * Set stencil.
     * @function
     * @param stencil - */
    setStencil: function (stencil: any) {
        if (this._stencil === stencil)
            return;
        if (stencil)
            this._originStencilProgram = stencil.getShaderProgram();
        this._renderCmd.setStencil(stencil);
    },

    _createRenderCmd: function () {
        if (_renderType === game.RENDER_TYPE_CANVAS)
            return new ClippingNode.CanvasRenderCmd(this);
        else
            return new ClippingNode.WebGLRenderCmd(this);
    }
});

var _p = ClippingNode.prototype;

// Extended properties
/** @expose */
_p.stencil;
defineGetterSetter(_p, "stencil", _p.getStencil, _p.setStencil);
/** @expose */
_p.alphaThreshold;
defineGetterSetter(_p, "alphaThreshold", _p.getAlphaThreshold, _p.setAlphaThreshold);


/**
 * Creates and initializes a clipping node with an other node as its stencil. <br/>
 * The stencil node will be retained.
 * @deprecated since v3.0, please use "new ClippingNode(stencil)" instead
 * @param {Node} [stencil=null]
 * @returns {ClippingNode}
 * @example
 * //example
 * new ClippingNode(stencil);
 */
ClippingNode.create = function (stencil: any) {
    return new ClippingNode(stencil);
};
