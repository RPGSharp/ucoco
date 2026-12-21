export let visibleRect: any
import { p } from '../cocoa/uGeometry.js'
/**
 * visibleRect is a singleton object which defines the actual visible rect of the current view,
 * it should represent the same rect as view.getViewportRect()
 *
 * - topLeft (Point): Top left coordinate of the screen related to the game scene
 * - topRight (Point): Top right coordinate of the screen related to the game scene
 * - top (Point): Top center coordinate of the screen related to the game scene
 * - bottomLeft (Point): Bottom left coordinate of the screen related to the game scene
 * - bottomRight (Point): Bottom right coordinate of the screen related to the game scene
 * - bottom (Point): Bottom center coordinate of the screen related to the game scene
 * - center (Point): Center coordinate of the screen related to the game scene
 * - left (Point): Left center coordinate of the screen related to the game scene
 * - right (Point): Right center coordinate of the screen related to the game scene
 * - width (Number): Width of the screen
 * - height (Number): Height of the screen
 *
 */
visibleRect = {
    topLeft:p(0,0),
    topRight:p(0,0),
    top:p(0,0),
    bottomLeft:p(0,0),
    bottomRight:p(0,0),
    bottom:p(0,0),
    center:p(0,0),
    left:p(0,0),
    right:p(0,0),
    width:0,
    height:0,

    /**
     * initialize
     * @param value - visibleRect (Type: Rect)
     */
    init:function(visibleRect: any){

        var w = this.width = visibleRect.width;
        var h = this.height = visibleRect.height;
        var l = visibleRect.x,
            b = visibleRect.y,
            t = b + h,
            r = l + w;

        //top
        this.topLeft.x = l;
        this.topLeft.y = t;
        this.topRight.x = r;
        this.topRight.y = t;
        this.top.x = l + w/2;
        this.top.y = t;

        //bottom
        this.bottomLeft.x = l;
        this.bottomLeft.y = b;
        this.bottomRight.x = r;
        this.bottomRight.y = b;
        this.bottom.x = l + w/2;
        this.bottom.y = b;

        //center
        this.center.x = l + w/2;
        this.center.y = b + h/2;

        //left
        this.left.x = l;
        this.left.y = b + h/2;

        //right
        this.right.x = r;
        this.right.y = b + h/2;
    }
};