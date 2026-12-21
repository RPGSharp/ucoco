// Legacy globals/types kept for type checking only; runtime behavior is unchanged.
declare const CardinalSplineAt: any
import { p } from './cocoa/uGeometry.js'
export let PI2: any
export let DrawingPrimitiveCanvas: any
import { Class } from './platform/uClass.js'
import { _renderContext } from '../components/uBoot.js'
import { getControlPointAt } from '../actions/uActionCatmullRom.js'
/**
 * @const
 * @type {number}
 */
PI2 = Math.PI * 2;

/**
 * Canvas of DrawingPrimitive implement version use for canvasMode
 * @class * @extends Class
 * @param renderContext - */
DrawingPrimitiveCanvas = Class.extend(/** @lends DrawingPrimitiveCanvas# */{
    _cacheArray:[],
    _renderContext:null,
    /**
     * Constructor of DrawingPrimitiveCanvas
     * @param renderContext - */
    ctor:function (renderContext: any) {
        this._renderContext = renderContext;
    },

    /**
     * draws a point given x and y coordinate measured in points
     * @override
     * @param point - * @param size - */
    drawPoint:function (point: any, size: any) {
        if (!size) {
            size = 1;
        }
        var ctx = this._renderContext.getContext();
        ctx.beginPath();
        ctx.arc(point.x, -point.y, size, 0, Math.PI * 2, false);
        ctx.closePath();
        ctx.fill();
    },

    /**
     * draws an array of points.
     * @override
     * @param points - point of array
     * @param numberOfPoints - * @param size - */
    drawPoints:function (points: any, numberOfPoints: any, size: any) {
        if (points == null)
            return;

        if (!size) {
            size = 1;
        }
        var locContext = this._renderContext.getContext();

        locContext.beginPath();
        for (var i = 0, len = points.length; i < len; i++)
            locContext.arc(points[i].x, -points[i].y, size, 0, Math.PI * 2, false);
        locContext.closePath();
        locContext.fill();
    },

    /**
     * draws a line given the origin and destination point measured in points
     * @override
     * @param origin - * @param destination - */
    drawLine:function (origin: any, destination: any) {
        var locContext = this._renderContext.getContext();
        locContext.beginPath();
        locContext.moveTo(origin.x , -origin.y );
        locContext.lineTo(destination.x, -destination.y );
        locContext.closePath();
        locContext.stroke();
    },

    /**
     * draws a rectangle given the origin and destination point measured in points.
     * @param origin - * @param destination - */
    drawRect:function (origin: any, destination: any) {
        //todo need optimize for performance
        this.drawLine(p(origin.x, origin.y), p(destination.x, origin.y));
        this.drawLine(p(destination.x, origin.y), p(destination.x, destination.y));
        this.drawLine(p(destination.x, destination.y), p(origin.x, destination.y));
        this.drawLine(p(origin.x, destination.y), p(origin.x, origin.y));
    },

    /**
     * draws a solid rectangle given the origin and destination point measured in points.
     * @param origin - * @param destination - * @param color - */
    drawSolidRect:function (origin: any, destination: any, color: any) {
        var vertices = [
            origin,
            p(destination.x, origin.y),
            destination,
            p(origin.x, destination.y)
        ];

        this.drawSolidPoly(vertices, 4, color);
    },

    /**
     * draws a polygon given a pointer to Point coordinates and the number of vertices measured in points.
     * @override
     * @param vertices - a pointer to Point coordinates
     * @param numOfVertices - the number of vertices measured in points
     * @param closePolygon - The polygon can be closed or open
     * @param {Boolean} [fill=] The polygon can be closed or open and optionally filled with current color
     */
    drawPoly:function (vertices: any, numOfVertices: any, closePolygon: any, fill: any) {
        fill = fill || false;

        if (vertices == null)
            return;

        if (vertices.length < 3)
            throw new Error("Polygon's point must greater than 2");

        var firstPoint = vertices[0], locContext = this._renderContext.getContext();
        locContext.beginPath();
        locContext.moveTo(firstPoint.x , -firstPoint.y );
        for (var i = 1, len = vertices.length; i < len; i++)
            locContext.lineTo(vertices[i].x , -vertices[i].y );

        if (closePolygon)
            locContext.closePath();

        if (fill)
            locContext.fill();
        else
            locContext.stroke();
    },

    /**
     * draws a solid polygon given a pointer to CGPoint coordinates, the number of vertices measured in points, and a color.
     * @param polygons - * @param numberOfPoints - * @param color - */
    drawSolidPoly:function (polygons: any, numberOfPoints: any, color: any) {
        this.setDrawColor(color.r, color.g, color.b, color.a);
        this.drawPoly(polygons, numberOfPoints, true, true);
    },

    /**
     * draws a circle given the center, radius and number of segments.
     * @override
     * @param center - center of circle
     * @param radius - * @param angle - angle in radians
     * @param segments - * @param {Boolean} [drawLineToCenter=]
     */
    drawCircle: function (center: any, radius: any, angle: any, segments: any, drawLineToCenter: any) {
        drawLineToCenter = drawLineToCenter || false;
        var locContext = this._renderContext.getContext();
        locContext.beginPath();
        var endAngle = angle - Math.PI * 2;
        locContext.arc(0 | (center.x ), 0 | -(center.y ), radius , -angle, -endAngle, false);
        if (drawLineToCenter) {
            locContext.lineTo(0 | (center.x ), 0 | -(center.y ));
        }
        locContext.stroke();
    },

    /**
     * draws a quad bezier path
     * @override
     * @param origin - * @param control - * @param destination - * @param segments - */
    drawQuadBezier:function (origin: any, control: any, destination: any, segments: any) {
        //this is OpenGL Algorithm
        var vertices = this._cacheArray;
        vertices.length =0;

        var t = 0.0;
        for (var i = 0; i < segments; i++) {
            var x = Math.pow(1 - t, 2) * origin.x + 2.0 * (1 - t) * t * control.x + t * t * destination.x;
            var y = Math.pow(1 - t, 2) * origin.y + 2.0 * (1 - t) * t * control.y + t * t * destination.y;
            vertices.push(p(x, y));
            t += 1.0 / segments;
        }
        vertices.push(p(destination.x, destination.y));

        this.drawPoly(vertices, segments + 1, false, false);
    },

    /**
     * draws a cubic bezier path
     * @override
     * @param origin - * @param control1 - * @param control2 - * @param destination - * @param segments - */
    drawCubicBezier:function (origin: any, control1: any, control2: any, destination: any, segments: any) {
        //this is OpenGL Algorithm
        var vertices = this._cacheArray;
        vertices.length =0;

        var t = 0;
        for (var i = 0; i < segments; i++) {
            var x = Math.pow(1 - t, 3) * origin.x + 3.0 * Math.pow(1 - t, 2) * t * control1.x + 3.0 * (1 - t) * t * t * control2.x + t * t * t * destination.x;
            var y = Math.pow(1 - t, 3) * origin.y + 3.0 * Math.pow(1 - t, 2) * t * control1.y + 3.0 * (1 - t) * t * t * control2.y + t * t * t * destination.y;
            vertices.push(p(x , y ));
            t += 1.0 / segments;
        }
        vertices.push(p(destination.x , destination.y));

        this.drawPoly(vertices, segments + 1, false, false);
    },

    /**
     * draw a CatmullRom curve
     * @override
     * @param points - * @param segments - */
    drawCatmullRom:function (points: any, segments: any) {
        this.drawCardinalSpline(points, 0.5, segments);
    },

    /**
     * draw a cardinal spline path
     * @override
     * @param config - * @param tension - * @param segments - */
    drawCardinalSpline:function (config: any, tension: any, segments: any) {
        //lazy_init();
        _renderContext.setStrokeStyle("rgba(255,255,255,1)");
        var points = this._cacheArray;
        points.length = 0;
        var p: any, lt: any;
        var deltaT = 1.0 / config.length;

        for (var i = 0; i < segments + 1; i++) {
            var dt = i / segments;

            // border
            if (dt === 1) {
                p = config.length - 1;
                lt = 1;
            } else {
                p = 0 | (dt / deltaT);
                lt = (dt - deltaT * p) / deltaT;
            }

            // Interpolate
            var newPos = CardinalSplineAt(
                getControlPointAt(config, p - 1),
                getControlPointAt(config, p - 0),
                getControlPointAt(config, p + 1),
                getControlPointAt(config, p + 2),
                tension, lt);
            points.push(newPos);
        }
        this.drawPoly(points, segments + 1, false, false);
    },

    /**
     * draw an image
     * @override
     * @param image - * @param sourcePoint - * @param sourceSize - * @param destPoint - * @param destSize - */
    drawImage:function (image: any, sourcePoint: any, sourceSize: any, destPoint: any, destSize: any) {
        var len = arguments.length;
        var ctx = this._renderContext.getContext();
        switch (len) {
            case 2:
                var height = image.height;
                ctx.drawImage(image, sourcePoint.x, -(sourcePoint.y + height));
                break;
            case 3:
                ctx.drawImage(image, sourcePoint.x, -(sourcePoint.y + sourceSize.height), sourceSize.width, sourceSize.height);
                break;
            case 5:
                ctx.drawImage(image, sourcePoint.x, sourcePoint.y, sourceSize.width, sourceSize.height, destPoint.x, -(destPoint.y + destSize.height),
                    destSize.width, destSize.height);
                break;
            default:
                throw new Error("Argument must be non-nil");
                break;
        }
    },

    /**
     * draw a star
     * @param ctx - canvas context
     * @param radius - * @param color - */
    drawStar:function (ctx: any, radius: any, color: any) {
        var wrapper = ctx || this._renderContext;
        var context = wrapper.getContext();
        var colorStr = "rgba(" + (0 | color.r) + "," + (0 | color.g) + "," + (0 | color.b);
        wrapper.setFillStyle(colorStr + ",1)");
        //context.fillStyle = colorStr + ",1)";
        var subRadius = radius / 10;

        context.beginPath();
        context.moveTo(-radius, radius);
        context.lineTo(0, subRadius);
        context.lineTo(radius, radius);
        context.lineTo(subRadius, 0);
        context.lineTo(radius, -radius);
        context.lineTo(0, -subRadius);
        context.lineTo(-radius, -radius);
        context.lineTo(-subRadius, 0);
        context.lineTo(-radius, radius);
        context.closePath();
        context.fill();

        var rg = context.createRadialGradient(0, 0, subRadius, 0, 0, radius);
        rg.addColorStop(0, colorStr + ", 1)");
        rg.addColorStop(0.3, colorStr + ", 0.8)");
        rg.addColorStop(1.0, colorStr + ", 0.0)");
        wrapper.setFillStyle(rg);
        //context.fillStyle = g1;
        context.beginPath();
        var startAngle_1 = 0;
        var endAngle_1 = PI2;
        context.arc(0, 0, radius - subRadius, startAngle_1, endAngle_1, false);
        context.closePath();
        context.fill();
    },

    /**
     * draw a color ball
     * @param ctx - canvas context
     * @param radius - * @param color - */
    drawColorBall:function (ctx: any, radius: any, color: any) {
        var wrapper = ctx || this._renderContext;
        var context = wrapper.getContext();
        var colorStr = "rgba(" +(0|color.r) + "," + (0|color.g) + "," + (0|color.b);
        var subRadius = radius / 10;

        var g1 = context.createRadialGradient(0, 0, subRadius, 0, 0, radius);
        g1.addColorStop(0, colorStr + ", 1)");
        g1.addColorStop(0.3, colorStr + ", 0.8)");
        g1.addColorStop(0.6, colorStr + ", 0.4)");
        g1.addColorStop(1.0, colorStr + ", 0.0)");
        wrapper.setFillStyle(g1);
        //context.fillStyle = g1;
        context.beginPath();
        var startAngle_1 = 0;
        var endAngle_1 = PI2;
        context.arc(0, 0, radius, startAngle_1, endAngle_1, false);
        context.closePath();
        context.fill();
    },

    /**
     * fill text
     * @param strText - * @param x - * @param y - */
    fillText:function (strText: any, x: any, y: any) {
        this._renderContext.getContext().fillText(strText, x, -y);
    },

    /**
     * set the drawing color with 4 unsigned bytes
     * @param r - red value (0 to 255)
     * @param g - green value (0 to 255)
     * @param b - blue value (0 to 255)
     * @param a - Alpha value (0 to 255)
     */
    setDrawColor:function (r: any, g: any, b: any, a: any) {
        this._renderContext.setFillStyle("rgba(" + r + "," + g + "," + b + "," + a / 255 + ")");
        this._renderContext.setStrokeStyle("rgba(" + r + "," + g + "," + b + "," + a / 255 + ")");
    },

    /**
     * set the point size in points. Default 1.
     * @param pointSize - */
    setPointSize:function (pointSize: any) {
    },

    /**
     * set the line width. Default 1.
     * @param width - */
    setLineWidth:function (width: any) {
        this._renderContext.getContext().lineWidth = width;
    }
});