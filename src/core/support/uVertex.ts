export let vertexLineToPolygon: any
export let vertexLineIntersect: any
export let vertexListIsClockwise: any
import { p } from '../cocoa/uGeometry.js'
import { pPerp } from './uPointExtension.js'
import { pNormalize } from './uPointExtension.js'
import { pSub } from './uPointExtension.js'
import { pDot } from './uPointExtension.js'
import { degreesToRadians } from '../platform/uMacro.js'
import { pMidpoint } from './uPointExtension.js'
import { pMult } from './uPointExtension.js'
import { vertex2 } from '../platform/uTypes.js'
import { pCross } from './uPointExtension.js'
/**
 * converts a line to a polygon
 * @param points - * @param stroke - * @param vertices - * @param offset - * @param nuPoints - */
vertexLineToPolygon = function (points: any, stroke: any, vertices: any, offset: any, nuPoints: any) {
    nuPoints += offset;
    if (nuPoints <= 1)
        return;

    stroke *= 0.5;
    var idx: any;
    var nuPointsMinus = nuPoints - 1;
    for (var i = offset; i < nuPoints; i++) {
        idx = i * 2;
        var p1 = p(points[i * 2], points[i * 2 + 1]);
        var perpVector: any;

        if (i === 0)
            perpVector = pPerp(pNormalize(pSub(p1, p(points[(i + 1) * 2], points[(i + 1) * 2 + 1]))));
        else if (i === nuPointsMinus)
            perpVector = pPerp(pNormalize(pSub(p(points[(i - 1) * 2], points[(i - 1) * 2 + 1]), p1)));
        else {
            var p0 = p(points[(i - 1) * 2], points[(i - 1) * 2 + 1]);
            var p2 = p(points[(i + 1) * 2], points[(i + 1) * 2 + 1]);

            var p2p1 = pNormalize(pSub(p2, p1));
            var p0p1 = pNormalize(pSub(p0, p1));

            // Calculate angle between vectors
            var angle = Math.acos(pDot(p2p1, p0p1));

            if (angle < degreesToRadians(70))
                perpVector = pPerp(pNormalize(pMidpoint(p2p1, p0p1)));
            else if (angle < degreesToRadians(170))
                perpVector = pNormalize(pMidpoint(p2p1, p0p1));
            else
                perpVector = pPerp(pNormalize(pSub(p2, p0)));
        }
        perpVector = pMult(perpVector, stroke);

        vertices[idx * 2] = p1.x + perpVector.x;
        vertices[idx * 2 + 1] = p1.y + perpVector.y;
        vertices[(idx + 1) * 2] = p1.x - perpVector.x;
        vertices[(idx + 1) * 2 + 1] = p1.y - perpVector.y;
    }

    // Validate vertexes
    offset = (offset === 0) ? 0 : offset - 1;
    for (i = offset; i < nuPointsMinus; i++) {
        idx = i * 2;
        var idx1 = idx + 2;

        var v1 = vertex2(vertices[idx * 2], vertices[idx * 2 + 1]);
        var v2 = vertex2(vertices[(idx + 1) * 2], vertices[(idx + 1) * 2 + 1]);
        var v3 = vertex2(vertices[idx1 * 2], vertices[idx1 * 2]);
        var v4 = vertex2(vertices[(idx1 + 1) * 2], vertices[(idx1 + 1) * 2 + 1]);

        //BOOL fixVertex = !ccpLineIntersect(ccp(p1.x, p1.y), ccp(p4.x, p4.y), ccp(p2.x, p2.y), ccp(p3.x, p3.y), &s, &t);
        var fixVertexResult: any = !vertexLineIntersect(v1.x, v1.y, v4.x, v4.y, v2.x, v2.y, v3.x, v3.y);
        if (!fixVertexResult.isSuccess)
            if (fixVertexResult.value < 0.0 || fixVertexResult.value > 1.0)
                fixVertexResult.isSuccess = true;

        if (fixVertexResult.isSuccess) {
            vertices[idx1 * 2] = v4.x;
            vertices[idx1 * 2 + 1] = v4.y;
            vertices[(idx1 + 1) * 2] = v3.x;
            vertices[(idx1 + 1) * 2 + 1] = v3.y;
        }
    }
};

/**
 * returns whether or not the line intersects
 * @param Ax - * @param Ay - * @param Bx - * @param By - * @param Cx - * @param Cy - * @param Dx - * @param Dy - * @returns {Object}
 */
vertexLineIntersect = function (Ax: any, Ay: any, Bx: any, By: any, Cx: any, Cy: any, Dx: any, Dy: any) {
    var distAB: any, theCos: any, theSin: any, newX: any;

    // FAIL: Line undefined
    if ((Ax === Bx && Ay === By) || (Cx === Dx && Cy === Dy))
        return {isSuccess:false, value:0};

    //  Translate system to make A the origin
    Bx -= Ax;
    By -= Ay;
    Cx -= Ax;
    Cy -= Ay;
    Dx -= Ax;
    Dy -= Ay;

    // Length of segment AB
    distAB = Math.sqrt(Bx * Bx + By * By);

    // Rotate the system so that point B is on the positive X axis.
    theCos = Bx / distAB;
    theSin = By / distAB;
    newX = Cx * theCos + Cy * theSin;
    Cy = Cy * theCos - Cx * theSin;
    Cx = newX;
    newX = Dx * theCos + Dy * theSin;
    Dy = Dy * theCos - Dx * theSin;
    Dx = newX;

    // FAIL: Lines are parallel.
    if (Cy === Dy) return {isSuccess:false, value:0};

    // Discover the relative position of the intersection in the line AB
    var t = (Dx + (Cx - Dx) * Dy / (Dy - Cy)) / distAB;

    // Success.
    return {isSuccess:true, value:t};
};

/**
 * returns wheter or not polygon defined by vertex list is clockwise
 * @param verts - * @returns {Boolean}
 */
vertexListIsClockwise = function(verts: any) {
    for (var i = 0, len = verts.length; i < len; i++) {
        var a = verts[i];
        var b = verts[(i + 1) % len];
        var c = verts[(i + 2) % len];

        if (pCross(pSub(b, a), pSub(c, b)) > 0)
            return false;
    }

    return true;
};