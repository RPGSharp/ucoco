import { uStudio } from '../../CocoStudio.js'
/**
 * Decorative a display node for Cocos Armature
 * @class * @extends uStudio.Class
 */
uStudio.DecorativeDisplay = uStudio.Class.extend(/** @lends uStudio.DecorativeDisplay# */{
    _display: null,
    _colliderDetector: null,
    _displayData: null,

    ctor:function () {
        this._display = null;
        this._colliderDetector = null;
        this._displayData = null;

        //uStudio.DecorativeDisplay.prototype.init.call(this);
    },

    /**
     * Initializes a uStudio.DecorativeDisplay
     * @returns {boolean}
     */
    init:function () {
        return true;
    },

    /**
     * Sets display node to decorative
     * @param display - */
    setDisplay:function (display: any) {
        if(display._parent){
            display._parent.removeChild(display);
            delete display._parent;
        }
        this._display = display;
    },

    /**
     * Returns the display node
     * @returns {Node}
     */
    getDisplay:function () {
        return this._display;
    },

    /**
     * Sets collide detector
     * @param colliderDetector - */
    setColliderDetector:function (colliderDetector: any) {
        this._colliderDetector = colliderDetector;
    },

    /**
     * Returns collide detector
     * @returns {uStudio.ColliderDetector}
     */
    getColliderDetector:function () {
        return this._colliderDetector;
    },

    /**
     * Sets display data
     * @param displayData - */
    setDisplayData:function (displayData: any) {
        this._displayData = displayData;
    },

    /**
     * Returns display data
     * @returns {uStudio.DisplayData}
     */
    getDisplayData:function () {
        return this._displayData;
    },

    release:function () {
        this._display = null;
        this._displayData = null;
        this._colliderDetector = null;
    }
});

/**
 * Allocates and initializes a decorative display.
 * @returns {uStudio.DecorativeDisplay}
 * @deprecated since v3.1, please use new construction instead
 */
uStudio.DecorativeDisplay.create = function () {
    return new uStudio.DecorativeDisplay();
};