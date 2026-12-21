export let Waves3D: any
export let waves3D: any
export let FlipX3D: any
export let flipX3D: any
export let FlipY3D: any
export let flipY3D: any
export let Lens3D: any
export let lens3D: any
export let Ripple3D: any
export let ripple3D: any
export let Shaky3D: any
export let shaky3D: any
export let Liquid: any
export let liquid: any
export let Waves: any
export let waves: any
export let Twirl: any
export let twirl: any
import { Grid3DAction } from './uActionGrid.js'
import { GridAction } from './uActionGrid.js'
import { p } from '../core/cocoa/uGeometry.js'
import { size } from '../core/cocoa/uGeometry.js'
import { log } from '../components/uDebugger.js'
import { Vertex3F } from '../core/platform/uTypes.js'
import { pointEqualToPoint } from '../core/cocoa/uGeometry.js'
import { pLength } from '../core/support/uPointExtension.js'
import { rand } from '../core/platform/uMacro.js'
/**
 * Waves3D action. <br />
 * Reference the test cases (Effects Advanced Test)
 * @class * @extends Grid3DAction
 * @param duration - * @param gridSize - * @param waves - * @param amplitude - */
Waves3D = Grid3DAction.extend(/** @lends Waves3D# */{
    _waves: 0,
    _amplitude: 0,
    _amplitudeRate: 0,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * Create a wave 3d action with duration, grid size, waves and amplitude.
	 * @param duration - * @param gridSize - * @param waves - * @param amplitude - */
    ctor:function (duration: any, gridSize: any, waves: any, amplitude: any) {
        GridAction.prototype.ctor.call(this);
		amplitude !== undefined && this.initWithDuration(duration, gridSize, waves, amplitude);
    },

    /**
     * get Amplitude
     * @returns {Number}
     */
    getAmplitude:function () {
        return this._amplitude;
    },

    /**
     * set Amplitude
     * @param amplitude - */
    setAmplitude:function (amplitude: any) {
        this._amplitude = amplitude;
    },

    /**
     * get Amplitude Rate
     * @returns {Number}
     */
    getAmplitudeRate:function () {
        return this._amplitudeRate;
    },

    /**
     * set Amplitude Rate
     * @param amplitudeRate - */
    setAmplitudeRate:function (amplitudeRate: any) {
        this._amplitudeRate = amplitudeRate;
    },

    /**
     * initializes an action with duration, grid size, waves and amplitude
     * @param duration - * @param gridSize - * @param waves - * @param amplitude - * @returns {Boolean}
     */
    initWithDuration:function (duration: any, gridSize: any, waves: any, amplitude: any) {
        if (Grid3DAction.prototype.initWithDuration.call(this, duration, gridSize)) {
            this._waves = waves;
            this._amplitude = amplitude;
            this._amplitudeRate = 1.0;
            return true;
        }
        return false;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        var locGridSize = this._gridSize;
        var locAmplitude = this._amplitude, locPos = p(0, 0);
        var locAmplitudeRate = this._amplitudeRate, locWaves = this._waves;
        for (var i = 0; i < locGridSize.width + 1; ++i) {
            for (var j = 0; j < locGridSize.height + 1; ++j) {
                locPos.x = i;
                locPos.y = j;
                var v = this.originalVertex(locPos);
                v.z += (Math.sin(Math.PI * dt * locWaves * 2 + (v.y + v.x) * 0.01) * locAmplitude * locAmplitudeRate);
                //log("v.z offset is" + (Math.sin(Math.PI * dt * this._waves * 2 + (v.y + v.x) * 0.01) * this._amplitude * this._amplitudeRate));
                this.setVertex(locPos, v);
            }
        }
    }
});

/**
 * Create a wave 3d action with duration, grid size, waves and amplitude.
 * @function
 * @param duration - * @param gridSize - * @param waves - * @param amplitude - */
waves3D = function (duration: any, gridSize: any, waves: any, amplitude: any) {
    return new Waves3D(duration, gridSize, waves, amplitude);
};
/**
 * Please use waves3D instead. <br />
 * Create a wave 3d action with duration, grid size, waves and amplitude.
 * @param duration - * @param gridSize - * @param waves - * @param amplitude - * @static
 * @deprecated since v3.0 <br /> Please use waves3D instead.
 */
Waves3D.create = waves3D;

/**
 * FlipX3D action. <br />
 * Flip around. <br />
 * Reference the test cases (Effects Test)
 * @class * @extends Grid3DAction
 * @param duration - */
FlipX3D = Grid3DAction.extend(/** @lends FlipX3D# */{

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * Create a Flip X 3D action with duration.
	 * @param duration - */
	ctor: function(duration: any) {
		if (duration !== undefined)
			GridAction.prototype.ctor.call(this, duration, size(1, 1));
		else GridAction.prototype.ctor.call(this);
	},

    /**
     * initializes the action with duration
     * @param duration - * @returns {Boolean}
     */
    initWithDuration:function (duration: any) {
        return Grid3DAction.prototype.initWithDuration.call(this, duration, size(1, 1));
    },

    /**
     * initializes the action with gridSize and duration
     * @param gridSize - * @param duration - * @returns {Boolean}
     */
    initWithSize:function (gridSize: any, duration: any) {
        if (gridSize.width !== 1 || gridSize.height !== 1) {
            // Grid size must be (1,1)
            log("Grid size must be (1,1)");
            return false;
        }
        return  Grid3DAction.prototype.initWithDuration.call(this, duration, gridSize);
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        var angle = Math.PI * dt; // 180 degrees
        var mz = Math.sin(angle);
        angle = angle / 2.0; // x calculates degrees from 0 to 90
        var mx = Math.cos(angle);

        var diff = new Vertex3F();
        var tempVer = p(0, 0);
        tempVer.x = tempVer.y = 1;
        var v0 = this.originalVertex(tempVer);
        tempVer.x = tempVer.y = 0;
        var v1 = this.originalVertex(tempVer);

        var x0 = v0.x;
        var x1 = v1.x;
        var x: any;
        var a: any, b: any, c: any, d: any;

        if (x0 > x1) {
            // Normal Grid
            a = p(0, 0);
            b = p(0, 1);
            c = p(1, 0);
            d = p(1, 1);
            x = x0;
        } else {
            // Reversed Grid
            c = p(0, 0);
            d = p(0, 1);
            a = p(1, 0);
            b = p(1, 1);
            x = x1;
        }

        diff.x = ( x - x * mx );
        diff.z = Math.abs(parseFloat(String((x * mz) / 4.0)));

        // bottom-left
        var v = this.originalVertex(a);
        v.x = diff.x;
        v.z += diff.z;
        this.setVertex(a, v);

        // upper-left
        v = this.originalVertex(b);
        v.x = diff.x;
        v.z += diff.z;
        this.setVertex(b, v);

        // bottom-right
        v = this.originalVertex(c);
        v.x -= diff.x;
        v.z -= diff.z;
        this.setVertex(c, v);

        // upper-right
        v = this.originalVertex(d);
        v.x -= diff.x;
        v.z -= diff.z;
        this.setVertex(d, v);
    }
});

/**
 * Create a Flip X 3D action with duration. <br />
 * Flip around.
 * @function
 * @param duration - * @returns {FlipX3D}
 */
flipX3D = function (duration: any) {
    return new FlipX3D(duration);
};

/**
 * Please use flipX3D instead. <br />
 * Create a Flip X 3D action with duration. <br />
 * Flip around.
 * @param duration - * @returns {FlipX3D}
 * @static
 * @deprecated since v3.0 <br /> Please use flipX3D instead.
 */
FlipX3D.create = flipX3D;

/**
 * FlipY3D action. <br />
 * Upside down. <br />
 * Reference the test cases (Effects Test)
 * @class * @extends FlipX3D
 * @param duration - */
FlipY3D = FlipX3D.extend(/** @lends FlipY3D# */{

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * Create a flip Y 3d action with duration.
	 * @param duration - */
	ctor: function(duration: any) {
		if (duration !== undefined)
			GridAction.prototype.ctor.call(this, duration, size(1, 1));
		else GridAction.prototype.ctor.call(this);
	},

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        var angle = Math.PI * dt; // 180 degrees
        var mz = Math.sin(angle);
        angle = angle / 2.0;     // x calculates degrees from 0 to 90
        var my = Math.cos(angle);

        var diff = new Vertex3F();

        var tempP = p(0, 0);
        tempP.x = tempP.y = 1;
        var v0 = this.originalVertex(tempP);
        tempP.x = tempP.y = 0;
        var v1 = this.originalVertex(tempP);

        var y0 = v0.y;
        var y1 = v1.y;
        var y: any;
        var a: any, b: any, c: any, d: any;

        if (y0 > y1) {
            // Normal Grid
            a = p(0, 0);
            b = p(0, 1);
            c = p(1, 0);
            d = p(1, 1);
            y = y0;
        } else {
            // Reversed Grid
            b = p(0, 0);
            a = p(0, 1);
            d = p(1, 0);
            c = p(1, 1);
            y = y1;
        }

        diff.y = y - y * my;
        diff.z = Math.abs(parseFloat(String(y * mz)) / 4.0);

        // bottom-left
        var v = this.originalVertex(a);
        v.y = diff.y;
        v.z += diff.z;
        this.setVertex(a, v);

        // upper-left
        v = this.originalVertex(b);
        v.y -= diff.y;
        v.z -= diff.z;
        this.setVertex(b, v);

        // bottom-right
        v = this.originalVertex(c);
        v.y = diff.y;
        v.z += diff.z;
        this.setVertex(c, v);

        // upper-right
        v = this.originalVertex(d);
        v.y -= diff.y;
        v.z -= diff.z;
        this.setVertex(d, v);
    }
});

/**
 * Create a flip Y 3d action with duration. <br />
 * Upside down.
 * @function
 * @param duration - * @returns {FlipY3D}
 */
flipY3D = function (duration: any) {
    return new FlipY3D(duration);
};

/**
 * Please use flipY3D instead. <br />
 * Create a flip Y 3d action with duration.
 * @param duration - * @returns {FlipY3D}
 * @static
 * @deprecated since v3.0 <br /> Please use flipY3D instead.
 */
FlipY3D.create = flipY3D;

/**
 * Lens3D action. <br />
 * Upside down. <br />
 * Reference the test cases (Effects Test)
 * @class * @extends Grid3DAction
 * @param duration - * @param gridSize - * @param position - * @param radius - */
Lens3D = Grid3DAction.extend(/** @lends Lens3D# */{
    //lens center position
    _position:null,
    _radius:0,
    //lens effect. Defaults to 0.7 - 0 means no effect, 1 is very strong effect
    _lensEffect:0,
    //lens is concave. (true = concave, false = convex) default is convex i.e. false
    _concave:false,
    _dirty:false,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * creates a lens 3d action with center position, radius.
	 * @param duration - * @param gridSize - * @param position - * @param radius - */
    ctor:function (duration: any, gridSize: any, position: any, radius: any) {
        GridAction.prototype.ctor.call(this);

        this._position = p(0, 0);
		radius !== undefined && this.initWithDuration(duration, gridSize, position, radius);
    },

    /**
     * Get lens center position
     * @returns {Number}
     */
    getLensEffect:function () {
        return this._lensEffect;
    },

    /**
     * Set lens center position
     * @param lensEffect - */
    setLensEffect:function (lensEffect: any) {
        this._lensEffect = lensEffect;
    },

    /**
     * Set whether lens is concave
     * @param concave - */
    setConcave:function (concave: any) {
        this._concave = concave;
    },

    /**
     * get Position
     * @returns {Point}
     */
    getPosition:function () {
        return this._position;
    },

    /**
     * set Position
     * @param position - */
    setPosition:function (position: any) {
        if (!pointEqualToPoint(position, this._position)) {
            this._position.x = position.x;
            this._position.y = position.y;
            this._dirty = true;
        }
    },

    /**
     * initializes the action with center position, radius, a grid size and duration
     * @param duration - * @param gridSize - * @param position - * @param radius - * @returns {Boolean}
     */
    initWithDuration:function (duration: any, gridSize: any, position: any, radius: any) {
        if (Grid3DAction.prototype.initWithDuration.call(this, duration, gridSize)) {
            this.setPosition(position);
            this._radius = radius;
            this._lensEffect = 0.7;
            this._dirty = true;
            return true;
        }
        return false;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        if (this._dirty) {
            var locGridSizeWidth = this._gridSize.width, locGridSizeHeight = this._gridSize.height;
            var locRadius = this._radius, locLensEffect = this._lensEffect;
            var locPos = p(0, 0);
            var vect = p(0, 0);
            var v: any, r: any, l: any, new_r: any, pre_log: any;
            for (var i = 0; i < locGridSizeWidth + 1; ++i) {
                for (var j = 0; j < locGridSizeHeight + 1; ++j) {
                    locPos.x = i;
                    locPos.y = j;
                    v = this.originalVertex(locPos);
                    vect.x = this._position.x - v.x;
                    vect.y = this._position.y - v.y;
                    r = pLength(vect);

                    if (r < locRadius) {
                        r = locRadius - r;
                        pre_log = r / locRadius;
                        if (pre_log === 0)
                            pre_log = 0.001;

                        l = Math.log(pre_log) * locLensEffect;
                        new_r = Math.exp(l) * locRadius;

                        r = pLength(vect);
                        if (r > 0) {
                            vect.x = vect.x / r;
                            vect.y = vect.y / r;

                            vect.x = vect.x * new_r;
                            vect.y = vect.y * new_r;
                            v.z += pLength(vect) * locLensEffect;
                        }
                    }
                    this.setVertex(locPos, v);
                }
            }
            this._dirty = false;
        }
    }
});

/**
 * creates a lens 3d action with center position, radius
 * @function
 * @param duration - * @param gridSize - * @param position - * @param radius - * @returns {Lens3D}
 */
lens3D = function (duration: any, gridSize: any, position: any, radius: any) {
    return new Lens3D(duration, gridSize, position, radius);
};

/**
 * Please use lens3D instead
 * creates a lens 3d action with center position, radius
 * @param duration - * @param gridSize - * @param position - * @param radius - * @returns {Lens3D}
 * @static
 * @deprecated since v3.0 <br /> Please use lens3D instead.
 */
Lens3D.create = lens3D;

/**
 * Ripple3D action. <br />
 * Reference the test cases (Effects Test)
 * @class * @extends Grid3DAction
 * @param duration - * @param gridSize - * @param position - * @param radius - * @param waves - * @param amplitude - */
Ripple3D = Grid3DAction.extend(/** @lends Ripple3D# */{
    /* center position */
    _position: null,
    _radius: 0,
    _waves: 0,
    _amplitude: 0,
    _amplitudeRate: 0,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * creates a ripple 3d action with radius, number of waves, amplitude.
	 * @param duration - * @param gridSize - * @param position - * @param radius - * @param waves - * @param amplitude - */
    ctor:function (duration: any, gridSize: any, position: any, radius: any, waves: any, amplitude: any) {
        GridAction.prototype.ctor.call(this);

        this._position = p(0, 0);
		amplitude !== undefined && this.initWithDuration(duration, gridSize, position, radius, waves, amplitude);
    },

    /**
     * get center position
     * @returns {Point}
     */
    getPosition:function () {
        return this._position;
    },

    /**
     * set center position
     * @param position - */
    setPosition:function (position: any) {
        this._position.x = position.x;
        this._position.y = position.y;
    },

    /**
     * get Amplitude
     * @returns {Number}
     */
    getAmplitude:function () {
        return this._amplitude;
    },

    /**
     * set Amplitude
     * @param amplitude - */
    setAmplitude:function (amplitude: any) {
        this._amplitude = amplitude;
    },

    /**
     * get Amplitude rate
     * @returns {*}
     */
    getAmplitudeRate:function () {
        return this._amplitudeRate;
    },

    /**
     * get amplitude rate
     * @param amplitudeRate - */
    setAmplitudeRate:function (amplitudeRate: any) {
        this._amplitudeRate = amplitudeRate;
    },

    /**
     * initializes the action with radius, number of waves, amplitude, a grid size and duration
     * @param duration - * @param gridSize - * @param position - * @param radius - * @param waves - * @param amplitude - * @returns {Boolean}
     */
    initWithDuration:function (duration: any, gridSize: any, position: any, radius: any, waves: any, amplitude: any) {
        if (Grid3DAction.prototype.initWithDuration.call(this, duration, gridSize)) {
            this.setPosition(position);
            this._radius = radius;
            this._waves = waves;
            this._amplitude = amplitude;
            this._amplitudeRate = 1.0;
            return true;
        }
        return false;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        var locGridSizeWidth = this._gridSize.width, locGridSizeHeight = this._gridSize.height;
        var locPos = p(0, 0), locRadius = this._radius;
        var locWaves = this._waves, locAmplitude = this._amplitude, locAmplitudeRate = this._amplitudeRate;
        var v: any, r: any, tempPos = p(0, 0);
        for (var i = 0; i < (locGridSizeWidth + 1); ++i) {
            for (var j = 0; j < (locGridSizeHeight + 1); ++j) {
                locPos.x = i;
                locPos.y = j;
                v = this.originalVertex(locPos);

                tempPos.x = this._position.x - v.x;
                tempPos.y = this._position.y - v.y;
                r = pLength(tempPos);

                if (r < locRadius) {
                    r = locRadius - r;
                    var rate = Math.pow(r / locRadius, 2);
                    v.z += (Math.sin(dt * Math.PI * locWaves * 2 + r * 0.1) * locAmplitude * locAmplitudeRate * rate);
                }
                this.setVertex(locPos, v);
            }
        }
    }
});

/**
 * creates a ripple 3d action with radius, number of waves, amplitude
 * @function
 * @param duration - * @param gridSize - * @param position - * @param radius - * @param waves - * @param amplitude - * @returns {Ripple3D}
 */
ripple3D = function (duration: any, gridSize: any, position: any, radius: any, waves: any, amplitude: any) {
    return new Ripple3D(duration, gridSize, position, radius, waves, amplitude);
};

/**
 * Please use ripple3D instead
 * creates a ripple 3d action with radius, number of waves, amplitude
 * @param duration - * @param gridSize - * @param position - * @param radius - * @param waves - * @param amplitude - * @returns {Ripple3D}
 * @static
 * @deprecated since v3.0 <br /> Please use ripple3D instead.
 */
Ripple3D.create = ripple3D;

/**
 * Shaky3D action. <br />
 * Reference the test cases (Effects Test)
 * @class * @extends Grid3DAction
 * @param duration - * @param gridSize - * @param range - * @param shakeZ - */
Shaky3D = Grid3DAction.extend(/** @lends Shaky3D# */{
    _randRange: 0,
    _shakeZ: false,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * Create a shaky3d action with a range, shake Z vertices.
	 * @param duration - * @param gridSize - * @param range - * @param shakeZ - */
    ctor:function (duration: any, gridSize: any, range: any, shakeZ: any) {
        GridAction.prototype.ctor.call(this);
		shakeZ !== undefined && this.initWithDuration(duration, gridSize, range, shakeZ);
    },

    /**
     * initializes the action with a range, shake Z vertices, a grid and duration
     * @param duration - * @param gridSize - * @param range - * @param shakeZ - * @returns {Boolean}
     */
    initWithDuration:function (duration: any, gridSize: any, range: any, shakeZ: any) {
        if (Grid3DAction.prototype.initWithDuration.call(this, duration, gridSize)) {
            this._randRange = range;
            this._shakeZ = shakeZ;
            return true;
        }
        return false;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        var locGridSizeWidth = this._gridSize.width, locGridSizeHeight = this._gridSize.height;
        var locRandRange = this._randRange, locShakeZ = this._shakeZ, locP = p(0, 0);
        var v: any;
        for (var i = 0; i < (locGridSizeWidth + 1); ++i) {
            for (var j = 0; j < (locGridSizeHeight + 1); ++j) {
                locP.x = i;
                locP.y = j;
                v = this.originalVertex(locP);
                v.x += (rand() % (locRandRange * 2)) - locRandRange;
                v.y += (rand() % (locRandRange * 2)) - locRandRange;
                if (locShakeZ)
                    v.z += (rand() % (locRandRange * 2)) - locRandRange;
                this.setVertex(locP, v);
            }
        }
    }
});

/**
 * creates the action with a range, shake Z vertices, a grid and duration
 * @function
 * @param duration - * @param gridSize - * @param range - * @param shakeZ - * @returns {Shaky3D}
 */
shaky3D = function (duration: any, gridSize: any, range: any, shakeZ: any) {
    return new Shaky3D(duration, gridSize, range, shakeZ);
};

/**
 * Please use shaky3D instead
 * creates the action with a range, shake Z vertices, a grid and duration
 * @param duration - * @param gridSize - * @param range - * @param shakeZ - * @returns {Shaky3D}
 * @static
 * @deprecated since v3.0 <br /> Please use shaky3D instead.
 */
Shaky3D.create = shaky3D;

/**
 * Liquid action. <br />
 * Reference the test cases (Effects Test)
 * @class * @extends Grid3DAction
 * @param duration - * @param gridSize - * @param waves - * @param amplitude - */
Liquid = Grid3DAction.extend(/** @lends Liquid# */{
    _waves: 0,
    _amplitude: 0,
    _amplitudeRate: 0,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * Create a liquid action with amplitude, a grid and duration.
	 * @param duration - * @param gridSize - * @param waves - * @param amplitude - */
    ctor: function (duration: any, gridSize: any, waves: any, amplitude: any) {
        GridAction.prototype.ctor.call(this);
		amplitude !== undefined && this.initWithDuration(duration, gridSize, waves, amplitude);
    },

    /**
     * get amplitude
     * @returns {Number}
     */
    getAmplitude:function () {
        return this._amplitude;
    },

    /**
     * set amplitude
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
     * @param amplitudeRate - */
    setAmplitudeRate:function (amplitudeRate: any) {
        this._amplitudeRate = amplitudeRate;
    },

    /**
     * initializes the action with amplitude, a grid and duration
     * @param duration - * @param gridSize - * @param waves - * @param amplitude - * @returns {Boolean}
     */
    initWithDuration:function (duration: any, gridSize: any, waves: any, amplitude: any) {
        if (Grid3DAction.prototype.initWithDuration.call(this, duration, gridSize)) {
            this._waves = waves;
            this._amplitude = amplitude;
            this._amplitudeRate = 1.0;
            return true;
        }
        return false;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        var locSizeWidth = this._gridSize.width, locSizeHeight = this._gridSize.height, locPos = p(0, 0);
        var locWaves = this._waves, locAmplitude = this._amplitude, locAmplitudeRate = this._amplitudeRate;
        var v: any;
        for (var i = 1; i < locSizeWidth; ++i) {
            for (var j = 1; j < locSizeHeight; ++j) {
                locPos.x = i;
                locPos.y = j;
                v = this.originalVertex(locPos);
                v.x = (v.x + (Math.sin(dt * Math.PI * locWaves * 2 + v.x * .01) * locAmplitude * locAmplitudeRate));
                v.y = (v.y + (Math.sin(dt * Math.PI * locWaves * 2 + v.y * .01) * locAmplitude * locAmplitudeRate));
                this.setVertex(locPos, v);
            }
        }
    }
});

/**
 * creates the action with amplitude, a grid and duration
 * @function
 * @param duration - * @param gridSize - * @param waves - * @param amplitude - * @returns {Liquid}
 */
liquid = function (duration: any, gridSize: any, waves: any, amplitude: any) {
    return new Liquid(duration, gridSize, waves, amplitude);
};

/**
 * Please use liquid instead
 * creates the action with amplitude, a grid and duration
 * @param duration - * @param gridSize - * @param waves - * @param amplitude - * @returns {Liquid}
 * @static
 * @deprecated since v3.0 <br /> Please use liquid instead.
 */
Liquid.create = liquid;

/**
 * Waves action. <br />
 * Reference the test cases (Effects Test)
 * @class * @extends Grid3DAction
 * @param duration - * @param gridSize - * @param waves - * @param amplitude - * @param horizontal - * @param vertical - */
Waves = Grid3DAction.extend(/** @lends Waves# */{
    _waves: 0,
    _amplitude: 0,
    _amplitudeRate: 0,
    _vertical: false,
    _horizontal: false,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * Create a wave action with amplitude, horizontal sin, vertical sin, a grid and duration.
	 * @param duration - * @param gridSize - * @param waves - * @param amplitude - * @param horizontal - * @param vertical - */
    ctor: function (duration: any, gridSize: any, waves: any, amplitude: any, horizontal: any, vertical: any) {
        GridAction.prototype.ctor.call(this);
		vertical !== undefined && this.initWithDuration(duration, gridSize, waves, amplitude, horizontal, vertical);
    },

    /**
     * get amplitude
     * @returns {Number}
     */
    getAmplitude:function () {
        return this._amplitude;
    },

    /**
     * set amplitude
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
     * @param amplitudeRate - */
    setAmplitudeRate:function (amplitudeRate: any) {
        this._amplitudeRate = amplitudeRate;
    },

    /**
     * initializes the action with amplitude, horizontal sin, vertical sin, a grid and duration
     * @param duration - * @param gridSize - * @param waves - * @param amplitude - * @param horizontal - * @param vertical - * @returns {Boolean}
     */
    initWithDuration:function (duration: any, gridSize: any, waves: any, amplitude: any, horizontal: any, vertical: any) {
        if (Grid3DAction.prototype.initWithDuration.call(this, duration, gridSize)) {
            this._waves = waves;
            this._amplitude = amplitude;
            this._amplitudeRate = 1.0;
            this._horizontal = horizontal;
            this._vertical = vertical;
            return true;
        }
        return false;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        var locSizeWidth = this._gridSize.width, locSizeHeight = this._gridSize.height, locPos = p(0, 0);
        var locVertical = this._vertical, locHorizontal = this._horizontal;
        var locWaves = this._waves, locAmplitude = this._amplitude, locAmplitudeRate = this._amplitudeRate;
        var v: any;
        for (var i = 0; i < locSizeWidth + 1; ++i) {
            for (var j = 0; j < locSizeHeight + 1; ++j) {
                locPos.x = i;
                locPos.y = j;
                v = this.originalVertex(locPos);
                if (locVertical)
                    v.x = (v.x + (Math.sin(dt * Math.PI * locWaves * 2 + v.y * .01) * locAmplitude * locAmplitudeRate));
                if (locHorizontal)
                    v.y = (v.y + (Math.sin(dt * Math.PI * locWaves * 2 + v.x * .01) * locAmplitude * locAmplitudeRate));
                this.setVertex(locPos, v);
            }
        }
    }
});

/**
 * initializes the action with amplitude, horizontal sin, vertical sin, a grid and duration
 * @function
 * @param duration - * @param gridSize - * @param waves - * @param amplitude - * @param horizontal - * @param vertical - * @returns {Waves}
 */
waves = function (duration: any, gridSize: any, waves: any, amplitude: any, horizontal: any, vertical: any) {
    return new Waves(duration, gridSize, waves, amplitude, horizontal, vertical);
};

/**
 * Please use waves instead
 * initializes the action with amplitude, horizontal sin, vertical sin, a grid and duration
 * @param duration - * @param gridSize - * @param waves - * @param amplitude - * @param horizontal - * @param vertical - * @returns {Waves}
 * @static
 * @deprecated since v3.0 <br /> Please use waves instead.
 */
Waves.create = waves;

/** @brief  */
/**
 * Twirl action. <br />
 * Reference the test cases (Effects Test)
 * @class * @extends Grid3DAction
 * @param duration - * @param gridSize - * @param position - * @param twirls - * @param amplitude - */
Twirl = Grid3DAction.extend(/** @lends Twirl# */{
    /* twirl center */
    _position: null,
    _twirls: 0,
    _amplitude: 0,
    _amplitudeRate: 0,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * Create a grid 3d action with center position, number of twirls, amplitude, a grid size and duration.
	 * @param duration - * @param gridSize - * @param position - * @param twirls - * @param amplitude - */
    ctor:function (duration: any, gridSize: any, position: any, twirls: any, amplitude: any) {
        GridAction.prototype.ctor.call(this);

        this._position = p(0, 0);
		amplitude !== undefined && this.initWithDuration(duration, gridSize, position, twirls, amplitude);
    },

    /**
     * get twirl center
     * @returns {Point}
     */
    getPosition:function () {
        return this._position;
    },

    /**
     * set twirl center
     * @param position - */
    setPosition:function (position: any) {
        this._position.x = position.x;
        this._position.y = position.y;
    },

    /**
     * get amplitude
     * @returns {Number}
     */
    getAmplitude:function () {
        return this._amplitude;
    },

    /**
     * set amplitude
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
     * @param amplitudeRate - */
    setAmplitudeRate:function (amplitudeRate: any) {
        this._amplitudeRate = amplitudeRate;
    },

    /** initializes the action with center position, number of twirls, amplitude, a grid size and duration */
    initWithDuration:function (duration: any, gridSize: any, position: any, twirls: any, amplitude: any) {
        if (Grid3DAction.prototype.initWithDuration.call(this, duration, gridSize)) {
            this.setPosition(position);
            this._twirls = twirls;
            this._amplitude = amplitude;
            this._amplitudeRate = 1.0;
            return true;
        }
        return false;
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        var c = this._position;
        var locSizeWidth = this._gridSize.width, locSizeHeight = this._gridSize.height, locPos = p(0, 0);
        var amp = 0.1 * this._amplitude * this._amplitudeRate;
        var locTwirls = this._twirls;
        var v: any, a: any, dX: any, dY: any, avg = p(0, 0);
        for (var i = 0; i < (locSizeWidth + 1); ++i) {
            for (var j = 0; j < (locSizeHeight + 1); ++j) {
                locPos.x = i;
                locPos.y = j;
                v = this.originalVertex(locPos);

                avg.x = i - (locSizeWidth / 2.0);
                avg.y = j - (locSizeHeight / 2.0);

                a = pLength(avg) * Math.cos(Math.PI / 2.0 + dt * Math.PI * locTwirls * 2) * amp;

                dX = Math.sin(a) * (v.y - c.y) + Math.cos(a) * (v.x - c.x);
                dY = Math.cos(a) * (v.y - c.y) - Math.sin(a) * (v.x - c.x);

                v.x = c.x + dX;
                v.y = c.y + dY;

                this.setVertex(locPos, v);
            }
        }
    }
});

/**
 * creates the action with center position, number of twirls, amplitude, a grid size and duration
 * @function
 * @param duration - * @param gridSize - * @param position - * @param twirls - * @param amplitude - * @returns {Twirl}
 */
twirl = function (duration: any, gridSize: any, position: any, twirls: any, amplitude: any) {
    return new Twirl(duration, gridSize, position, twirls, amplitude);
};

/**
 * Please use twirl instead
 * creates the action with center position, number of twirls, amplitude, a grid size and duration
 * @param duration - * @param gridSize - * @param position - * @param twirls - * @param amplitude - * @returns {Twirl}
 * @static
 * @deprecated since v3.0 <br /> Please use twirl instead.
 */
Twirl.create = twirl;