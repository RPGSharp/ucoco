export let POINT_EPSILON: any
export let pNeg: any
export let pAdd: any
export let pSub: any
export let pMult: any
export let pMidpoint: any
export let pDot: any
export let pCross: any
export let pPerp: any
export let pRPerp: any
export let pProject: any
export let pRotate: any
export let pUnrotate: any
export let pLengthSQ: any
export let pDistanceSQ: any
export let pLength: any
export let pDistance: any
export let pNormalize: any
export let pForAngle: any
export let pToAngle: any
export let clampf: any
export let pClamp: any
export let pFromSize: any
export let pCompOp: any
export let pLerp: any
export let pFuzzyEqual: any
export let pCompMult: any
export let pAngleSigned: any
export let pAngle: any
export let pRotateByAngle: any
export let pLineIntersect: any
export let pSegmentIntersect: any
export let pIntersectPoint: any
export let pSameAs: any
export let pZeroIn: any
export let pIn: any
export let pMultIn: any
export let pSubIn: any
export let pAddIn: any
export let pNormalizeIn: any
import { p } from '../cocoa/uGeometry.js'
/**
 * <p>Point extensions based on Chipmunk's cpVect file.<br />
 * These extensions work both with Point</p>
 *
 * <p>The "ccp" prefix means: "CoCos2d Point"</p>
 *
 * <p> //Examples:<br />
 * - pAdd( p(1,1), p(2,2) ); // preferred cocos2d way<br />
 * - pAdd( p(1,1), p(2,2) ); // also ok but more verbose<br />
 * - pAdd( cpv(1,1), cpv(2,2) ); // mixing chipmunk and cocos2d (avoid)</p>
 */

/**
 * smallest such that 1.0+FLT_EPSILON != 1.0
 * @constant
 * @type Number
 */
POINT_EPSILON = parseFloat('1.192092896e-07F');

/**
 * Returns opposite of point.
 * @param point - * @returns {Point}
 */
pNeg = function (point: any) {
    return p(-point.x, -point.y);
};

/**
 * Calculates sum of two points.
 * @param v1 - * @param v2 - * @returns {Point}
 */
pAdd = function (v1: any, v2: any) {
    return p(v1.x + v2.x, v1.y + v2.y);
};

/**
 * Calculates difference of two points.
 * @param v1 - * @param v2 - * @returns {Point}
 */
pSub = function (v1: any, v2: any) {
    return p(v1.x - v2.x, v1.y - v2.y);
};

/**
 * Returns point multiplied by given factor.
 * @param point - * @param floatVar - * @returns {Point}
 */
pMult = function (point: any, floatVar: any) {
    return p(point.x * floatVar, point.y * floatVar);
};

/**
 * Calculates midpoint between two points.
 * @param v1 - * @param v2 - * @returns {Point}
 */
pMidpoint = function (v1: any, v2: any) {
    return pMult(pAdd(v1, v2), 0.5);
};

/**
 * Calculates dot product of two points.
 * @param v1 - * @param v2 - * @returns {Number}
 */
pDot = function (v1: any, v2: any) {
    return v1.x * v2.x + v1.y * v2.y;
};

/**
 * Calculates cross product of two points.
 * @param v1 - * @param v2 - * @returns {Number}
 */
pCross = function (v1: any, v2: any) {
    return v1.x * v2.y - v1.y * v2.x;
};

/**
 * Calculates perpendicular of v, rotated 90 degrees counter-clockwise -- cross(v, perp(v)) >= 0
 * @param point - * @returns {Point}
 */
pPerp = function (point: any) {
    return p(-point.y, point.x);
};

/**
 * Calculates perpendicular of v, rotated 90 degrees clockwise -- cross(v, rperp(v)) <= 0
 * @param point - * @returns {Point}
 */
pRPerp = function (point: any) {
    return p(point.y, -point.x);
};

/**
 * Calculates the projection of v1 over v2.
 * @param v1 - * @param v2 - * @returns {Point}
 */
pProject = function (v1: any, v2: any) {
    return pMult(v2, pDot(v1, v2) / pDot(v2, v2));
};

/**
 * Rotates two points.
 * @param v1 - * @param v2 - * @returns {Point}
 */
pRotate = function (v1: any, v2: any) {
    return p(v1.x * v2.x - v1.y * v2.y, v1.x * v2.y + v1.y * v2.x);
};

/**
 * Unrotates two points.
 * @param v1 - * @param v2 - * @returns {Point}
 */
pUnrotate = function (v1: any, v2: any) {
    return p(v1.x * v2.x + v1.y * v2.y, v1.y * v2.x - v1.x * v2.y);
};

/**
 * Calculates the square length of a Point (not calling sqrt() )
 * @param v - *@returns {Number}
 */
pLengthSQ = function (v: any) {
    return pDot(v, v);
};

/**
 * Calculates the square distance between two points (not calling sqrt() )
 * @param point1 - * @param point2 - * @returns {Number}
 */
pDistanceSQ = function(point1: any, point2: any){
    return pLengthSQ(pSub(point1,point2));
};

/**
 * Calculates distance between point an origin
 * @param v - * @returns {Number}
 */
pLength = function (v: any) {
    return Math.sqrt(pLengthSQ(v));
};

/**
 * Calculates the distance between two points
 * @param v1 - * @param v2 - * @returns {Number}
 */
pDistance = function (v1: any, v2: any) {
    return pLength(pSub(v1, v2));
};

/**
 * Returns point multiplied to a length of 1.
 * @param v - * @returns {Point}
 */
pNormalize = function (v: any) {
    var n = pLength(v);
    return n === 0 ? p(v) : pMult(v, 1.0 / n);
};

/**
 * Converts radians to a normalized vector.
 * @param a - * @returns {Point}
 */
pForAngle = function (a: any) {
    return p(Math.cos(a), Math.sin(a));
};

/**
 * Converts a vector to radians.
 * @param v - * @returns {Number}
 */
pToAngle = function (v: any) {
    return Math.atan2(v.y, v.x);
};

/**
 * Clamp a value between from and to.
 * @param value - * @param min_inclusive - * @param max_inclusive - * @returns {Number}
 */
clampf = function (value: any, min_inclusive: any, max_inclusive: any) {
    if (min_inclusive > max_inclusive) {
        var temp = min_inclusive;
        min_inclusive = max_inclusive;
        max_inclusive = temp;
    }
    return value < min_inclusive ? min_inclusive : value < max_inclusive ? value : max_inclusive;
};

/**
 * Clamp a point between from and to.
 * @param p - * @param min_inclusive - * @param max_inclusive - * @returns {Point}
 */
pClamp = function (p: any, min_inclusive: any, max_inclusive: any) {
    return p(clampf(p.x, min_inclusive.x, max_inclusive.x), clampf(p.y, min_inclusive.y, max_inclusive.y));
};

/**
 * Quickly convert Size to a Point
 * @param s - * @returns {Point}
 */
pFromSize = function (s: any) {
    return p(s.width, s.height);
};

/**
 * Run a math operation function on each point component <br />
 * Math.abs, Math.fllor, Math.ceil, Math.round.
 * @param p - * @param opFunc - * @returns {Point}
 * @example
 * //For example: let's try to take the floor of x,y
 * var p = pCompOp(p(10,10),Math.abs);
 */
pCompOp = function (p: any, opFunc: any) {
    return p(opFunc(p.x), opFunc(p.y));
};

/**
 * Linear Interpolation between two points a and b
 * alpha == 0 ? a
 * alpha == 1 ? b
 * otherwise a value between a..b
 * @param a - * @param b - * @param alpha - * @returns {Point}
 */
pLerp = function (a: any, b: any, alpha: any) {
    return pAdd(pMult(a, 1 - alpha), pMult(b, alpha));
};

/**
 * @param a - * @param b - * @param variance - * @returns {Boolean} if points have fuzzy equality which means equal with some degree of variance.
 */
pFuzzyEqual = function (a: any, b: any, variance: any) {
    if (a.x - variance <= b.x && b.x <= a.x + variance) {
        if (a.y - variance <= b.y && b.y <= a.y + variance)
            return true;
    }
    return false;
};

/**
 * Multiplies a nd b components, a.x*b.x, a.y*b.y
 * @param a - * @param b - * @returns {Point}
 */
pCompMult = function (a: any, b: any) {
    return p(a.x * b.x, a.y * b.y);
};

/**
 * @param a - * @param b - * @returns {Number} the signed angle in radians between two vector directions
 */
pAngleSigned = function (a: any, b: any) {
    var a2 = pNormalize(a);
    var b2 = pNormalize(b);
    var angle = Math.atan2(a2.x * b2.y - a2.y * b2.x, pDot(a2, b2));
    if (Math.abs(angle) < POINT_EPSILON)
        return 0.0;
    return angle;
};

/**
 * @param a - * @param b - * @returns {Number} the angle in radians between two vector directions
 */
pAngle = function (a: any, b: any) {
    var angle = Math.acos(pDot(pNormalize(a), pNormalize(b)));
    if (Math.abs(angle) < POINT_EPSILON) return 0.0;
    return angle;
};

/**
 * Rotates a point counter clockwise by the angle around a pivot
 * @param v - v is the point to rotate
 * @param pivot - pivot is the pivot, naturally
 * @param angle - angle is the angle of rotation cw in radians
 * @returns {Point} the rotated point
 */
pRotateByAngle = function (v: any, pivot: any, angle: any) {
    var r = pSub(v, pivot);
    var cosa = Math.cos(angle), sina = Math.sin(angle);
    var t = r.x;
    r.x = t * cosa - r.y * sina + pivot.x;
    r.y = t * sina + r.y * cosa + pivot.y;
    return r;
};

/**
 * A general line-line intersection test
 * indicating successful intersection of a line<br />
 * note that to truly test intersection for segments we have to make<br />
 * sure that s & t lie within [0..1] and for rays, make sure s & t > 0<br />
 * the hit point is        p3 + t * (p4 - p3);<br />
 * the hit point also is    p1 + s * (p2 - p1);
 * @param A - A is the startpoint for the first line P1 = (p1 - p2).
 * @param B - B is the endpoint for the first line P1 = (p1 - p2).
 * @param C - C is the startpoint for the second line P2 = (p3 - p4).
 * @param D - D is the endpoint for the second line P2 = (p3 - p4).
 * @param retP - retP.x is the range for a hitpoint in P1 (pa = p1 + s*(p2 - p1)), <br />
 * retP.y is the range for a hitpoint in P3 (pa = p2 + t*(p4 - p3)).
 * @returns {Boolean}
 */
pLineIntersect = function (A: any, B: any, C: any, D: any, retP: any) {
    if ((A.x === B.x && A.y === B.y) || (C.x === D.x && C.y === D.y)) {
        return false;
    }
    var BAx = B.x - A.x;
    var BAy = B.y - A.y;
    var DCx = D.x - C.x;
    var DCy = D.y - C.y;
    var ACx = A.x - C.x;
    var ACy = A.y - C.y;

    var denom = DCy * BAx - DCx * BAy;

    retP.x = DCx * ACy - DCy * ACx;
    retP.y = BAx * ACy - BAy * ACx;

    if (denom === 0) {
        if (retP.x === 0 || retP.y === 0) {
            // Lines incident
            return true;
        }
        // Lines parallel and not incident
        return false;
    }

    retP.x = retP.x / denom;
    retP.y = retP.y / denom;

    return true;
};

/**
 * ccpSegmentIntersect return YES if Segment A-B intersects with segment C-D.
 * @param A - * @param B - * @param C - * @param D - * @returns {Boolean}
 */
pSegmentIntersect = function (A: any, B: any, C: any, D: any) {
    var retP = p(0, 0);
    if (pLineIntersect(A, B, C, D, retP))
        if (retP.x >= 0.0 && retP.x <= 1.0 && retP.y >= 0.0 && retP.y <= 1.0)
            return true;
    return false;
};

/**
 * ccpIntersectPoint return the intersection point of line A-B, C-D
 * @param A - * @param B - * @param C - * @param D - * @returns {Point}
 */
pIntersectPoint = function (A: any, B: any, C: any, D: any) {
    var retP = p(0, 0);

    if (pLineIntersect(A, B, C, D, retP)) {
        // Point of intersection
        var P = p(0, 0);
        P.x = A.x + retP.x * (B.x - A.x);
        P.y = A.y + retP.x * (B.y - A.y);
        return P;
    }

    return p(0,0);
};

/**
 * check to see if both points are equal
 * @param A - A ccp a
 * @param B - B ccp b to be compared
 * @returns {Boolean} the true if both ccp are same
 */
pSameAs = function (A: any, B: any) {
    if ((A != null) && (B != null)) {
        return (A.x === B.x && A.y === B.y);
    }
    return false;
};



// High Performance In Place Operationrs ---------------------------------------

/**
 * sets the position of the point to 0
 * @param v - */
pZeroIn = function(v: any) {
    v.x = 0;
    v.y = 0;
};

/**
 * copies the position of one point to another
 * @param v1 - * @param v2 - */
pIn = function(v1: any, v2: any) {
    v1.x = v2.x;
    v1.y = v2.y;
};

/**
 * multiplies the point with the given factor (inplace)
 * @param point - * @param floatVar - */
pMultIn = function(point: any, floatVar: any) {
    point.x *= floatVar;
    point.y *= floatVar;
};

/**
 * subtracts one point from another (inplace)
 * @param v1 - * @param v2 - */
pSubIn = function(v1: any, v2: any) {
    v1.x -= v2.x;
    v1.y -= v2.y;
};

/**
 * adds one point to another (inplace)
 * @param v1 - * @param v2 - */
pAddIn = function(v1: any, v2: any) {
    v1.x += v2.x;
    v1.y += v2.y;
};

/**
 * normalizes the point (inplace)
 * @param v - */
pNormalizeIn = function(v: any) {
    var n = Math.sqrt(v.x * v.x + v.y * v.y);
    if (n !== 0)
        pMultIn(v, 1.0 / n);
};
