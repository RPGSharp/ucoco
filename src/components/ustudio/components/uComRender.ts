import { Component } from './uComponent.js'
import { uStudio } from '../CocoStudio.js'
/**
 * The render component for Cocostudio.
 * @class * @extends uStudio.Component
 */
uStudio.ComRender = uStudio.Component.extend(/** @lends uStudio.ComRender# */{
    _render: null,
    /**
     * Construction of uStudio.ComRender
     * @param node - * @param comName - */
    ctor: function (node: any, comName: any) {
        Component.prototype.ctor.call(this);
        this._render = node;
        this._name = comName;
        this.isRenderer = true;
        uStudio.ComRender.prototype.init.call(this);
    },

    /**
     * The callback calls when a render component enter stage.
     */
    onEnter: function () {
        if (this._owner)
            this._owner.addChild(this._render);
    },

    /**
     * The callback calls when a render component exit stage.
     */
    onExit: function () {
        if (this._owner) {
            this._owner.removeChild(this._render, true);
            this._render = null;
        }
    },

    /**
     * Returns a render node
     * @returns {Node}
     */
    getNode: function () {
        return this._render;
    },

    /**
     * Sets a render node to component.
     * @param node - */
    setNode: function (node: any) {
        this._render = node;
    }
});

/**
 * allocates and initializes a ComRender.
 * @deprecated since v3.0, please use new construction instead.
 * @returns {uStudio.ComRender}
 * @example
 * // example
 * var com = uStudio.ComRender.create();
 */
uStudio.ComRender.create = function (node: any, comName: any) {
    return new uStudio.ComRender(node, comName);
};
