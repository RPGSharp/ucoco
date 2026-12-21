import { affineTransformMake } from '../../../../core/cocoa/uAffineTransform.js'
import { affineTransformInvert } from '../../../../core/cocoa/uAffineTransform.js'
import { affineTransformConcat } from '../../../../core/cocoa/uAffineTransform.js'
import { pointApplyAffineTransform } from '../../../../core/cocoa/uAffineTransform.js'
import { p } from '../../../../core/cocoa/uGeometry.js'
import { uStudio } from '../../CocoStudio.js'
/**
 *  use to calculate the matrix of node from parent node
 * @class uStudio.TransformHelp
 * @extend uStudio.Class
 */
uStudio.TransformHelp = uStudio.TransformHelp || uStudio.Class.extend({});

uStudio.TransformHelp.helpMatrix1 = affineTransformMake(1, 0, 0, 1, 0, 0);
uStudio.TransformHelp.helpMatrix2 = affineTransformMake(1, 0, 0, 1, 0, 0);
uStudio.TransformHelp.helpPoint1 = p(0, 0);
uStudio.TransformHelp.helpPoint2 = p(0, 0);
uStudio.TransformHelp.helpParentNode = {};

/**
 * Calculate a BaseData's transform matrix from parent node.
 * @function
 * @static
 * @param bone - * Constructor
 */
uStudio.TransformHelp.transformFromParent = function (bone: any, parentNode: any) {
    this.nodeToMatrix(bone, this.helpMatrix1);
    this.nodeToMatrix(parentNode, this.helpMatrix2);

    this.helpMatrix2 = affineTransformInvert(this.helpMatrix2);
    this.helpMatrix1 = affineTransformConcat(this.helpMatrix1, this.helpMatrix2);

    this.matrixToNode(this.helpMatrix1, bone);
};

uStudio.TransformHelp.transformToParent = function(node: any, parentNode: any){
    this.nodeToMatrix(node, this.helpMatrix1);
    this.nodeToMatrix(parentNode, this.helpMatrix2);

    this.helpMatrix1 = affineTransformConcat(this.helpMatrix1, this.helpMatrix2);

    this.matrixToNode(this.helpMatrix1, node);
};

uStudio.TransformHelp.transformFromParentWithoutScale = function(node: any, parentNode: any){
//    this.helpParentNode.copy(&parentNode);

    for(var p in parentNode){
        this.helpParentNode[p] = parentNode[p];
    }
    this.helpParentNode.scaleX = 1;
    this.helpParentNode.scaleY = 1;

    this.nodeToMatrix(node, this.helpMatrix1);
    this.nodeToMatrix(this.helpParentNode, this.helpMatrix2);

    this.helpMatrix2 = affineTransformInvert(this.helpMatrix2);
    this.helpMatrix1 = affineTransformConcat(this.helpMatrix1, this.helpMatrix2);

    this.matrixToNode(this.helpMatrix1, node);
};

uStudio.TransformHelp.transformToParentWithoutScale = function(node: any, parentNode: any){
    for(var p in parentNode){
        this.helpParentNode[p] = parentNode[p];
    }
    this.helpParentNode.scaleX = 1;
    this.helpParentNode.scaleY = 1;

    this.nodeToMatrix(node, this.helpMatrix1);
    this.nodeToMatrix(this.helpParentNode, this.helpMatrix2);

    this.helpMatrix1 = affineTransformConcat(this.helpMatrix1, this.helpMatrix2);

    this.matrixToNode(this.helpMatrix1, node);

};

/**
 * @function
 * @static
 * @param node - * @param matrix - */
uStudio.TransformHelp.nodeToMatrix = function (node: any, matrix: any) {
    if (node.skewX === -node.skewY) {
        var sine = Math.sin(node.skewX);
        var cosine = Math.cos(node.skewX);
        matrix.a = node.scaleX * cosine;
        matrix.b = node.scaleX * -sine;
        matrix.c = node.scaleY * sine;
        matrix.d = node.scaleY * cosine;
    } else {
        matrix.a = node.scaleX * Math.cos(node.skewY);
        matrix.b = node.scaleX * Math.sin(node.skewY);
        matrix.c = node.scaleY * Math.sin(node.skewX);
        matrix.d = node.scaleY * Math.cos(node.skewX);
    }
    matrix.tx = node.x;
    matrix.ty = node.y;
};

/**
 * @function
 * @static
 * @param matrix - * @param node - */
uStudio.TransformHelp.matrixToNode = function (matrix: any, node: any) {
    /*
     *  In as3 language, there is a function called "deltaTransformPoint", it calculate a point used give Transform
     *  but not used the tx, ty value. we simulate the function here
     */
    this.helpPoint1.x = 0;
    this.helpPoint1.y = 1;
    this.helpPoint1 = pointApplyAffineTransform(this.helpPoint1, matrix);
    this.helpPoint1.x -= matrix.tx;
    this.helpPoint1.y -= matrix.ty;

    this.helpPoint2.x = 1;
    this.helpPoint2.y = 0;
    this.helpPoint2 = pointApplyAffineTransform(this.helpPoint2, matrix);
    this.helpPoint2.x -= matrix.tx;
    this.helpPoint2.y -= matrix.ty;

    node.skewX = -(Math.atan2(this.helpPoint1.y, this.helpPoint1.x) - 1.5707964); //todo
    //node.skewX = -Math.atan2(this.helpPoint2.y, this.helpPoint2.x);
    node.skewY = Math.atan2(this.helpPoint2.y, this.helpPoint2.x);
    node.scaleX = Math.sqrt(matrix.a * matrix.a + matrix.b * matrix.b);
    node.scaleY = Math.sqrt(matrix.c * matrix.c + matrix.d * matrix.d);
    node.x = matrix.tx;
    node.y = matrix.ty;
};

/**
 * @function
 * @static
 * @param target - * @param source - */
uStudio.TransformHelp.nodeConcat = function (target: any, source: any) {
    target.x += source.x;
    target.y += source.y;
    target.skewX += source.skewX;
    target.skewY += source.skewY;
    target.scaleX += source.scaleX;
    target.scaleY += source.scaleY;
};

/**
 * @function
 * @static
 * @param target - * @param source - */
uStudio.TransformHelp.nodeSub = function (target: any, source: any) {
    target.x -= source.x;
    target.y -= source.y;
    target.skewX -= source.skewX;
    target.skewY -= source.skewY;
    target.scaleX -= source.scaleX;
    target.scaleY -= source.scaleY;
};