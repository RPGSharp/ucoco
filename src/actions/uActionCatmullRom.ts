import { p } from '../core/cocoa/uGeometry.js'
export let cardinalSplineAt: any
export let reverseControlPoints: any
export let cloneControlPoints: any
export let copyControlPoints: any
export let getControlPointAt: any
export let reverseControlPointsInline: any
export let CardinalSplineTo: any
export let cardinalSplineTo: any
export let CardinalSplineBy: any
export let cardinalSplineBy: any
export let CatmullRomTo: any
export let catmullRomTo: any
export let CatmullRomBy: any
export let catmullRomBy: any
import { ActionInterval } from './uActionInterval.js'
import { ENABLE_STACKABLE_ACTIONS } from '../core/platform/uConfig.js'
import { pSub } from '../core/support/uPointExtension.js'
/**
 * Returns the Cardinal Spline position for a given set of control points, tension and time. <br />
 * CatmullRom Spline formula. <br />
 * s(-ttt + 2tt - t)P1 + s(-ttt + tt)P2 + (2ttt - 3tt + 1)P2 + s(ttt - 2tt + t)P3 + (-2ttt + 3tt)P3 + s(ttt - tt)P4
 *
 * @function
 * @param p0 - * @param p1 - * @param p2 - * @param p3 - * @param tension - * @param t - * @param {Point} [out]
 * @returns {Point}
 */
cardinalSplineAt = function (p0: any, p1: any, p2: any, p3: any, tension: any, t: any, out: any) {
    var t2 = t * t;
    var t3 = t2 * t;

    /*
     * Formula: s(-ttt + 2tt - t)P1 + s(-ttt + tt)P2 + (2ttt - 3tt + 1)P2 + s(ttt - 2tt + t)P3 + (-2ttt + 3tt)P3 + s(ttt - tt)P4
     */
    var s = (1 - tension) / 2;

    var b1 = s * ((-t3 + (2 * t2)) - t);                      // s(-t3 + 2 t2 - t)P1
    var b2 = s * (-t3 + t2) + (2 * t3 - 3 * t2 + 1);          // s(-t3 + t2)P2 + (2 t3 - 3 t2 + 1)P2
    var b3 = s * (t3 - 2 * t2 + t) + (-2 * t3 + 3 * t2);      // s(t3 - 2 t2 + t)P3 + (-2 t3 + 3 t2)P3
    var b4 = s * (t3 - t2);                                   // s(t3 - t2)P4

    var x = (p0.x * b1 + p1.x * b2 + p2.x * b3 + p3.x * b4);
    var y = (p0.y * b1 + p1.y * b2 + p2.y * b3 + p3.y * b4);
    if (out !== undefined) {
        out.x = x;
        out.y = y;
    }
    else {
        return p(x, y);
    }
};

/**
 * returns a new copy of the array reversed.
 *
 * @returns {Array}
 */
reverseControlPoints = function (controlPoints: any) {
    var newArray: any = [];
    for (var i = controlPoints.length - 1; i >= 0; i--) {
        newArray.push(p(controlPoints[i].x, controlPoints[i].y));
    }
    return newArray;
};


/**
 * returns a new clone of the controlPoints
 *
 * @param controlPoints
 * @returns {Array}
 */
cloneControlPoints = function (controlPoints: any) {
    var newArray: any = [];
    for (var i = 0; i < controlPoints.length; i++)
        newArray.push(p(controlPoints[i].x, controlPoints[i].y));
    return newArray;
};

/**
 * returns a new clone of the controlPoints
 * @deprecated since v3.0 please use cloneControlPoints() instead.
 * @param controlPoints
 * @returns {Array}
 */
copyControlPoints = cloneControlPoints;

/**
 * returns a point from the array
 *
 * @param controlPoints - * @param pos - * @returns {Array}
 */
getControlPointAt = function (controlPoints: any, pos: any) {
    var p = Math.min(controlPoints.length - 1, Math.max(pos, 0));
    return controlPoints[p];
};

/**
 * reverse the current control point array inline, without generating a new one <br />
 *
 * @param controlPoints
 */
reverseControlPointsInline = function (controlPoints: any) {
    var len = controlPoints.length;
    var mid = 0 | (len / 2);
    for (var i = 0; i < mid; ++i) {
        var temp = controlPoints[i];
        controlPoints[i] = controlPoints[len - i - 1];
        controlPoints[len - i - 1] = temp;
    }
};


/**
 * Cardinal Spline path. {@link http://en.wikipedia.org/wiki/Cubic_Hermite_spline#Cardinal_spline}
 * Absolute coordinates.
 *
 * @class * @extends ActionInterval
 * @param duration - * @param points - array of control points
 * @param tension - *
 * @example
 * //create a CardinalSplineTo
 * var action1 = cardinalSplineTo(3, array, 0);
 */
CardinalSplineTo = ActionInterval.extend(/** @lends CardinalSplineTo# */{
    /** Array of control points */
    _points:null,
    _deltaT:0,
    _tension:0,
    _previousPosition:null,
    _accumulatedDiff:null,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * Creates an action with a Cardinal Spline array of points and tension.
	 * @param duration - * @param points - array of control points
	 * @param tension - */
    ctor: function (duration: any, points: any, tension: any) {
        ActionInterval.prototype.ctor.call(this);

        this._points = [];
		tension !== undefined && this.initWithDuration(duration, points, tension);
    },

    /**
     * initializes the action with a duration and an array of points
     *
     * @param duration - * @param points - array of control points
     * @param tension - *
     * @returns {Boolean}
     */
    initWithDuration:function (duration: any, points: any, tension: any) {
        if(!points || points.length === 0)
            throw new Error("Invalid configuration. It must at least have one control point");

        if (ActionInterval.prototype.initWithDuration.call(this, duration)) {
            this.setPoints(points);
            this._tension = tension;
            return true;
        }
        return false;
    },

    /**
     * returns a new clone of the action
     *
     * @returns {CardinalSplineTo}
     */
    clone:function () {
        var action = new CardinalSplineTo();
        action.initWithDuration(this._duration, copyControlPoints(this._points), this._tension);
        return action;
    },

    /**
     * called before the action start. It will also set the target.
     *
     * @param target - */
    startWithTarget:function (target: any) {
        ActionInterval.prototype.startWithTarget.call(this, target);
        // Issue #1441 from cocos2d-iphone
        this._deltaT = 1 / (this._points.length - 1);
        this._previousPosition = p(this.target.getPositionX(), this.target.getPositionY());
        this._accumulatedDiff = p(0, 0);
    },

    /**
     * Called once per frame. Time is the number of seconds of a frame interval.
     *
     * @param dt - */
    update:function (dt: any) {
        dt = this._computeEaseTime(dt);
        var p: any, lt: any;
        var ps = this._points;
        // eg.
        // p..p..p..p..p..p..p
        // 1..2..3..4..5..6..7
        // want p to be 1, 2, 3, 4, 5, 6
        if (dt === 1) {
            p = ps.length - 1;
            lt = 1;
        } else {
            var locDT = this._deltaT;
            p = 0 | (dt / locDT);
            lt = (dt - locDT * p) / locDT;
        }

        var newPos = cardinalSplineAt(
            getControlPointAt(ps, p - 1),
            getControlPointAt(ps, p - 0),
            getControlPointAt(ps, p + 1),
            getControlPointAt(ps, p + 2),
            this._tension, lt);

        if (ENABLE_STACKABLE_ACTIONS) {
            var tempX: any, tempY: any;
            tempX = this.target.getPositionX() - this._previousPosition.x;
            tempY = this.target.getPositionY() - this._previousPosition.y;
            if (tempX !== 0 || tempY !== 0) {
                var locAccDiff = this._accumulatedDiff;
                tempX = locAccDiff.x + tempX;
                tempY = locAccDiff.y + tempY;
                locAccDiff.x = tempX;
                locAccDiff.y = tempY;
                newPos.x += tempX;
                newPos.y += tempY;
            }
        }
        this.updatePosition(newPos);
    },

    /**
     * reverse a new CardinalSplineTo. <br />
     * Along the track of movement in the opposite.
     *
     * @returns {CardinalSplineTo}
     */
    reverse:function () {
        var reversePoints = reverseControlPoints(this._points);
        return cardinalSplineTo(this._duration, reversePoints, this._tension);
    },

    /**
     * update position of target
     *
     * @param newPos - */
    updatePosition:function (newPos: any) {
        this.target.setPosition(newPos);
        this._previousPosition = newPos;
    },

    /**
     * Points getter
     *
     * @returns {Array}
     */
    getPoints:function () {
        return this._points;
    },

    /**
     * Points setter
     *
     * @param points - */
    setPoints:function (points: any) {
        this._points = points;
    }
});

/**
 * creates an action with a Cardinal Spline array of points and tension.
 *
 * @function
 * @param duration - * @param points - array of control points
 * @param tension - * @returns {CardinalSplineTo}
 *
 * @example
 * //create a CardinalSplineTo
 * var action1 = cardinalSplineTo(3, array, 0);
 */
cardinalSplineTo = function (duration: any, points: any, tension: any) {
    return new CardinalSplineTo(duration, points, tension);
};

/**
 * Please use cardinalSplineTo instead. <br />
 * creates an action with a Cardinal Spline array of points and tension
 *
 * @function
 * @param duration - * @param points - array of control points
 * @param tension - * @returns {CardinalSplineTo}
 * @static
 * @deprecated since v3.0 please use cardinalSplineTo(duration, points, tension) instead.
 */
CardinalSplineTo.create = cardinalSplineTo;

/**
 * Cardinal Spline path. {@link http://en.wikipedia.org/wiki/Cubic_Hermite_spline#Cardinal_spline}
 * Relative coordinates.
 *
 * @class * @extends CardinalSplineTo
 * @param duration - * @param points - * @param tension - *
 * @example
 * //create a CardinalSplineBy
 * var action1 = cardinalSplineBy(3, array, 0);
 */
CardinalSplineBy = CardinalSplineTo.extend(/** @lends CardinalSplineBy# */{
    _startPosition:null,

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * creates an action with a Cardinal Spline array of points and tension.
	 * @param duration - * @param points - * @param tension - */
    ctor:function (duration: any, points: any, tension: any) {
        CardinalSplineTo.prototype.ctor.call(this);
        this._startPosition = p(0, 0);

		tension !== undefined && this.initWithDuration(duration, points, tension);
    },

    /**
     * called before the action start. It will also set the target.
     *
     * @param target - */
    startWithTarget:function (target: any) {
        CardinalSplineTo.prototype.startWithTarget.call(this, target);
        this._startPosition.x = target.getPositionX();
        this._startPosition.y = target.getPositionY();
    },

    /**
     * reverse a new CardinalSplineBy
     *
     * @returns {CardinalSplineBy}
     */
    reverse:function () {
        var copyConfig = this._points.slice();
        var current: any;
        //
        // convert "absolutes" to "diffs"
        //
        var p = copyConfig[0];
        for (var i = 1; i < copyConfig.length; ++i) {
            current = copyConfig[i];
            copyConfig[i] = pSub(current, p);
            p = current;
        }

        // convert to "diffs" to "reverse absolute"
        var reverseArray = reverseControlPoints(copyConfig);

        // 1st element (which should be 0,0) should be here too
        p = reverseArray[ reverseArray.length - 1 ];
        reverseArray.pop();

        p.x = -p.x;
        p.y = -p.y;

        reverseArray.unshift(p);
        for (var i = 1; i < reverseArray.length; ++i) {
            current = reverseArray[i];
            current.x = -current.x;
            current.y = -current.y;
            current.x += p.x;
            current.y += p.y;
            reverseArray[i] = current;
            p = current;
        }
        return cardinalSplineBy(this._duration, reverseArray, this._tension);
    },

    /**
     * update position of target
     *
     * @param newPos - */
    updatePosition:function (newPos: any) {
        var pos = this._startPosition;
        var posX = newPos.x + pos.x;
        var posY = newPos.y + pos.y;
	    this._previousPosition.x = posX;
	    this._previousPosition.y = posY;
	    this.target.setPosition(posX, posY);
    },

    /**
     * returns a new clone of the action
     *
     * @returns {CardinalSplineBy}
     */
    clone:function () {
        var a = new CardinalSplineBy();
        a.initWithDuration(this._duration, copyControlPoints(this._points), this._tension);
        return a;
    }
});

/**
 * creates an action with a Cardinal Spline array of points and tension.
 *
 * @function
 * @param duration - * @param points - * @param tension - *
 * @returns {CardinalSplineBy}
 */
cardinalSplineBy = function (duration: any, points: any, tension: any) {
    return new CardinalSplineBy(duration, points, tension);
};

/**
 * Please use cardinalSplineBy instead.
 * creates an action with a Cardinal Spline array of points and tension.
 * @function
 * @param duration - * @param points - * @param tension - * @returns {CardinalSplineBy}
 * @static
 * @deprecated since v3.0 please use cardinalSplineBy(duration, points, tension);
 */
CardinalSplineBy.create = cardinalSplineBy;

/**
 * An action that moves the target with a CatmullRom curve to a destination point.<br/>
 * A Catmull Rom is a Cardinal Spline with a tension of 0.5.  <br/>
 * {@link http://en.wikipedia.org/wiki/Cubic_Hermite_spline#Catmull.E2.80.93Rom_spline}
 * Absolute coordinates.
 *
 * @class * @extends CardinalSplineTo
 * @param dt - * @param points - *
 * @example
 * var action1 = catmullRomTo(3, array);
 */
CatmullRomTo = CardinalSplineTo.extend(/** @lends CatmullRomTo# */{

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * creates an action with a Cardinal Spline array of points and tension.
	 * @param dt - * @param points - */
	ctor: function(dt: any, points: any) {
		points && this.initWithDuration(dt, points);
	},

    /**
     * Initializes the action with a duration and an array of points
     *
     * @param dt - * @param points - */
    initWithDuration:function (dt: any, points: any) {
        return CardinalSplineTo.prototype.initWithDuration.call(this, dt, points, 0.5);
    },

    /**
     * returns a new clone of the action
     * @returns {CatmullRomTo}
     */
    clone:function () {
        var action = new CatmullRomTo();
        action.initWithDuration(this._duration, copyControlPoints(this._points));
        return action;
    }
});

/**
 * creates an action with a Cardinal Spline array of points and tension.
 *
 * @function
 * @param dt - * @param points - * @returns {CatmullRomTo}
 *
 * @example
 * var action1 = catmullRomTo(3, array);
 */
catmullRomTo = function (dt: any, points: any) {
    return new CatmullRomTo(dt, points);
};
/**
 * Please use catmullRomTo instead.
 * creates an action with a Cardinal Spline array of points and tension.
 *
 * @param dt - * @param points - * @returns {CatmullRomTo}
 * @static
 * @deprecated since v3.0 please use catmullRomTo(dt, points) instead.
 */
CatmullRomTo.create = catmullRomTo;

/**
 * An action that moves the target with a CatmullRom curve by a certain distance.  <br/>
 * A Catmull Rom is a Cardinal Spline with a tension of 0.5.<br/>
 * http://en.wikipedia.org/wiki/Cubic_Hermite_spline#Catmull.E2.80.93Rom_spline
 * Relative coordinates.
 *
 * @class * @extends CardinalSplineBy
 * @param dt - * @param points - *
 * @example
 * var action1 = catmullRomBy(3, array);
 */
CatmullRomBy = CardinalSplineBy.extend({

	/**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
	 * Creates an action with a Cardinal Spline array of points and tension.
	 * @param dt - * @param points - */
	ctor: function(dt: any, points: any) {
		CardinalSplineBy.prototype.ctor.call(this);
		points && this.initWithDuration(dt, points);
	},

    /**
     * initializes the action with a duration and an array of points
     *
     * @function
     * @param dt - * @param points - */
    initWithDuration:function (dt: any, points: any) {
        return CardinalSplineTo.prototype.initWithDuration.call(this, dt, points, 0.5);
    },

    /**
     * returns a new clone of the action
     * @returns {CatmullRomBy}
     */
    clone:function () {
        var action = new CatmullRomBy();
        action.initWithDuration(this._duration, copyControlPoints(this._points));
        return action;
    }
});

/**
 * Creates an action with a Cardinal Spline array of points and tension
 * @function
 * @param dt - * @param points - * @returns {CatmullRomBy}
 * @example
 * var action1 = catmullRomBy(3, array);
 */
catmullRomBy = function (dt: any, points: any) {
    return new CatmullRomBy(dt, points);
};
/**
 * Please use catmullRomBy instead
 * Creates an action with a Cardinal Spline array of points and tension
 * @static
 * @deprecated since v3.0 please catmullRomBy(dt, points) instead.
 */
CatmullRomBy.create = catmullRomBy;
