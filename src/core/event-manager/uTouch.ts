export let Touch: any
import { Class } from '../platform/uClass.js'
import { pSub } from '../support/uPointExtension.js'
import { log } from '../../components/uDebugger.js'
import { p } from '../cocoa/uGeometry.js'
import { view } from '../../components/uBoot.js'
/**
 * The touch event class
 * @class * @extends Class
 *
 * @param x - * @param y - * @param id - */
Touch = Class.extend(/** @lends Touch# */{
    _lastModified: 0,
    _point:null,
    _prevPoint:null,
    _id:0,
    _startPointCaptured: false,
    _startPoint:null,

    ctor:function (x: any, y: any, id: any) {
        this.setTouchInfo(id, x, y);
    },

    /**
     * Returns the current touch location in OpenGL coordinates
     * @returns {Point}
     */
    getLocation:function () {
        //TODO
        //return director.convertToGL(this._point);
        return {x: this._point.x, y: this._point.y};
    },

	/**
	 * Returns X axis location value
	 * @returns {number}
	 */
	getLocationX: function () {
		return this._point.x;
	},

	/**
     * Returns Y axis location value
	 * @returns {number}
	 */
	getLocationY: function () {
		return this._point.y;
	},

    /**
     * Returns the previous touch location in OpenGL coordinates
     * @returns {Point}
     */
    getPreviousLocation:function () {
        //TODO
        //return director.convertToGL(this._prevPoint);
        return {x: this._prevPoint.x, y: this._prevPoint.y};
    },

    /**
     * Returns the start touch location in OpenGL coordinates
     * @returns {Point}
     */
    getStartLocation: function() {
        //TODO
        //return director.convertToGL(this._startPoint);
        return {x: this._startPoint.x, y: this._startPoint.y};
    },

    /**
     * Returns the delta distance from the previous touche to the current one in screen coordinates
     * @returns {Point}
     */
    getDelta:function () {
        return pSub(this._point, this._prevPoint);
    },

    /**
     * Returns the current touch location in screen coordinates
     * @returns {Point}
     */
    getLocationInView: function() {
        return {x: this._point.x, y: this._point.y};
    },

    /**
     * Returns the previous touch location in screen coordinates
     * @returns {Point}
     */
    getPreviousLocationInView: function(){
        return {x: this._prevPoint.x, y: this._prevPoint.y};
    },

    /**
     * Returns the start touch location in screen coordinates
     * @returns {Point}
     */
    getStartLocationInView: function(){
        return {x: this._startPoint.x, y: this._startPoint.y};
    },

    /**
     * Returns the id of Touch
     * @returns {Number}
     */
    getID:function () {
        return this._id;
    },

    /**
     * Returns the id of Touch
     * @returns {Number}
     * @deprecated since v3.0, please use getID() instead
     */
    getId:function () {
        log("getId is deprecated. Please use getID instead.");
        return this._id;
    },

    /**
     * Sets information to touch
     * @param id - * @param x - * @param y - */
    setTouchInfo:function (id: any, x: any, y: any) {
        this._prevPoint = this._point;
        this._point = p(x || 0, y || 0);
        this._id = id;
        if (!this._startPointCaptured) {
            this._startPoint = p(this._point);
            view._convertPointWithScale(this._startPoint);
            this._startPointCaptured = true;
        }
    },

    _setPoint: function(x: any, y: any){
        if(y === undefined){
            this._point.x = x.x;
            this._point.y = x.y;
        }else{
            this._point.x = x;
            this._point.y = y;
        }
    },

    _setPrevPoint:function (x: any, y: any) {
        if(y === undefined)
            this._prevPoint = p(x.x, x.y);
        else
            this._prevPoint = p(x || 0, y || 0);
    }
});