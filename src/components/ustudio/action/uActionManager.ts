import { uStudio } from '../CocoStudio.js'
/**
 * Base singleton object for uStudio.ActionManager.
 * @class * @name uStudio.actionManager
 */
uStudio.actionManager = /** @lends uStudio.actionManager# */{
    _actionDic: {},

    /**
     * Init properties with json dictionary
     * @param jsonName - * @param dic - * @param root - */
    initWithDictionary: function (jsonName: any, dic: any, root: any) {
        var path = jsonName;
        var pos = path.lastIndexOf("/");
        var fileName = path.substr(pos + 1, path.length);
        var actionList = dic["actionlist"];
        var locActionList = [];
        for (var i = 0; i < actionList.length; i++) {
            var locAction = new uStudio.ActionObject();
            var locActionDic = actionList[i];
            locAction.initWithDictionary(locActionDic, root);
            locActionList.push(locAction);
        }
        this._actionDic[fileName] = locActionList;
    },

    /**
     * Gets an actionObject with a name.
     * @param jsonName - * @param actionName - * @returns {uStudio.ActionObject}
     */
    getActionByName: function (jsonName: any, actionName: any) {
        var path = jsonName;
        var pos = path.lastIndexOf("/");
        var fileName = path.substr(pos + 1, path.length);
        var actionList = this._actionDic[fileName];
        if (!actionList)
            return null;
        for (var i = 0; i < actionList.length; i++) {
            var locAction = actionList[i];
            if (actionName === locAction.getName())
                return locAction;
        }
        return null;
    },

    /**
     * Play an Action with a name.
     * @param jsonName - * @param actionName - * @param fun - */
    playActionByName: function (jsonName: any, actionName: any, fun: any) {
        var action = this.getActionByName(jsonName, actionName);
        if (action)
            action.play(fun);
    },

    /**
     * Stop an Action with a name.
     * @param jsonName - * @param actionName - */
    stopActionByName: function (jsonName: any, actionName: any) {
        var action = this.getActionByName(jsonName, actionName);
        if (action)
            action.stop();
    },

    /**
     * Release all actions.
     */
    releaseActions: function () {
        this._actionDic = {};
    },

    /**
     * Clear data: Release all actions.
     */
    clear: function () {
        this._actionDic = {};
    }
};
