import { p as _uPoint } from '../../../../core/cocoa/uGeometry.js'
import { p } from '../../../../core/cocoa/uGeometry.js'
import { rectContainsPoint } from '../../../../core/cocoa/uGeometry.js'
import { rect } from '../../../../core/cocoa/uGeometry.js'
import { uStudio } from '../../CocoStudio.js'
var ENABLE_PHYSICS_DETECT = false;
uStudio.fmodf = function (x: any, y: any) {
    while (x > y) {
        x -= y;
    }
    return x;
};
var CC_SAFE_RELEASE = function (obj: any) {
    if (obj && obj.release) {
        obj.release();
    }
};

uStudio.isSpriteContainPoint = function (sprite: any, point: any, outPoint: any) {
    var p = sprite.convertToNodeSpace(point);
    if (outPoint) {
        outPoint.x = p.x;
        outPoint.y = p.y;
    }
    var s = sprite.getContentSize();
    return rectContainsPoint(rect(0, 0, s.width, s.height), p);
};
uStudio.SPRITE_CONTAIN_POINT = uStudio.isSpriteContainPoint;
uStudio.SPRITE_CONTAIN_POINT_WITH_RETURN = uStudio.isSpriteContainPoint;

uStudio.extBezierTo = function (t: any, point1: any, point2: any, point3: any, point4: any) {
    var p = _uPoint(0, 0);
    if (point3 && !point4) {
        p.x = Math.pow((1 - t), 2) * point1.x + 2 * t * (1 - t) * point2.x + Math.pow(t, 2) * point3.x;
        p.y = Math.pow((1 - t), 2) * point1.y + 2 * t * (1 - t) * point2.y + Math.pow(t, 2) * point3.y;
    }
    if (point4) {
        p.x = point1.x * Math.pow((1 - t), 3) + 3 * t * point2.x * Math.pow((1 - t), 2) + 3 * point3.x * Math.pow(t, 2) * (1 - t) + point4.x * Math.pow(t, 3);
        p.y = point1.y * Math.pow((1 - t), 3) + 3 * t * point2.y * Math.pow((1 - t), 2) + 3 * point3.y * Math.pow(t, 2) * (1 - t) + point4.y * Math.pow(t, 3);
    }
    return p;
};

uStudio.extCircleTo = function (t: any, center: any, radius: any, fromRadian: any, radianDif: any) {
    var p = _uPoint(0, 0);
    p.x = center.x + radius * Math.cos(fromRadian + radianDif * t);
    p.y = center.y + radius * Math.sin(fromRadian + radianDif * t);
    return p;
};