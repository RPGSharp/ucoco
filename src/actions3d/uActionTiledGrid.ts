export let ShakyTiles3D: any
export let shakyTiles3D: any
export let ShatteredTiles3D: any
export let shatteredTiles3D: any
export let Tile: any
export let ShuffleTiles: any
export let shuffleTiles: any
export let FadeOutTRTiles: any
export let fadeOutTRTiles: any
export let FadeOutBLTiles: any
export let fadeOutBLTiles: any
export let FadeOutUpTiles: any
export let fadeOutUpTiles: any
export let FadeOutDownTiles: any
export let fadeOutDownTiles: any
export let TurnOffTiles: any
export let turnOffTiles: any
export let WavesTiles3D: any
export let wavesTiles3D: any
export let JumpTiles3D: any
export let jumpTiles3D: any
export let SplitRows: any
export let splitRows: any
export let SplitCols: any
export let splitCols: any
import { TiledGrid3DAction } from './uActionGrid.js'
import { GridAction } from './uActionGrid.js'
import { p } from '../core/cocoa/uGeometry.js'
import { rand } from '../core/platform/uMacro.js'
import { size } from '../core/cocoa/uGeometry.js'
import { Quad3 } from '../core/platform/uTypes.js'
import { director } from '../components/uBoot.js'
import { renderer } from '../components/uBoot.js'
/**
 * ShakyTiles3D action. <br />
 * Reference the test cases (Effects Test)
 * @class * @extends TiledGrid3DAction
 * @param duration - * @param gridSize - * @param range - * @param shakeZ - */
ShakyTiles3D = TiledGrid3DAction.extend(/** @lends ShakyTiles3D# */{
    _randRange:0,
    _shakeZ:false,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * Creates the action with a range, whether or not to shake Z vertices, a grid size, and duration.
	 * @param duration - * @param gridSize - * @param range - * @param shakeZ - */
    ctor:function (duration: any, gridSize: any, range: any, shakeZ: any) {
        GridAction.prototype.ctor.call(this);
		shakeZ !== undefined && this.initWithDuration(duration, gridSize, range, shakeZ);
    },

    /**
     * Initializes the action with a range, whether or not to shake Z vertices, a grid size, and duration.
     * @param duration - * @param gridSize - * @param range - * @param shakeZ - * @returns {Boolean}
     */
    initWithDuration:function (duration: any, gridSize: any, range: any, shakeZ: any) {
        if (TiledGrid3DAction.prototype.initWithDuration.call(this, duration, gridSize)) {
            this._randRange = range;
            this._shakeZ = shakeZ;
            return true;
        }
        return false;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.  <br />
     * @param dt - */
    update:function (dt: any) {
        var locGridSize = this._gridSize, locRandRange = this._randRange;
        var locPos = p(0, 0);
        for (var i = 0; i < locGridSize.width; ++i) {
            for (var j = 0; j < locGridSize.height; ++j) {
                locPos.x = i;
                locPos.y = j;
                var coords = this.originalTile(locPos);

                // X
                coords.bl.x += ( rand() % (locRandRange * 2) ) - locRandRange;
                coords.br.x += ( rand() % (locRandRange * 2) ) - locRandRange;
                coords.tl.x += ( rand() % (locRandRange * 2) ) - locRandRange;
                coords.tr.x += ( rand() % (locRandRange * 2) ) - locRandRange;

                // Y
                coords.bl.y += ( rand() % (locRandRange * 2) ) - locRandRange;
                coords.br.y += ( rand() % (locRandRange * 2) ) - locRandRange;
                coords.tl.y += ( rand() % (locRandRange * 2) ) - locRandRange;
                coords.tr.y += ( rand() % (locRandRange * 2) ) - locRandRange;

                if (this._shakeZ) {
                    coords.bl.z += ( rand() % (locRandRange * 2) ) - locRandRange;
                    coords.br.z += ( rand() % (locRandRange * 2) ) - locRandRange;
                    coords.tl.z += ( rand() % (locRandRange * 2) ) - locRandRange;
                    coords.tr.z += ( rand() % (locRandRange * 2) ) - locRandRange;
                }

                this.setTile(locPos, coords);
            }
        }
    }
});

/**
 * Creates the action with a range, whether or not to shake Z vertices, a grid size, and duration. <br />
 * Reference the test cases (Effects Test)
 * @function
 * @param duration - * @param gridSize - * @param range - * @param shakeZ - * @returns {ShakyTiles3D}
 */
shakyTiles3D = function (duration: any, gridSize: any, range: any, shakeZ: any) {
    return new ShakyTiles3D(duration, gridSize, range, shakeZ);
};

/**
 * Please use shakyTiles3D instead. <br />
 * creates the action with a range, whether or not to shake Z vertices, a grid size, and duration. <br />
 * Reference the test cases (Effects Test)
 * @param duration - * @param gridSize - * @param range - * @param shakeZ - * @returns {ShakyTiles3D}
 * @static
 * @deprecated since v3.0 <br /> Please use shakyTiles3D instead.
 */
ShakyTiles3D.create = shakyTiles3D;

/**
 * ShatteredTiles3D action. <br />
 * Reference the test cases (Effects Test)
 * @class * @extends TiledGrid3DAction
 * @param duration - * @param gridSize - * @param range - * @param shatterZ - */
ShatteredTiles3D = TiledGrid3DAction.extend(/** @lends ShatteredTiles3D# */{
    _randRange:0,
    _once:false,
    _shatterZ:false,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * Creates the action with a range, whether of not to shatter Z vertices, a grid size and duration.
	 * @param duration - * @param gridSize - * @param range - * @param shatterZ - */
    ctor:function (duration: any, gridSize: any, range: any, shatterZ: any) {
        GridAction.prototype.ctor.call(this);
		shatterZ !== undefined && this.initWithDuration(duration, gridSize, range, shatterZ);
    },

    /**
     * Initializes the action with a range, whether or not to shatter Z vertices, a grid size and duration. <br />
     * @param duration - * @param gridSize - * @param range - * @param shatterZ - * @returns {Boolean}
     */
    initWithDuration:function (duration: any, gridSize: any, range: any, shatterZ: any) {
        if (TiledGrid3DAction.prototype.initWithDuration.call(this, duration, gridSize)) {
            this._once = false;
            this._randRange = range;
            this._shatterZ = shatterZ;
            return true;
        }
        return false;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval. <br />
     * @param dt - */
    update:function (dt: any) {
        if (this._once === false) {
            var locGridSize = this._gridSize, locRandRange = this._randRange;
            var coords: any, locPos = p(0, 0);
            for (var i = 0; i < locGridSize.width; ++i) {
                for (var j = 0; j < locGridSize.height; ++j) {
                    locPos.x = i;
                    locPos.y = j;
                    coords = this.originalTile(locPos);

                    // X
                    coords.bl.x += ( rand() % (locRandRange * 2) ) - locRandRange;
                    coords.br.x += ( rand() % (locRandRange * 2) ) - locRandRange;
                    coords.tl.x += ( rand() % (locRandRange * 2) ) - locRandRange;
                    coords.tr.x += ( rand() % (locRandRange * 2) ) - locRandRange;

                    // Y
                    coords.bl.y += ( rand() % (locRandRange * 2) ) - locRandRange;
                    coords.br.y += ( rand() % (locRandRange * 2) ) - locRandRange;
                    coords.tl.y += ( rand() % (locRandRange * 2) ) - locRandRange;
                    coords.tr.y += ( rand() % (locRandRange * 2) ) - locRandRange;

                    if (this._shatterZ) {
                        coords.bl.z += ( rand() % (locRandRange * 2) ) - locRandRange;
                        coords.br.z += ( rand() % (locRandRange * 2) ) - locRandRange;
                        coords.tl.z += ( rand() % (locRandRange * 2) ) - locRandRange;
                        coords.tr.z += ( rand() % (locRandRange * 2) ) - locRandRange;
                    }
                    this.setTile(locPos, coords);
                }
            }
            this._once = true;
        }
    }
});

/**
 * Creates the action with a range, whether of not to shatter Z vertices, a grid size and duration. <br />
 * Reference the test cases (Effects Test)
 * @function
 * @param duration - * @param gridSize - * @param range - * @param shatterZ - * @returns {ShatteredTiles3D}
 */
shatteredTiles3D = function (duration: any, gridSize: any, range: any, shatterZ: any) {
    return new ShatteredTiles3D(duration, gridSize, range, shatterZ);
};

/**
 * Please use shatteredTiles3D instead. <br />
 * Creates the action with a range, whether of not to shatter Z vertices, a grid size and duration. <br />
 * Reference the test cases (Effects Test)
 * @param duration - * @param gridSize - * @param range - * @param shatterZ - * @returns {ShatteredTiles3D}
 * @static
 * @deprecated since v3.0 <br /> Please use shatteredTiles3D instead.
 */
ShatteredTiles3D.create = shatteredTiles3D;

/**
 * A Tile composed of position, startPosition and delta.
 * @Class
 * @constructor
 * @param {Point} [position=p(0,0)]
 * @param {Point} [startPosition=p(0,0)]
 * @param {Size} [delta=p(0,0)]
 */
Tile = function (this: any, position: any, startPosition: any, delta: any) {
    this.position = position || p(0,0);
    this.startPosition = startPosition || p(0,0);
    this.delta = delta || p(0,0);
};

/**
 * ShuffleTiles action, Shuffle the tiles in random order. <br />
 * Reference the test cases (Effects Test)
 * @class * @extends TiledGrid3DAction
 * @param duration - * @param gridSize - * @param seed - */
ShuffleTiles = TiledGrid3DAction.extend(/** @lends ShuffleTiles# */{
    _seed:0,
    _tilesCount:0,
    _tilesOrder:null,
    _tiles:null,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * Creates the action with a random seed, the grid size and the duration.
	 * @param duration - * @param gridSize - * @param seed - */
    ctor:function (duration: any, gridSize: any, seed: any) {
        GridAction.prototype.ctor.call(this);
        this._tilesOrder = [];
        this._tiles = [];

		seed !== undefined && this.initWithDuration(duration, gridSize, seed);
    },

    /**
     * Initializes the action with a random seed, the grid size and the duration.
     * @param duration - * @param gridSize - * @param seed - * @returns {Boolean}
     */
    initWithDuration:function (duration: any, gridSize: any, seed: any) {
        if (TiledGrid3DAction.prototype.initWithDuration.call(this, duration, gridSize)) {
            this._seed = seed;
            this._tilesOrder.length = 0;
            this._tiles.length = 0;
            return true;
        }
        return false;
    },

    /**
     * Shuffle
     * @param array - * @param len - */
    shuffle:function (array: any, len: any) {
        for (var i = len - 1; i >= 0; i--) {
            var j = 0 | (rand() % (i + 1));
            var v = array[i];
            array[i] = array[j];
            array[j] = v;
        }
    },

    /**
     * Get Delta
     * @param pos - */
    getDelta:function (pos: any) {
        var locGridSize = this._gridSize;
        var idx = pos.width * locGridSize.height + pos.height;
        return size(((this._tilesOrder[idx] / locGridSize.height) - pos.width),
            ((this._tilesOrder[idx] % locGridSize.height) - pos.height));
    },

    /**
     * Place Tile
     * @param pos - * @param tile - */
    placeTile:function (pos: any, tile: any) {
        var coords = this.originalTile(pos);

        var step = this.target.grid.getStep();
        var locPosition = tile.position;
        coords.bl.x += (locPosition.x * step.x);
        coords.bl.y += (locPosition.y * step.y);

        coords.br.x += (locPosition.x * step.x);
        coords.br.y += (locPosition.y * step.y);

        coords.tl.x += (locPosition.x * step.x);
        coords.tl.y += (locPosition.y * step.y);

        coords.tr.x += (locPosition.x * step.x);
        coords.tr.y += (locPosition.y * step.y);

        this.setTile(pos, coords);
    },

    /**
     * Start with target
     * @param target - */
    startWithTarget:function (target: any) {
        TiledGrid3DAction.prototype.startWithTarget.call(this, target);
        var locGridSize = this._gridSize;

        this._tilesCount = locGridSize.width * locGridSize.height;
        var locTilesOrder = this._tilesOrder;
        locTilesOrder.length = 0;

        /**
         * Use k to loop. Because m_nTilesCount is unsigned int,
         * and i is used later for int.
         */
        for (var k = 0; k < this._tilesCount; ++k)
            locTilesOrder[k] = k;
        this.shuffle(locTilesOrder, this._tilesCount);

        var locTiles = this._tiles ;
        locTiles.length = 0;
        var tileIndex = 0, tempSize = size(0,0);
        for (var i = 0; i < locGridSize.width; ++i) {
            for (var j = 0; j < locGridSize.height; ++j) {
                locTiles[tileIndex] = new Tile();
                locTiles[tileIndex].position = p(i, j);
                locTiles[tileIndex].startPosition = p(i, j);
                tempSize.width = i;
                tempSize.height = j;
                locTiles[tileIndex].delta = this.getDelta(tempSize);
                ++tileIndex;
            }
        }
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - */
    update:function (dt: any) {
        var tileIndex = 0, locGridSize = this._gridSize, locTiles = this._tiles;
        var selTile: any, locPos = p(0, 0);
        for (var i = 0; i < locGridSize.width; ++i) {
            for (var j = 0; j < locGridSize.height; ++j) {
                locPos.x = i;
                locPos.y = j;
                selTile = locTiles[tileIndex];
                selTile.position.x = selTile.delta.width * dt;
                selTile.position.y = selTile.delta.height * dt;
                this.placeTile(locPos, selTile);
                ++tileIndex;
            }
        }
    }
});

/**
 * Creates the action with a random seed, the grid size and the duration. <br />
 * Reference the test cases (Effects Test)
 * @function
 * @param duration - * @param gridSize - * @param seed - * @returns {ShuffleTiles}
 */
shuffleTiles = function (duration: any, gridSize: any, seed: any) {
    return new ShuffleTiles(duration, gridSize, seed);
};

/**
 * Please use shuffleTiles instead. <br />
 * Creates the action with a random seed, the grid size and the duration. <br />
 * Reference the test cases (Effects Test)
 * @param duration - * @param gridSize - * @param seed - * @returns {ShuffleTiles}
 * @static
 * @deprecated since v3.0 <br /> Please use shuffleTiles instead.
 */
ShuffleTiles.create = shuffleTiles;

/**
 * FadeOutTRTiles action. Fades out the tiles in a Top-Right direction. <br />
 * Reference the test cases (Effects Test)
 * @class * @extends TiledGrid3DAction
 */
FadeOutTRTiles = TiledGrid3DAction.extend(/** @lends FadeOutTRTiles# */{
    /**
     * Test function
     * @param pos - * @param time - */
    testFunc:function (pos: any, time: any) {
        var locX = this._gridSize.width * time;
        var locY = this._gridSize.height * time;
        if (locX === this._gridSize.width && locY === this._gridSize.height) return 0.0;
        if ((locX + locY) === 0.0)
            return 1.0;
        return Math.pow((pos.x + pos.y) / (locX + locY), 6);
    },

    /**
     * Turn on Tile
     * @param pos - */
    turnOnTile:function (pos: any) {
        this.setTile(pos, this.originalTile(pos));
    },

    /**
     * Turn Off Tile
     * @param pos - */
    turnOffTile:function (pos: any) {
        this.setTile(pos, new Quad3());
    },

    /**
     * Transform tile
     * @param pos - * @param distance - */
    transformTile:function (pos: any, distance: any) {
        var coords = this.originalTile(pos);
        var step = this.target.grid.getStep();

        coords.bl.x += (step.x / 2) * (1.0 - distance);
        coords.bl.y += (step.y / 2) * (1.0 - distance);

        coords.br.x -= (step.x / 2) * (1.0 - distance);
        coords.br.y += (step.y / 2) * (1.0 - distance);

        coords.tl.x += (step.x / 2) * (1.0 - distance);
        coords.tl.y -= (step.y / 2) * (1.0 - distance);

        coords.tr.x -= (step.x / 2) * (1.0 - distance);
        coords.tr.y -= (step.y / 2) * (1.0 - distance);

        this.setTile(pos, coords);
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - */
    update:function (dt: any) {
        var locGridSize = this._gridSize;
        var locPos = p(0, 0),  distance: any;
        for (var i = 0; i < locGridSize.width; ++i) {
            for (var j = 0; j < locGridSize.height; ++j) {
                locPos.x = i;
                locPos.y = j;
                distance = this.testFunc(locPos, dt);
                if (distance === 0)
                    this.turnOffTile(locPos);
                else if (distance < 1)
                    this.transformTile(locPos, distance);
                else
                    this.turnOnTile(locPos);
            }
        }
    }
});

/**
 * Creates the action with the grid size and the duration. <br />
 * Reference the test cases (Effects Test)
 * @function
 * @param duration
 * @param gridSize
 * @returns {FadeOutTRTiles}
 */
fadeOutTRTiles = function (duration: any, gridSize: any) {
    return new FadeOutTRTiles(duration, gridSize);
};

/**
 * Please use fadeOutTRTiles instead. <br />
 * Creates the action with the grid size and the duration. <br />
 * Reference the test cases (Effects Test)
 * @param duration
 * @param gridSize
 * @returns {FadeOutTRTiles}
 * @static
 * @deprecated since v3.0 <br /> Please use fadeOutTRTiles instead.
 */
FadeOutTRTiles.create = fadeOutTRTiles;

/**
 * FadeOutBLTiles action. Fades out the tiles in a Bottom-Left direction. <br />
 * Reference the test cases (Effects Test)
 * @class * @extends FadeOutTRTiles
 */
FadeOutBLTiles = FadeOutTRTiles.extend(/** @lends FadeOutBLTiles# */{
    /**
     * Test function
     * @param pos - * @param time - */
    testFunc:function (pos: any, time: any) {
        var locX = this._gridSize.width * (1.0 - time);
        var locY = this._gridSize.height * (1.0 - time);
        if ((locX + locY) === 0)
            return 0.0;
        if ((pos.x + pos.y) === 0)
            return 1.0;

        return Math.pow((locX + locY) / (pos.x + pos.y), 6);
    }
});

/**
 * Creates the action with the grid size and the duration. <br />
 * Reference the test cases (Effects Test)
 * @function
 * @param duration
 * @param gridSize
 * @returns {FadeOutBLTiles}
 */
fadeOutBLTiles = function (duration: any, gridSize: any) {
    return new FadeOutBLTiles(duration, gridSize);
};

/**
 * Please use fadeOutBLTiles instead. <br />
 * Creates the action with the grid size and the duration. <br />
 * Reference the test cases (Effects Test)
 * @param duration
 * @param gridSize
 * @returns {FadeOutBLTiles}
 * @static
 * @deprecated since v3.0 <br /> Please use fadeOutBLTiles instead.
 */
FadeOutBLTiles.create = fadeOutBLTiles;

/**
 * FadeOutUpTiles action. Fades out the tiles in upwards direction. <br />
 * Reference the test cases (Effects Test)
 * @class * @extends FadeOutTRTiles
 */
FadeOutUpTiles = FadeOutTRTiles.extend(/** @lends FadeOutUpTiles# */{
    /**
     * Test function
     * @param pos - * @param time - */
    testFunc:function (pos: any, time: any) {
        var locY = this._gridSize.height * time;
        if( locY === this._gridSize.height) return 0.0;
        if (locY === 0.0) return 1.0;
        return Math.pow(pos.y / locY, 6);
    },

    transformTile:function (pos: any, distance: any) {
        var coords = this.originalTile(pos);
        var step = this.target.grid.getStep();

        coords.bl.y += (step.y / 2) * (1.0 - distance);
        coords.br.y += (step.y / 2) * (1.0 - distance);
        coords.tl.y -= (step.y / 2) * (1.0 - distance);
        coords.tr.y -= (step.y / 2) * (1.0 - distance);

        this.setTile(pos, coords);
    }
});

/**
 * Creates the action with the grid size and the duration. <br />
 * Reference the test cases (Effects Test)
 * @function
 * @param duration - * @param gridSize - * @returns {FadeOutUpTiles}
 */
fadeOutUpTiles = function (duration: any, gridSize: any) {
    return new FadeOutUpTiles(duration, gridSize);
};

/**
 * Please use fadeOutUpTiles instead. <br />
 * Creates the action with the grid size and the duration. <br />
 * Reference the test cases (Effects Test)
 * @param duration - * @param gridSize - * @returns {FadeOutUpTiles}
 * @static
 * @deprecated since v3.0 <br /> Please use fadeOutUpTiles instead.
 */
FadeOutUpTiles.create = fadeOutUpTiles;

/**
 * FadeOutDownTiles action. Fades out the tiles in downwards direction. <br />
 * Reference the test cases (Effects Test)
 * @class * @extends FadeOutUpTiles
 */
FadeOutDownTiles = FadeOutUpTiles.extend(/** @lends FadeOutDownTiles# */{
    /**
     * Test function
     * @param pos - * @param time - */
    testFunc:function (pos: any, time: any) {
        var locY = this._gridSize.height * (1.0 - time);
        if( locY === 0.0 ) return 0.0;
        if (pos.y === 0) return 1.0;
        return Math.pow(locY / pos.y, 6);
    }
});

/**
 * Creates the action with the grid size and the duration. <br />
 * Reference the test cases (Effects Test)
 * @function
 * @param duration - * @param gridSize - * @returns {FadeOutDownTiles}
 */
fadeOutDownTiles = function (duration: any, gridSize: any) {
    return new FadeOutDownTiles(duration, gridSize);
};
/**
 * Please use fadeOutDownTiles instead. <br />
 * Creates the action with the grid size and the duration. <br />
 * Reference the test cases (Effects Test)
 * @param duration - * @param gridSize - * @returns {FadeOutDownTiles}
 * @static
 * @deprecated since v3.0 <br /> Please use fadeOutDownTiles instead.
 */
FadeOutDownTiles.create = fadeOutDownTiles;

/**
 * TurnOffTiles action.<br/>
 * Turn off the files in random order. <br />
 * Reference the test cases (Effects Test)
 * @class * @extends TiledGrid3DAction
 * @param duration - * @param gridSize - * @param {Number|Null} [seed=0]
 * @example
 * // turnOffTiles without seed
 * var toff = new TurnOffTiles(this._duration, size(x, y));
 *
 * // turnOffTiles with seed
 * var toff = new TurnOffTiles(this._duration, size(x, y), 0);
 */
TurnOffTiles = TiledGrid3DAction.extend(/** @lends TurnOffTiles# */{
    _seed:null,
    _tilesCount:0,
    _tilesOrder:null,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * Creates the action with a random seed, the grid size and the duration.
	 * @param duration - * @param gridSize - * @param {Number|Null} [seed=0]
	 */
    ctor:function (duration: any, gridSize: any, seed: any) {
        GridAction.prototype.ctor.call(this);
        this._tilesOrder = [];

		gridSize !== undefined && this.initWithDuration(duration, gridSize, seed);
    },

    /**
     * Initializes the action with a random seed, the grid size and the duration.
     * @param duration - * @param gridSize - * @param {Number|Null} [seed=0]
     * @returns {Boolean}
     */
    initWithDuration:function (duration: any, gridSize: any, seed: any) {
        if (TiledGrid3DAction.prototype.initWithDuration.call(this, duration, gridSize)) {
            this._seed = seed || 0;
            this._tilesOrder.length = 0;
            return true;
        }
        return false;
    },

    /**
     * Shuffle
     * @param array - * @param len - */
    shuffle:function (array: any, len: any) {
        for (var i = len - 1; i >= 0; i--) {
            var j = 0 | (rand() % (i + 1));
            var v = array[i];
            array[i] = array[j];
            array[j] = v;
        }
    },

    /**
     * Turn on tile.
     * @param pos - */
    turnOnTile:function (pos: any) {
        this.setTile(pos, this.originalTile(pos));
    },

    /**
     * Turn off title.
     * @param pos - */
    turnOffTile:function (pos: any) {
        this.setTile(pos, new Quad3());
    },

    /**
     * called before the action start. It will also set the target.
     * @param target - */
    startWithTarget:function (target: any) {
        TiledGrid3DAction.prototype.startWithTarget.call(this, target);

        this._tilesCount = this._gridSize.width * this._gridSize.height;
        var locTilesOrder = this._tilesOrder;
        locTilesOrder.length = 0;
        for (var i = 0; i < this._tilesCount; ++i)
            locTilesOrder[i] = i;
        this.shuffle(locTilesOrder, this._tilesCount);
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - */
    update:function (dt: any) {
        var l = 0 | (dt * this._tilesCount), locGridSize = this._gridSize;
        var t: any,tilePos = p(0,0), locTilesOrder = this._tilesOrder;
        for (var i = 0; i < this._tilesCount; i++) {
            t = locTilesOrder[i];
            tilePos.x = 0 | (t / locGridSize.height);
            tilePos.y = t % (0 | locGridSize.height);
            if (i < l)
                this.turnOffTile(tilePos);
            else
                this.turnOnTile(tilePos);
        }
    }
});

/**
 * Creates the action with a random seed, the grid size and the duration. <br />
 * Reference the test cases (Effects Test)
 * @function
 * @param duration - * @param gridSize - * @param {Number|Null} [seed=0]
 * @returns {TurnOffTiles}
 * @example
 * // example
 * // turnOffTiles without seed
 * var toff = turnOffTiles(this._duration, size(x, y));
 *
 * // turnOffTiles with seed
 * var toff = turnOffTiles(this._duration, size(x, y), 0);
 */
turnOffTiles = function (duration: any, gridSize: any, seed: any) {
    return new TurnOffTiles(duration, gridSize, seed);
};
/**
 * Please use turnOffTiles instead. <br />
 * Creates the action with a random seed, the grid size and the duration. <br />
 * Reference the test cases (Effects Test)
 * @param duration - * @param gridSize - * @param {Number|Null} [seed=0]
 * @returns {TurnOffTiles}
 * @static
 * @deprecated since v3.0 <br /> Please use turnOffTiles instead.
 */
TurnOffTiles.create = turnOffTiles;

/**
 * WavesTiles3D action. <br />
 * Reference the test cases (Effects Test)
 * @class * @extends TiledGrid3DAction
 * @param duration - * @param gridSize - * @param waves - * @param amplitude - */
WavesTiles3D = TiledGrid3DAction.extend(/** @lends WavesTiles3D# */{
    _waves:0,
    _amplitude:0,
    _amplitudeRate:0,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * creates the action with a number of waves, the waves amplitude, the grid size and the duration.
	 * @param duration - * @param gridSize - * @param waves - * @param amplitude - */
    ctor:function (duration: any, gridSize: any, waves: any, amplitude: any) {
        GridAction.prototype.ctor.call(this);
		amplitude !== undefined && this.initWithDuration(duration, gridSize, waves, amplitude);
    },

    /**
     * get amplitude of waves
     * @returns {Number}
     */
    getAmplitude:function () {
        return this._amplitude;
    },

    /**
     * set amplitude of waves
     * @param amplitude - */
    setAmplitude:function (amplitude: any) {
        this._amplitude = amplitude;
    },

    /**
     * get amplitude rate of waves
     * @returns {Number}
     */
    getAmplitudeRate:function () {
        return this._amplitudeRate;
    },

    /**
     * set amplitude rate of waves
     * @param amplitudeRate - */
    setAmplitudeRate:function (amplitudeRate: any) {
        this._amplitudeRate = amplitudeRate;
    },

    /**
     * initializes the action with a number of waves, the waves amplitude, the grid size and the duration
     * @param duration - * @param gridSize - * @param waves - * @param amplitude - * @returns {Boolean}
     */
    initWithDuration:function (duration: any, gridSize: any, waves: any, amplitude: any) {
        if (TiledGrid3DAction.prototype.initWithDuration.call(this, duration, gridSize)) {
            this._waves = waves;
            this._amplitude = amplitude;
            this._amplitudeRate = 1.0;
            return true;
        }
        return false;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - */
    update:function (dt: any) {
        var locGridSize = this._gridSize, locWaves = this._waves, locAmplitude = this._amplitude, locAmplitudeRate = this._amplitudeRate;
        var locPos = p(0, 0), coords: any;
        for (var i = 0; i < locGridSize.width; i++) {
            for (var j = 0; j < locGridSize.height; j++) {
                locPos.x = i;
                locPos.y = j;
                coords = this.originalTile(locPos);
                coords.bl.z = (Math.sin(dt * Math.PI * locWaves * 2 +
                    (coords.bl.y + coords.bl.x) * 0.01) * locAmplitude * locAmplitudeRate);
                coords.br.z = coords.bl.z;
                coords.tl.z = coords.bl.z;
                coords.tr.z = coords.bl.z;
                this.setTile(locPos, coords);
            }
        }
    }
});

/**
 * creates the action with a number of waves, the waves amplitude, the grid size and the duration. <br />
 * Reference the test cases (Effects Test)
 * @function
 * @param duration - * @param gridSize - * @param waves - * @param amplitude - * @returns {WavesTiles3D}
 */
wavesTiles3D = function (duration: any, gridSize: any, waves: any, amplitude: any) {
    return new WavesTiles3D(duration, gridSize, waves, amplitude);
};
/**
 * Please use wavesTiles3D instead
 * creates the action with a number of waves, the waves amplitude, the grid size and the duration. <br />
 * Reference the test cases (Effects Test)
 * @param duration - * @param gridSize - * @param waves - * @param amplitude - * @returns {WavesTiles3D}
 * @static
 * @deprecated since v3.0 <br /> Please use wavesTiles3D instead.
 */
WavesTiles3D.create = wavesTiles3D;

/**
 * JumpTiles3D action.  A sin function is executed to move the tiles across the Z axis. <br />
 * Reference the test cases (Effects Test)
 * @class * @extends TiledGrid3DAction
 * @param duration - * @param gridSize - * @param numberOfJumps - * @param amplitude - */
JumpTiles3D = TiledGrid3DAction.extend(/** @lends JumpTiles3D# */{
    _jumps:0,
    _amplitude:0,
    _amplitudeRate:0,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * creates the action with the number of jumps, the sin amplitude, the grid size and the duration.
	 * @param duration - * @param gridSize - * @param numberOfJumps - * @param amplitude - */
    ctor:function (duration: any, gridSize: any, numberOfJumps: any, amplitude: any) {
        GridAction.prototype.ctor.call(this);
		amplitude !== undefined && this.initWithDuration(duration, gridSize, numberOfJumps, amplitude);
    },

    /**
     * get amplitude of the sin
     * @returns {Number}
     */
    getAmplitude:function () {
        return this._amplitude;
    },

    /**
     * set amplitude of the sin
     * @param amplitude - */
    setAmplitude:function (amplitude: any) {
        this._amplitude = amplitude;
    },

    /**
     * get amplitude rate
     * @returns {Number}
     */
    getAmplitudeRate:function () {
        return this._amplitudeRate;
    },

    /**
     * set amplitude rate
     * @param amplitudeRate
     */
    setAmplitudeRate:function (amplitudeRate: any) {
        this._amplitudeRate = amplitudeRate;
    },

    /**
     * initializes the action with the number of jumps, the sin amplitude, the grid size and the duration
     * @param duration - * @param gridSize - * @param numberOfJumps - * @param amplitude - */
    initWithDuration:function (duration: any, gridSize: any, numberOfJumps: any, amplitude: any) {
        if (TiledGrid3DAction.prototype.initWithDuration.call(this, duration, gridSize)) {
            this._jumps = numberOfJumps;
            this._amplitude = amplitude;
            this._amplitudeRate = 1.0;
            return true;
        }
        return false;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - */
    update:function (dt: any) {
        var sinz = (Math.sin(Math.PI * dt * this._jumps * 2) * this._amplitude * this._amplitudeRate );
        var sinz2 = (Math.sin(Math.PI * (dt * this._jumps * 2 + 1)) * this._amplitude * this._amplitudeRate );

        var locGridSize = this._gridSize;
        var locGrid = this.target.grid;
        var coords: any, locPos = p(0, 0);
        for (var i = 0; i < locGridSize.width; i++) {
            for (var j = 0; j < locGridSize.height; j++) {
                locPos.x = i;
                locPos.y = j;
                //hack for html5
                //var coords = this.originalTile(p(i, j));
                coords = locGrid.originalTile(locPos);

                if (((i + j) % 2) === 0) {
                    coords.bl.z += sinz;
                    coords.br.z += sinz;
                    coords.tl.z += sinz;
                    coords.tr.z += sinz;
                } else {
                    coords.bl.z += sinz2;
                    coords.br.z += sinz2;
                    coords.tl.z += sinz2;
                    coords.tr.z += sinz2;
                }
                //hack for html5
                //this.setTile(p(i, j), coords);
                locGrid.setTile(locPos, coords);
            }
        }
    }
});

/**
 * creates the action with the number of jumps, the sin amplitude, the grid size and the duration. <br />
 * Reference the test cases (Effects Test)
 * @function
 * @param duration - * @param gridSize - * @param numberOfJumps - * @param amplitude - * @returns {JumpTiles3D}
 */
jumpTiles3D = function (duration: any, gridSize: any, numberOfJumps: any, amplitude: any) {
    return new JumpTiles3D(duration, gridSize, numberOfJumps, amplitude);
};

/**
 * Please use jumpTiles3D instead
 * creates the action with the number of jumps, the sin amplitude, the grid size and the duration. <br />
 * Reference the test cases (Effects Test)
 * @param duration - * @param gridSize - * @param numberOfJumps - * @param amplitude - * @returns {JumpTiles3D}
 * @static
 * @deprecated since v3.0 <br /> Please use jumpTiles3D instead.
 */
JumpTiles3D.create = jumpTiles3D;

/**
 * SplitRows action. <br />
 * Reference the test cases (Effects Test)
 * @class * @extends TiledGrid3DAction
 * @param duration - * @param rows - */
SplitRows = TiledGrid3DAction.extend(/** @lends SplitRows# */{
    _rows:0,
    _winSize:null,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * creates the action with the number of rows to split and the duration.
	 * @param duration - * @param rows - */
    ctor:function (duration: any, rows: any) {
        GridAction.prototype.ctor.call(this);
		rows !== undefined && this.initWithDuration(duration, rows);
    },

    /**
     * initializes the action with the number of rows to split and the duration
     * @param duration - * @param rows - * @returns {Boolean}
     */
    initWithDuration:function (duration: any, rows: any) {
        this._rows = rows;
        return TiledGrid3DAction.prototype.initWithDuration.call(this, duration, size(1, rows));
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - */
    update:function (dt: any) {
        var locGridSize = this._gridSize, locWinSizeWidth = this._winSize.width;
        var coords: any, direction: any, locPos = p(0, 0);
        for (var j = 0; j < locGridSize.height; ++j) {
            locPos.y = j;
            coords = this.originalTile(locPos);
            direction = 1;

            if ((j % 2 ) === 0)
                direction = -1;

            coords.bl.x += direction * locWinSizeWidth * dt;
            coords.br.x += direction * locWinSizeWidth * dt;
            coords.tl.x += direction * locWinSizeWidth * dt;
            coords.tr.x += direction * locWinSizeWidth * dt;

            this.setTile(locPos, coords);
        }
    },

    /**
     * called before the action start. It will also set the target.
     * @param target - */
    startWithTarget:function (target: any) {
        TiledGrid3DAction.prototype.startWithTarget.call(this, target);
        this._winSize = director.getWinSizeInPixels();
    }
});

/**
 * creates the action with the number of rows to split and the duration. <br />
 * Reference the test cases (Effects Test)
 * @function
 * @param duration - * @param rows - * @returns {SplitRows}
 */
splitRows = function (duration: any, rows: any) {
    return new SplitRows(duration, rows);
};

/**
 * Please use splitRows instead
 * creates the action with the number of rows to split and the duration. <br />
 * Reference the test cases (Effects Test)
 * @param duration - * @param rows - * @returns {SplitRows}
 * @static
 * @deprecated since v3.0 <br /> Please use splitRows instead.
 */
SplitRows.create = splitRows;

/**
 * SplitCols action. <br />
 * Reference the test cases (Effects Test)
 * @class * @extends TiledGrid3DAction
 * @param duration - * @param cols - */
SplitCols = TiledGrid3DAction.extend(/** @lends SplitCols# */{
    _cols:0,
    _winSize:null,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * Creates the action with the number of columns to split and the duration.
	 * @param duration - * @param cols - */
    ctor:function (duration: any, cols: any) {
        GridAction.prototype.ctor.call(this);
		cols !== undefined && this.initWithDuration(duration, cols);
    },
    /**
     * initializes the action with the number of columns to split and the duration
     * @param duration - * @param cols - * @returns {Boolean}
     */
    initWithDuration:function (duration: any, cols: any) {
        this._cols = cols;
        return TiledGrid3DAction.prototype.initWithDuration.call(this, duration, size(cols, 1));
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     * @param dt - */
    update:function (dt: any) {
        var locGridSizeWidth = this._gridSize.width, locWinSizeHeight = this._winSize.height;
        var coords: any, direction: any, locPos = p(0, 0);
        for (var i = 0; i < locGridSizeWidth; ++i) {
            locPos.x = i;
            coords = this.originalTile(locPos);
            direction = 1;

            if ((i % 2 ) === 0)
                direction = -1;

            coords.bl.y += direction * locWinSizeHeight * dt;
            coords.br.y += direction * locWinSizeHeight * dt;
            coords.tl.y += direction * locWinSizeHeight * dt;
            coords.tr.y += direction * locWinSizeHeight * dt;

            this.setTile(locPos, coords);
        }
        renderer.childrenOrderDirty = true;
    },

    /**
     * called before the action start. It will also set the target.
     * @param target - */
    startWithTarget:function (target: any) {
        TiledGrid3DAction.prototype.startWithTarget.call(this, target);
        this._winSize = director.getWinSizeInPixels();
    }
});

/**
 * creates the action with the number of columns to split and the duration.  <br />
 * Reference the test cases (Effects Test)
 * @function
 * @param duration - * @param cols - * @returns {SplitCols}
 */
splitCols = function (duration: any, cols: any) {
    return new SplitCols(duration, cols);
};

/**
 * Please use splitCols instead.
 * creates the action with the number of columns to split and the duration.  <br />
 * Reference the test cases (Effects Test)
 * @param duration - * @param cols - * @returns {SplitCols}
 * @static
 * @deprecated since v3.0 <br /> Please use splitCols instead.
 */
SplitCols.create = splitCols;