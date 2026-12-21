export let Component: any
import { Class } from '../../../core/platform/uClass.js'
/**
 * The base class of component in CocoStudio
 * @class * @extends Class
 */
Component = Class.extend(/** @lends Component# */{
    _owner: null,
    _name: "",
    _enabled: true,

    /**
     * Construction of Component
     */
    ctor:function(){
        this._owner = null;
        this._name = "";
        this._enabled = true;
    },

    /**
     * Initializes a Component.
     * @returns {boolean}
     */
    init:function(){
       return true;
    },

    /**
     * The callback when a component enter stage.
     */
    onEnter:function(){
    },

    /**
     * The callback when a component exit stage.
     */
    onExit:function(){
    },

    /**
     * The callback per every frame if it schedules update.
     * @param delta
     */
    update:function(delta: any){
    },

    /**
     * Serialize a component object.
     * @param reader
     */
    serialize:function( reader: any){
    },

    /**
     * Returns component whether is enabled.
     * @returns {boolean}
     */
    isEnabled:function(){
        return this._enabled;
    },

    /**
     * Sets component whether is enabled.
     * @param enable
     */
    setEnabled:function(enable: any){
        this._enabled = enable;
    },

    /**
     * Returns the name of Component.
     * @returns {string}
     */
    getName:function(){
        return this._name;
    } ,

    /**
     * Sets the name to Component.
     * @param name - */
    setName:function(name: any){
         this._name = name;
    } ,

    /**
     * Sets the owner to Component.
     * @param owner
     */
    setOwner:function(owner: any){
        this._owner = owner;
    },

    /**
     * Returns the owner of Component.
     * @returns {*}
     */
    getOwner:function(){
        return this._owner;
    }
});

/**
 * Allocates and initializes a component.
 * @deprecated since v3.0, please use new construction instead.
 * @returns {Component}
 */
Component.create = function(){
    return new Component();
};

