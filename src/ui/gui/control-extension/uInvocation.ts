export let Invocation: any
import { Class } from '../../../core/platform/uClass.js'
import { isString } from '../../../components/uBoot.js'
/**
 * An Invocation class
 * @class * @extends Class
 */
Invocation = Class.extend(/** @lends Invocation# */{
    _action:null,
    _target:null,
    _controlEvent:null,

    ctor:function(target: any,action: any,controlEvent: any){
        this._target=target;
        this._action=action;
        this._controlEvent=controlEvent;
    },

    getAction:function(){
       return this._action;
    },

    getTarget:function(){
       return this._target ;
    },

    getControlEvent:function(){
       return this._controlEvent;
    },

    invoke:function(sender: any){
        if (this._target && this._action) {
            if (isString(this._action)) {
                this._target[this._action](sender, this._controlEvent);
            } else{
                this._action.call(this._target, sender, this._controlEvent);
            }
        }
    }
});

