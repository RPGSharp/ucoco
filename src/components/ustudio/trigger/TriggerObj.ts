import { log } from '../../uDebugger.js'
import { uStudio } from '../CocoStudio.js'
/**
 * The base class of trigger condition.
 * @class * @extends uStudio.Class
 */
uStudio.BaseTriggerCondition = uStudio.Class.extend(/** @lends uStudio.BaseTriggerCondition# */{
    /**
     * Construction of uStudio.BaseTriggerCondition
     */
    ctor:function(){
    },

    /**
     * initializes a BaseTriggerCondition class.
     * @returns {boolean}
     */
    init: function () {
        return true;
    },

    /**
     * Detects trigger condition
     * @returns {boolean}
     */
    detect: function () {
        return true;
    },

    /**
     * Serialize a BaseTriggerCondition object.
     * @param jsonVal
     */
    serialize: function (jsonVal: any) {
    },

    /**
     * Removes all condition
     */
    removeAll: function () {
    }
});

/**
 * The base class of trigger action
 * @class * @extends uStudio.Class
 */
uStudio.BaseTriggerAction = uStudio.Class.extend(/** @lends uStudio.BaseTriggerAction# */{
    /**
     * Construction of uStudio.BaseTriggerAction
     */
    ctor:function(){
    },

    /**
     * Initializes a BaseTriggerAction object.
     * @returns {boolean}
     */
    init: function () {
        return true;
    },

    /**
     * Sets the action to done.
     */
    done: function () {
    },

    /**
     * Serializes a uStudio.BaseTriggerAction object.
     * @param jsonVal
     */
    serialize: function (jsonVal: any) {
    },

    /**
     * Removes all actions.
     */
    removeAll: function () {
    }
});

/**
 * The trigger object of Cocostudio.
 * @class * @extends uStudio.Class
 */
uStudio.TriggerObj = uStudio.Class.extend(/** @lends uStudio.TriggerObj# */{
    _cons: null,
    _acts: null,
    _id: 0,
    _enable: true,
    _vInt: null,

    ctor: function () {
        this._id = 0;
        this._enable = true;

        uStudio.TriggerObj.prototype.init.call(this);
    },

    /**
     * Initializes a uStudio.TriggerObj
     * @returns {boolean}
     */
    init: function () {
        this._cons = [];
        this._acts = [];
        this._vInt = [];
        return true;
    },

    /**
     * Detects trigger's conditions.
     * @returns {boolean}
     */
    detect: function () {
        if (!this._enable || this._cons.length === 0) {
            return true;
        }
        var ret = true;
        var obj = null;
        for (var i = 0; i < this._cons.length; i++) {
            obj = this._cons[i];
            if (obj && obj.detect)
                ret = ret && obj.detect();
        }
        return ret;
    },

    /**
     * Sets trigger's actions to done.
     */
    done: function () {
        if (!this._enable || this._acts.length === 0)
            return;
        var obj: any;
        for (var i = 0; i < this._acts.length; i++) {
            obj = this._acts[i];
            if (obj && obj.done)
                obj.done();
        }
    },

    /**
     * Removes all condition and actions from uStudio.TriggerObj.
     */
    removeAll: function () {
        var obj = null;
        for (var i = 0; i < this._cons.length; i++) {
            obj = this._cons[i];
            if (obj)
                obj.removeAll();
        }
        this._cons = [];
        for (var i = 0; i < this._acts.length; i++) {
            obj = this._acts[i];
            if (obj)
                obj.removeAll();
        }
        this._acts = [];
    },

    /**
     * Serializes uStudio.TriggerObj
     * @param jsonVal
     */
    serialize: function (jsonVal: any) {
        this._id = jsonVal["id"] || 0;
        var conditions = jsonVal["conditions"] || [];
        for (var i = 0; i < conditions.length; i++) {
            var subDict = conditions[i];
            var classname = subDict["classname"];
            var con = uStudio.objectFactory.createObject(classname);
            if (!con) {
                log("class named classname(" + classname + ") can not implement!");
                continue;
            }

            con.serialize(subDict);
            con.init();
            this._cons.push(con);
        }

        var actions = jsonVal["actions"] || [];
        for (var i = 0; i < actions.length; i++) {
            var subDict = actions[i];
            var classname = subDict["classname"];
            var act = uStudio.objectFactory.createObject(classname);
            if (!act) {
                log("class named classname(" + classname + ") can not implement!");
                continue;
            }

            act.serialize(subDict);
            act.init();
            this._acts.push(act);
        }

        var events = jsonVal["events"] || [];
        for (var i = 0; i < events.length; i++) {
            var subDict = events[i];
            var event = subDict["id"];
            if (event < 0) {
                continue;
            }
            this._vInt.push(event);
        }
    },

    /**
     * Returns the id of uStudio.TriggerObj.
     * @returns {number}
     */
    getId: function () {
        return this._id;
    },

    /**
     * Sets enable value.
     * @param enable - */
    setEnable: function (enable: any) {
        this._enable = enable;
    },

    /**
     * Returns the events of uStudio.TriggerObj.
     * @returns {null|Array}
     */
    getEvents: function () {
        return this._vInt;
    }
});

uStudio.TriggerObj.create = function () {
    return new uStudio.TriggerObj();
};