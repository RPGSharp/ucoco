import { Component } from './uComponent.js'
import { uStudio } from '../CocoStudio.js'
/**
 * The controller component for Cocostudio.
 * @class * @extends uStudio.Component
 */
uStudio.ComController = uStudio.Component.extend(/** @lends uStudio.ComController# */{
    /**
     * Construction of uStudio.ComController.
     */
    ctor: function () {
        Component.prototype.ctor.call(this);
        this._name = "ComController";
        uStudio.ComController.prototype.init.call(this);
    },

    /**
     * The callback calls when controller component enter stage.
     * @override
     */
    onEnter: function () {
        if (this._owner !== null)
            this._owner.scheduleUpdate();
    },

    /**
     * Returns controller component whether is enabled
     * @returns {Boolean}
     */
    isEnabled: function () {
        return this._enabled;
    },

    /**
     * Sets controller component whether is enabled
     * @param bool - */
    setEnabled: function (bool: any) {
        this._enabled = bool;
    }
});
/**
 * Allocates and initializes a ComController.
 * @deprecated since v3.0, please use new construction instead.
 * @returns {uStudio.ComController}
 * @example
 * // example
 * var com = uStudio.ComController.create();
 */
uStudio.ComController.create = function () {
    return new uStudio.ComController();
};