import { Component } from './uComponent.js'
import { log } from '../../uDebugger.js'
import { loader } from '../../uBoot.js'
import { uStudio } from '../CocoStudio.js'
/**
 * The attribute component for Cocostudio.
 * @class * @extends uStudio.Component
 */
uStudio.ComAttribute = uStudio.Component.extend(/** @lends uStudio.ComAttribute# */{
    _jsonDict: null,
    _filePath: "",

    /**
     * Construction of uStudio.ComAttribute
     */
    ctor: function () {
        Component.prototype.ctor.call(this);
        this._jsonDict = {};
        this._filePath = "";
        this._name = "CCComAttribute";
        uStudio.ComAttribute.prototype.init.call(this);
    },

    /**
     * Initializes a uStudio.ComAttribute
     * @returns {boolean}
     */
    init: function () {
        this._jsonDict = {};
        return true;
    },

    /**
     * Sets int attribute
     * @param key - * @param value - */
    setInt: function (key: any, value: any) {
        if (!key) {
            log("Argument must be non-nil");
            return;
        }
        this._jsonDict[key] = value;
    },

    /**
     * Sets double attribute
     * @param key - * @param value - */
    setDouble: function (key: any, value: any) {
        if (!key) {
            log("Argument must be non-nil");
            return;
        }
        this._jsonDict[key] = value;
    },

    /**
     * Sets float attribute
     * @param key - * @param value - */
    setFloat: function (key: any, value: any) {
        if (!key) {
            log("Argument must be non-nil");
            return;
        }
        this._jsonDict[key] = value;
    },

    /**
     * Sets boolean attribute
     * @param key - * @param value - */
    setBool: function (key: any, value: any) {
        if (!key) {
            log("Argument must be non-nil");
            return;
        }
        this._jsonDict[key] = value;
    },

    /**
     * Sets string attribute
     * @param key - * @param value - */
    setString: function (key: any, value: any) {
        if (!key) {
            log("Argument must be non-nil");
            return;
        }
        this._jsonDict[key] = value;
    },

    /**
     * Sets object attribute
     * @param key - * @param value - */
    setObject: function (key: any, value: any) {
        if (!key) {
            log("Argument must be non-nil");
            return;
        }
        this._jsonDict[key] = value;
    },

    /**
     * Returns int value from attribute
     * @param key - * @returns {Number}
     */
    getInt: function (key: any) {
        var ret = this._jsonDict[key];
        return parseInt(ret || 0);
    },

    /**
     * Returns double value from attribute
     * @param key - * @returns {Number}
     */
    getDouble: function (key: any) {
        var ret = this._jsonDict[key];
        return parseFloat(ret || 0.0);
    },

    /**
     * Returns float value from attribute
     * @param key - * @returns {Number}
     */
    getFloat: function (key: any) {
        var ret = this._jsonDict[key];
        return parseFloat(ret || 0.0);
    },

    /**
     * Returns boolean value from attribute
     * @param key - * @returns {Boolean}
     */
    getBool: function (key: any) {
        var ret = this._jsonDict[key];
        return Boolean(ret || false);
    },

    /**
     * Returns string value from attribute
     * @param key - * @returns {String}
     */
    getString: function (key: any) {
        var ret = this._jsonDict[key];
        return ret || "";
    },

    /**
     * Returns object value from attribute
     * @param key - * @returns {Object}
     */
    getObject: function (key: any) {
        return this._jsonDict[key];
    },

    /**
     * Parses json file.
     * @param  filename
     */
    parse:function(filename: any){
        this._jsonDict = loader.getRes(filename);
    }
});
/**
 * allocates and initializes a ComAttribute.
 * @deprecated since v3.0, please use new construction instead.
 * @returns {uStudio.ComAttribute}
 * @example
 * // example
 * var com = uStudio.ComAttribute.create();
 */
uStudio.ComAttribute.create = function () {
    return new uStudio.ComAttribute();
};