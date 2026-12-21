export let PointObject: any
export let ParallaxNode: any
import { Class } from '../core/platform/uClass.js'
import { Node } from '../core/base-nodes/uNode.js'
import { p } from '../core/cocoa/uGeometry.js'
import { log } from '../components/uDebugger.js'
import { pointEqualToPoint } from '../core/cocoa/uGeometry.js'
import { pAdd } from '../core/support/uPointExtension.js'
import { _renderType } from '../components/uBoot.js'
import { game } from '../components/uBoot.js'
/**
 * Parallax Object. <br />
 * Parallax required attributes are stored.
 * @class * @extends Class
 */
PointObject = Class.extend(/** @lends PointObject# */{
    _ratio:null,
    _offset:null,
    _child:null,

    ctor: function(ratio: any, offset: any){
        this.initWithCCPoint(ratio, offset);
    },

    /**
     * Gets the ratio.
     * @returns {Point} Not point, this is ratio.
     */
    getRatio:function () {
        return this._ratio;
    },

    /**
     * Set the ratio.
     * @param value - */
    setRatio:function (value: any) {
        this._ratio = value;
    },

    /**
     * Gets the offset.
     * @returns {Point}
     */
    getOffset:function () {
        return this._offset;
    },

    /**
     * Set the offset.
     * @param value - */
    setOffset:function (value: any) {
        this._offset = value;
    },

    /**
     * Gets the child.
     * @returns {Node}
     */
    getChild:function () {
        return this._child;
    },

    /**
     * Set the child.
     * @param value - */
    setChild:function (value: any) {
        this._child = value;
    },

    /**
     * initializes PointObject
     * @param ratio - Not point, this is a ratio.
     * @param offset - * @returns {Boolean}
     */
    initWithCCPoint:function (ratio: any, offset: any) {
        this._ratio = ratio;
        this._offset = offset;
        this._child = null;
        return true;
    }
});

/**
 * Create a object to stored parallax data.
 * @param ratio - * @param offset - * @returns {PointObject}
 * @deprecated since v3.0 please use new PointObject() instead.
 */
PointObject.create = function (ratio: any, offset: any) {
    return new PointObject(ratio, offset);
};

/**
 * <p>ParallaxNode: A node that simulates a parallax scroller<br />
 * The children will be moved faster / slower than the parent according the the parallax ratio. </p>
 * @class * @extends Node
 *
 * @property parallaxArray - - Parallax nodes array
 */
ParallaxNode = Node.extend(/** @lends ParallaxNode# */{
	parallaxArray:null,

    _lastPosition:null,
    _className:"ParallaxNode",

    /**
     * Gets the parallax array.
     * @returns {Array}
     */
    getParallaxArray:function () {
        return this.parallaxArray;
    },

    /**
     * Set parallax array.
     * @param value - */
    setParallaxArray:function (value: any) {
        this.parallaxArray = value;
    },

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     */
    ctor:function () {
        Node.prototype.ctor.call(this);
        this.parallaxArray = [];
        this._lastPosition = p(-100, -100);
    },

    /**
     * Adds a child to the container with a z-order, a parallax ratio and a position offset
     * It returns self, so you can chain several addChilds.
     * @param child - * @param z - * @param ratio - * @param offset - * @example
     * //example
     * voidNode.addChild(background, -1, p(0.4, 0.5), p(0,0));
     */
    addChild:function (child: any, z: any, ratio: any, offset: any) {
        if (arguments.length === 3) {
            log("ParallaxNode: use addChild(child, z, ratio, offset) instead");
            return;
        }
        if(!child)
            throw new Error("ParallaxNode.addChild(): child should be non-null");
        var obj = new PointObject(ratio, offset);
        obj.setChild(child);
        this.parallaxArray.push(obj);

	    child.setPosition(this._position.x * ratio.x + offset.x, this._position.y * ratio.y + offset.y);

        Node.prototype.addChild.call(this, child, z, child.tag);
    },

    /**
     *  Remove Child
     * @param child - * @param cleanup - * @example
     * //example
     * voidNode.removeChild(background,true);
     */
    removeChild:function (child: any, cleanup: any) {
        var locParallaxArray = this.parallaxArray;
        for (var i = 0; i < locParallaxArray.length; i++) {
            var point = locParallaxArray[i];
            if (point.getChild() === child) {
                locParallaxArray.splice(i, 1);
                break;
            }
        }
        Node.prototype.removeChild.call(this, child, cleanup);
    },

    /**
     *  Remove all children with cleanup
     * @param {Boolean} [cleanup=true]
     */
    removeAllChildren:function (cleanup: any) {
        this.parallaxArray.length = 0;
        Node.prototype.removeAllChildren.call(this, cleanup);
    },

    _updateParallaxPosition: function(){
        var pos = this._absolutePosition();
        if (!pointEqualToPoint(pos, this._lastPosition)) {
            var locParallaxArray = this.parallaxArray;
            for (var i = 0, len = locParallaxArray.length; i < len; i++) {
                var point = locParallaxArray[i];
                var child = point.getChild();
                child.setPosition(-pos.x + pos.x * point.getRatio().x + point.getOffset().x,
                        -pos.y + pos.y * point.getRatio().y + point.getOffset().y);
            }
            this._lastPosition = pos;
        }
    },

    _absolutePosition:function () {
        var ret = this._position;
        var cn = this;
        while (cn.parent !== null) {
            cn = cn.parent;
            ret = pAdd(ret, cn.getPosition());
        }
        return ret;
    },

    _createRenderCmd: function(){
        if(_renderType === game.RENDER_TYPE_CANVAS)
            return new ParallaxNode.CanvasRenderCmd(this);
        else
            return new ParallaxNode.WebGLRenderCmd(this);
    }
});

/**
 * Create new parallax node.
 * @deprecated since v3.0 please use new ParallaxNode() instead.
 * @returns {ParallaxNode}
 * @example
 * //example
 * var voidNode = new ParallaxNode();
 */
ParallaxNode.create = function () {
    return new ParallaxNode();
};
