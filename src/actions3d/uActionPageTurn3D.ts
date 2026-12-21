import { p } from '../core/cocoa/uGeometry.js'
export let PageTurn3D: any
export let pageTurn3D: any
import { Grid3DAction } from './uActionGrid.js'
import { Grid3D } from '../effects/uGrid.js'
/**
 * <p>
 *     This action simulates a page turn from the bottom right hand corner of the screen.     <br/>
 *     It's not much use by itself but is used by the PageTurnTransition.                     <br/>
 *                                                                                            <br/>
 *     Based on an original paper by L Hong et al.                                            <br/>
 *     http://www.parc.com/publication/1638/turning-pages-of-3d-electronic-books.html
 * </p>
 * @class * @extends Grid3DAction
 */
PageTurn3D = Grid3DAction.extend(/** @lends PageTurn3D# */{
    getGrid: function(){
        var result = new Grid3D(this._gridSize, undefined, undefined, this._gridNodeTarget.getGridRect());
        result.setNeedDepthTestForBlit(true);
        return result;
    },

    clone: function(){
       var ret = new PageTurn3D();
        ret.initWithDuration(this._duration, this._gridSize);
        return ret;
    },

    /**
     * Update each tick                                         <br/>
     * Time is the percentage of the way through the duration
     */
    update:function (time: any) {
        var tt = Math.max(0, time - 0.25);
        var deltaAy = (tt * tt * 500);
        var ay = -100 - deltaAy;

        var deltaTheta = Math.sqrt(time);
        var theta = deltaTheta>0.5?Math.PI/2 *deltaTheta : Math.PI/2*(1-deltaTheta);
        var rotateByYAxis = (2-time)*Math.PI;

        var sinTheta = Math.sin(theta);
        var cosTheta = Math.cos(theta);

        var locGridSize = this._gridSize;
        var locVer = p(0, 0);
        for (var i = 0; i <= locGridSize.width; ++i) {
            for (var j = 0; j <= locGridSize.height; ++j) {
                locVer.x = i;
                locVer.y = j;
                // Get original vertex
                var locP = this.getOriginalVertex(locVer);

                locP.x -= this.getGridRect().x;
                var R = Math.sqrt((locP.x * locP.x) + ((locP.y - ay) * (locP.y - ay)));
                var r = R * sinTheta;
                var alpha = Math.asin(locP.x / R);
                var beta = alpha / sinTheta;
                var cosBeta = Math.cos(beta);

                // If beta > PI then we've wrapped around the cone
                // Reduce the radius to stop these points interfering with others
                if (beta <= Math.PI)
                    locP.x = ( r * Math.sin(beta));
                else
                    locP.x = 0;     //Force X = 0 to stop wrapped points

                locP.y = ( R + ay - ( r * (1 - cosBeta) * sinTheta));

                // We scale z here to avoid the animation being
                // too much bigger than the screen due to perspectve transform
                locP.z = (r * ( 1 - cosBeta ) * cosTheta);// "100" didn't work for
                locP.x = locP.z * Math.sin(rotateByYAxis) + locP.x * Math.cos(rotateByYAxis);
                locP.z = locP.z * Math.cos(rotateByYAxis) - locP.x * Math.cos(rotateByYAxis);
                locP.z/= 7;
                //	Stop z coord from dropping beneath underlying page in a transition
                // issue #751
                if (locP.z < 0.5)
                    locP.z = 0.5;

                // Set new coords
                locP.x+= this.getGridRect().x;
                this.setVertex(locVer, locP);
            }
        }
    }
});

/**
 * create PageTurn3D action
 * @function
 * @param duration - * @param gridSize - * @returns {PageTurn3D}
 */
pageTurn3D = function (duration: any, gridSize: any) {
    return new PageTurn3D(duration, gridSize);
};
/**
 * Please use pageTurn3D instead
 * create PageTurn3D action
 * @param duration - * @param gridSize - * @returns {PageTurn3D}
 * @static
 * @deprecated since v3.0 please use pageTurn3D instead.
 */
PageTurn3D.create = pageTurn3D;