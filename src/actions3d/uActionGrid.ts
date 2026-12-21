export let GridAction: any
export let gridAction: any
export let Grid3DAction: any
export let grid3DAction: any
export let TiledGrid3DAction: any
export let tiledGrid3DAction: any
export let StopGrid: any
export let stopGrid: any
export let ReuseGrid: any
export let reuseGrid: any
import { ActionInterval } from '../actions/uActionInterval.js'
import { sys } from '../components/uBoot.js'
import { size } from '../core/cocoa/uGeometry.js'
import { renderer } from '../components/uBoot.js'
import { ReverseTime } from '../actions/uActionInterval.js'
import { log } from '../components/uDebugger.js'
import { Grid3D } from '../effects/uGrid.js'
import { TiledGrid3D } from '../effects/uGrid.js'
import { ActionInstant } from '../actions/uActionInstant.js'
/**
 * Base class for Grid actions
 * @class * @extends ActionInterval
 * @param duration - * @param gridSize - */
GridAction = ActionInterval.extend(/** @lends GridAction# */{
    _gridSize:null,
    _gridNodeTarget:null,

	/**
	 * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
	 * @param duration - * @param gridSize - */
    ctor:function(duration: any, gridSize: any){
        sys._checkWebGLRenderMode();
        ActionInterval.prototype.ctor.call(this);
        this._gridSize = size(0,0);

        gridSize && this.initWithDuration(duration, gridSize);
    },

    _cacheTargetAsGridNode:function (target: any) {
        this._gridNodeTarget = target;
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {ActionInterval}
     */
    clone:function(){
        var action = new GridAction();
        var locGridSize = this._gridSize;
        action.initWithDuration(this._duration, size(locGridSize.width, locGridSize.height));
        return action;
    },

    /**
     * called before the action start. It will also set the target.
     *
     * @param target - */
    startWithTarget:function (target: any) {
        ActionInterval.prototype.startWithTarget.call(this, target);
        renderer.childrenOrderDirty = true;
        this._cacheTargetAsGridNode(target);

        var newGrid = this.getGrid();

        var targetGrid = this._gridNodeTarget.getGrid();
        if (targetGrid && targetGrid.getReuseGrid() > 0) {
            var locGridSize = targetGrid.getGridSize();
            if (targetGrid.isActive() && (locGridSize.width === this._gridSize.width) && (locGridSize.height === this._gridSize.height))
                targetGrid.reuse();
        } else {
            if (targetGrid && targetGrid.isActive())
                targetGrid.setActive(false);
            this._gridNodeTarget.setGrid(newGrid);
            this._gridNodeTarget.getGrid().setActive(true);
        }
    },

    /**
     * Create a ReverseTime action. Opposite with the original motion trajectory.
     * @returns {ReverseTime}
     */
    reverse:function () {
        return new ReverseTime(this);
    },

    /**
     * Initializes the action with size and duration.
     * @param duration - * @param gridSize - * @returns {Boolean}
     */
    initWithDuration:function (duration: any, gridSize: any) {
        if (ActionInterval.prototype.initWithDuration.call(this, duration)) {
            this._gridSize.width = gridSize.width;
            this._gridSize.height = gridSize.height;
            return true;
        }
        return false;
    },

    /**
     * Returns the grid.
     * @returns {GridBase}
     */
    getGrid:function () {
        // Abstract class needs implementation
        log("GridAction.getGrid(): it should be overridden in subclass.");
    }
});

/**
 * creates the action with size and duration
 * @function
 * @param duration - * @param gridSize - * @returns {GridAction}
 */
gridAction = function (duration: any, gridSize: any) {
    return new GridAction(duration, gridSize);
};

/**
 * Please use gridAction instead. <br />
 * Creates the action with size and duration.
 * @param duration - * @param gridSize - * @returns {GridAction}
 * @static
 * @deprecated since v3.0 <br /> Please use gridAction instead.
 */
GridAction.create = gridAction;

/**
 * Base class for Grid3D actions. <br/>
 * Grid3D actions can modify a non-tiled grid.
 * @class * @extends GridAction
 */
Grid3DAction = GridAction.extend(/** @lends Grid3DAction# */{

    /**
     * returns the grid
     * @returns {Grid3D}
     */
    getGrid:function () {
        return new Grid3D(this._gridSize, undefined, undefined, this._gridNodeTarget.getGridRect());
    },

    /**
     * get rect of the grid
     * @returns {Rect} rect
     */
    getGridRect:function () {
        return this._gridNodeTarget.getGridRect();
    },

    /**
     * returns the vertex than belongs to certain position in the grid.                           <br/>
     * It will be deprecated in future, please use getVertex instead.
     * @param position - * @returns {Vertex3F}
     */
    vertex:function (position: any) {
        return this.getVertex(position);
    },

    /**
     * returns the vertex than belongs to certain position in the grid
     * @param position - * @returns {Vertex3F}
     */
    getVertex: function(position: any){
        return this.target.grid.getVertex(position);
    },

    /**
     * returns the non-transformed vertex than belongs to certain position in the grid          <br/>
     * It will be deprecated in future, please use getVertex instead.
     * @param position - * @returns {Vertex3F}
     */
    originalVertex:function (position: any) {
        return this.getOriginalVertex(position);
    },

    /**
     * returns the non-transformed vertex that belongs to certain position in the grid
     * @param position - * @returns {Vertex3F}
     */
    getOriginalVertex:function (position: any) {
        return this.target.grid.originalVertex(position);
    },

    /**
     * sets a new vertex to a certain position of the grid
     * @param position - * @param vertex - */
    setVertex:function (position: any, vertex: any) {
        this.target.grid.setVertex(position, vertex);
    }
});

/**
 * creates the action with size and duration
 * @function
 * @param duration - * @param gridSize - * @returns {Grid3DAction}
 */
grid3DAction = function (duration: any, gridSize: any) {
    return new Grid3DAction(duration, gridSize);
};
/**
 * Please use grid3DAction instead. <br />
 * creates the action with size and duration. <br />
 * @param duration - * @param gridSize - * @returns {Grid3DAction}
 * @static
 * @deprecated since v3.0 <br /> Please use grid3DAction instead.
 */
Grid3DAction.create = grid3DAction;

/**
 * Base class for TiledGrid3D actions.
 * @class * @extends GridAction
 */
TiledGrid3DAction = GridAction.extend(/** @lends TiledGrid3DAction# */{

    /**
     * returns the tile that belongs to a certain position of the grid        <br/>
     * It will be deprecated in future, please use getTile instead.
     * @param position - * @returns {Quad3}
     */
    tile:function (position: any) {
        return this.getTile(position);
    },

    /**
     * returns the tile that belongs to a certain position of the grid
     * @param position - * @returns {Quad3}
     */
    getTile:function (position: any) {
        return this.target.grid.tile(position);
    },

    /**
     * returns the non-transformed tile that belongs to a certain position of the grid               <br/>
     * It will be deprecated in future, please use getOriginalTile instead.
     * @param position - * @returns {Quad3}
     */
    originalTile:function (position: any) {
        return this.getOriginalTile(position);
    },

    /**
     * returns the non-transformed tile that belongs to a certain position of the grid
     * @param position - * @returns {Quad3}
     */
    getOriginalTile:function (position: any) {
        return this.target.grid.originalTile(position);
    },

    /**
     * sets a new tile to a certain position of the grid
     * @param position - * @param coords - */
    setTile:function (position: any, coords: any) {
        this.target.grid.setTile(position, coords);
    },

    /**
     * returns the grid
     * @returns {TiledGrid3D}
     */
    getGrid:function () {
        return new TiledGrid3D(this._gridSize, undefined, undefined, this._gridNodeTarget.getGridRect());
    }
});

/**
 * Creates the action with duration and grid size
 * @function
 * @param duration - * @param gridSize - * @returns {TiledGrid3DAction}
 */
tiledGrid3DAction = function (duration: any, gridSize: any) {
    return new TiledGrid3DAction(duration, gridSize);
};

/**
 * Please use tiledGrid3DAction instead
 * Creates the action with duration and grid size
 * @param duration - * @param gridSize - * @returns {TiledGrid3DAction}
 * @static
 * @deprecated since v3.0 <br /> Please use tiledGrid3DAction instead.
 */
TiledGrid3DAction.create = tiledGrid3DAction;

/**
 * <p>
 * StopGrid action.                                               <br/>
 * @warning Don't call this action if another grid action is active.                 <br/>
 * Call if you want to remove the the grid effect. Example:                          <br/>
 * sequence(Lens.action(...), stopGrid(...), null);              <br/>
 * </p>
 * @class * @extends ActionInstant
 */
StopGrid = ActionInstant.extend(/** @lends StopGrid# */{

    /**
     * called before the action start. It will also set the target.
     *
     * @param target - */
    startWithTarget:function (target: any) {
        ActionInstant.prototype.startWithTarget.call(this, target);
        renderer.childrenOrderDirty = true;
        var grid = this.target.grid;
        if (grid && grid.isActive())
            grid.setActive(false);
    }
});

/**
 * Allocates and initializes the action
 * @function
 * @returns {StopGrid}
 */
stopGrid = function () {
    return new StopGrid();
};
/**
 * Please use stopGrid instead
 * Allocates and initializes the action
 * @returns {StopGrid}
 * @static
 * @deprecated since v3.0 <br /> Please use stopGrid instead.
 */
StopGrid.create = stopGrid;

/**
 * ReuseGrid action
 * @class * @extends ActionInstant
 * @param times - */
ReuseGrid = ActionInstant.extend(/** @lends ReuseGrid# */{
    _times:null,

	/**
	 * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
	 * @param times - */
	ctor: function(times: any) {
		ActionInstant.prototype.ctor.call(this);
		times !== undefined && this.initWithTimes(times);
	},

    /**
     * initializes an action with the number of times that the current grid will be reused
     * @param times - * @returns {Boolean}
     */
    initWithTimes:function (times: any) {
        this._times = times;
        return true;
    },

    /**
     * called before the action start. It will also set the target.
     *
     * @param target - */
    startWithTarget:function (target: any) {
        ActionInstant.prototype.startWithTarget.call(this, target);
        renderer.childrenOrderDirty = true;
        if (this.target.grid && this.target.grid.isActive())
            this.target.grid.setReuseGrid(this.target.grid.getReuseGrid() + this._times);
    }
});

/**
 * creates an action with the number of times that the current grid will be reused
 * @function
 * @param times - * @returns {ReuseGrid}
 */
reuseGrid = function (times: any) {
    return new ReuseGrid(times);
};
/**
 * Please use reuseGrid instead
 * creates an action with the number of times that the current grid will be reused
 * @param times - * @returns {ReuseGrid}
 * @static
 * @deprecated since v3.0 <br /> Please use reuseGrid instead.
 */
ReuseGrid.create = reuseGrid;
