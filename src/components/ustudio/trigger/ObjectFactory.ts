import { isFunction } from '../../../RuntimeState.js'
import { uStudio } from '../CocoStudio.js'
/**
 * The singleton object that creating object factory, it creates object with class name, and manager the type mapping.
 * @class * @name uStudio.objectFactory
 */
uStudio.objectFactory = /** @lends uStudio.objectFactory# */{
    _typeMap: {},

    /**
     * Creates object with class name. if the the class name without register in type map, it returns null.
     * @param className - * @returns {*}
     */
    createObject: function (className: any) {
        var o = null;
        var t = this._typeMap[className];
        if (t) {
            if(isFunction(t._fun))
                o = new t._fun();
            else
                o = t._fun;
        }
        return o;
    },

    /**
     * Registers class type in type map.
     * @param t - */
    registerType: function (t: any) {
        this._typeMap[t._className] = t;
    },

    /**
     * Creates uUI widget object.
     * @param name - widget name
     * @returns {uUI.Widget|null}
     */
    createGUI: function(name: any){
        var object = null;
        if(name === "Panel")
            name = "Layout";
        else if(name === "TextArea")
            name = "Label";
        else if(name === "TextButton")
            name = "Button";

        var t = this._typeMap[name];
        if(t && t._fun)
            object = t._fun;

        return object;
    },

    removeAll: function(){
        this._typeMap = {};
    }
};

uStudio.TInfo = uStudio.Class.extend({
    _className: "",
    _fun: null,

    ctor: function (c: any, f: any) {
        if (f) {
            this._className = c;
            this._fun = f;
        } else {
            this._className = c._className;
            this._fun = c._fun;
        }
        uStudio.objectFactory.registerType(this);
    }
});
