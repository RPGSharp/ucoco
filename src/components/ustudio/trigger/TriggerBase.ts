import { uStudio } from '../CocoStudio.js'
/**
 * Sends event by trigger manager.
 * @function
 * @param event - */
uStudio.sendEvent = function (event: any) {
    var triggerObjArr = uStudio.triggerManager.get(event);
    if (triggerObjArr == null)
        return;
    for (var i = 0; i < triggerObjArr.length; i++) {
        var triObj = triggerObjArr[i];
        if (triObj != null && triObj.detect())
            triObj.done();
    }
};

/**
 * Registers a trigger class to objectFactory type map.
 * @param className - * @param func - */
uStudio.registerTriggerClass = function (className: any, func: any) {
    new uStudio.TInfo(className, func);
};