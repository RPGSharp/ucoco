export let ComponentContainer: any
import { Class } from '../../../core/platform/uClass.js'
import { log } from '../../uDebugger.js'
import { Component } from './uComponent.js'
/**
 * The component container for Cocostudio, it has some components.
 * @class * @extends Class
 */
ComponentContainer = Class.extend(/** @lends ComponentContainer# */{
    _components:null,
    _owner:null,

    /**
     * Construction of ComponentContainer
     * @param node
     */
    ctor:function(node: any){
        this._components = null;
        this._owner = node;
    },

    /**
     * Gets component by name.
     * @param name
     * @returns {*}
     */
    getComponent:function(name: any){
        if(!name)
            throw new Error("ComponentContainer.getComponent(): name should be non-null");
        name = name.trim();
        if(!this._components){
            this._components = {};
        }
        return this._components[name];
    },

    /**
     * Adds a component to container
     * @param component - * @returns {boolean}
     */
    add:function(component: any){
        if(!component)
             throw new Error("ComponentContainer.add(): component should be non-null");
        if(component.getOwner()){
            log("ComponentContainer.add(): Component already added. It can't be added again");
            return false;
        }

        if(this._components == null){
            this._components = {};
            this._owner.scheduleUpdate();
        }
        var oldComponent = this._components[component.getName()];
        if(oldComponent){
            log("ComponentContainer.add(): Component already added. It can't be added again");
            return false;
        }
        component.setOwner(this._owner);
        this._components[component.getName()] = component;
        component.onEnter();
        return true;
    },

    /**
     * Removes component from container by name or component object.
     * @param name - component name or component object.
     * @returns {boolean}
     */
    remove:function(name: any){
        if(!name)
            throw new Error("ComponentContainer.remove(): name should be non-null");
        if(!this._components)
            return false;
        if(name instanceof Component)
            return this._removeByComponent(name);
        else {
            name = name.trim();
            return this._removeByComponent(this._components[name]);
        }
    },

    _removeByComponent:function(component: any){
        if(!component)
            return false;
        component.onExit();
        component.setOwner(null);
        delete this._components[component.getName()];
        return true;
    },

    /**
     * Removes all components of container.
     */
    removeAll:function(){
        if(!this._components)
            return;
        var locComponents = this._components;
        for(var selKey in locComponents){
            var selComponent = locComponents[selKey];
            selComponent.onExit();
            selComponent.setOwner(null);
            delete locComponents[selKey];
        }
        this._owner.unscheduleUpdate();
        this._components = null;
    },

    _alloc:function(){
        this._components = {};
    },

    /**
     * Visit callback by director. it calls every frame.
     * @param delta - */
    visit:function(delta: any){
        if(!this._components)
            return;

        var locComponents = this._components;
        for(var selKey in locComponents)
             locComponents[selKey].update(delta);
    },

    /**
     * Returns the container whether is empty.
     * @returns {boolean}
     */
    isEmpty: function () {
        if (!this._components)
            return true;
        return this._components.length === 0;
    }
});


