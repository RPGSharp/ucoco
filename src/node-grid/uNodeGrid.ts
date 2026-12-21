export let NodeGrid: any
import { Node } from '../core/base-nodes/uNode.js'
import { rect } from '../core/cocoa/uGeometry.js'
import { _renderType } from '../components/uBoot.js'
import { game } from '../components/uBoot.js'
import { defineGetterSetter } from '../core/platform/uClass.js'
/**
 * <p>NodeGrid class is a class serves as a decorator of Node,<br/>
 * Grid node can run grid actions over all its children   (WebGL only)
 * </p>
 * @type {Class}
 *
 * @property grid - - Grid object that is used when applying effects
 * @property target - - <@writeonly>Target
 */
NodeGrid = Node.extend(/** @lends NodeGrid# */{
    grid: null,
    _target: null,
    _gridRect:null,

    ctor: function (rect: any) {
        Node.prototype.ctor.call(this);
        if(rect === undefined) rect = rect();
        this._gridRect = rect;
    },
    /**
     * Gets the grid object.
     * @returns {GridBase}
     */
    getGrid: function () {
        return this.grid;
    },

    /**
     * Set the grid object.
     * @param grid - */
    setGrid: function (grid: any) {
        this.grid = grid;
    },

    /**
     * @brief Set the effect grid rect.
     * @param rect - */
    setGridRect: function (rect: any) {
        this._gridRect = rect;
    },
    /**
     * @brief Get the effect grid rect.
     * @returns {Rect} rect.
    */
    getGridRect: function () {
        return this._gridRect;
    },

    /**
     * Set the target
     * @param target - */
    setTarget: function (target: any) {
        this._target = target;
    },

    _createRenderCmd: function(){
        if (_renderType === game.RENDER_TYPE_WEBGL)
            return new NodeGrid.WebGLRenderCmd(this);
        else
            return new Node.CanvasRenderCmd(this);            // NodeGrid doesn't support Canvas mode.
    }
});

var _p = NodeGrid.prototype;
// Extended property
/** @expose */
_p.grid;
/** @expose */
_p.target;
defineGetterSetter(_p, "target", undefined, _p.setTarget);


/**
 * Creates a NodeGrid. <br />
 * Implementation NodeGrid
 * @deprecated since v3.0 please new NodeGrid instead.
 * @returns {NodeGrid}
 */
NodeGrid.create = function () {
    return new NodeGrid();
};
