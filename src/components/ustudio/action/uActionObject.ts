import { director } from '../../uBoot.js'
import { arrayRemoveObject } from '../../../core/platform/uMacro.js'
import { REPEAT_FOREVER } from '../../../core/platform/uMacro.js'
import { uStudio } from '../CocoStudio.js'
/**
 * The Cocostudio's action object.
 * @class * @extends uStudio.Class
 */
uStudio.ActionObject = uStudio.Class.extend(/** @lends uStudio.ActionObject# */{
    _actionNodeList: null,
    _name: "",
    _loop: false,
    _pause: false,
    _playing: false,
    _unitTime: 0,
    _currentTime: 0,
    _scheduler:null,
    _callback: null,
    _fTotalTime: 0,

    /**
     * Construction of uStudio.ActionObject.
     */
    ctor: function () {
        this._actionNodeList = [];
        this._name = "";
        this._loop = false;
        this._pause = false;
        this._playing = false;
        this._unitTime = 0.1;
        this._currentTime = 0;
        this._fTotalTime = 0;
        this._scheduler = director.getScheduler();
    },

    /**
     * Sets name to uStudio.ActionObject
     * @param name - */
    setName: function (name: any) {
        this._name = name;
    },

    /**
     * Returns name fo uStudio.ActionObject
     * @returns {string}
     */
    getName: function () {
        return this._name;
    },

    /**
     * Sets if the action will loop play.
     * @param loop - */
    setLoop: function (loop: any) {
        this._loop = loop;
    },

    /**
     * Returns if the action will loop play.
     * @returns {boolean}
     */
    getLoop: function () {
        return this._loop;
    },

    /**
     * Sets the time interval of frame.
     * @param time - */
    setUnitTime: function (time: any) {
        this._unitTime = time;
        var frameNum = this._actionNodeList.length;
        for (var i = 0; i < frameNum; i++) {
            var locActionNode = this._actionNodeList[i];
            locActionNode.setUnitTime(this._unitTime);
        }
    },

    /**
     * Returns the time interval of frame.
     * @returns {number} the time interval of frame
     */
    getUnitTime: function () {
        return this._unitTime;
    },

    /**
     * Returns the current time of frame.
     * @returns {number}
     */
    getCurrentTime: function () {
        return this._currentTime;
    },

    /**
     * Sets the current time of frame.
     * @param time - the current time of frame
     */
    setCurrentTime: function (time: any) {
        this._currentTime = time;
    },

    /**
     * Returns the total time of frame.
     * @returns {number} the total time of frame
     */
    getTotalTime: function(){
        return this._fTotalTime;
    },

    /**
     * Returns if the action is playing.
     * @returns {boolean}  true if the action is playing, false the otherwise
     */
    isPlaying: function () {
        return this._playing;
    },

    /**
     * Init properties with a json dictionary
     * @param dic - * @param root - */
    initWithDictionary: function (dic: any, root: any) {
        this.setName(dic["name"]);
        this.setLoop(dic["loop"]);
        this.setUnitTime(dic["unittime"]);
        var actionNodeList = dic["actionnodelist"];
        var maxLength = 0;
        for (var i = 0; i < actionNodeList.length; i++) {
            var actionNode = new uStudio.ActionNode();

            var actionNodeDic = actionNodeList[i];
            actionNode.initWithDictionary(actionNodeDic, root);
            actionNode.setUnitTime(this.getUnitTime());
            this._actionNodeList.push(actionNode);
            var length = actionNode.getLastFrameIndex() - actionNode.getFirstFrameIndex();
            if(length > maxLength){
                maxLength = length;
            }
        }
        this._fTotalTime = maxLength * this._unitTime;
    },

    /**
     * Adds a ActionNode to play the action.
     * @param node - */
    addActionNode: function (node: any) {
        if (!node)
            return;
        this._actionNodeList.push(node);
        node.setUnitTime(this._unitTime);
    },

    /**
     * Removes a ActionNode which play the action.
     * @param node - */
    removeActionNode: function (node: any) {
        if (node == null)
            return;
        arrayRemoveObject(this._actionNodeList, node);
    },

    /**
     * Plays the action.
     * @param {CallFunc} [fun]  Action Call Back
     */
    play: function (fun: any) {
        this.stop();
        this.updateToFrameByTime(0);
        var locActionNodeList = this._actionNodeList;
        var frameNum = locActionNodeList.length;
        for (var i = 0; i < frameNum; i++) {
            locActionNodeList[i].playAction(fun);
        }
        if (this._loop)
            this._scheduler.schedule(this.simulationActionUpdate, this, 0, REPEAT_FOREVER, 0, false, this.__instanceId + "");
        if(fun !== undefined)
            this._callback = fun;
    },

    /**
     * Pauses the action.
     */
    pause: function () {
        this._pause = true;
        this._playing = false;
    },

    /**
     * Stop the action.
     */
    stop: function () {
        var locActionNodeList = this._actionNodeList;
        for (var i = 0; i < locActionNodeList.length; i++)
            locActionNodeList[i].stopAction();
        this._scheduler.unschedule(this.simulationActionUpdate, this);
        this._pause = false;
        this._playing = false;
    },

    /**
     * Updates frame by time.
     */
    updateToFrameByTime: function (time: any) {
        this._currentTime = time;
        for (var i = 0; i < this._actionNodeList.length; i++) {
            var locActionNode = this._actionNodeList[i];
            locActionNode.updateActionToTimeLine(time);
        }
    },

    /**
     * scheduler update function
     * @param dt - delta time
     */
    simulationActionUpdate: function (dt: any) {
        var isEnd = true, locNodeList = this._actionNodeList;
        for(var i = 0, len = locNodeList.length; i < len; i++) {
            if (!locNodeList[i].isActionDoneOnce()){
                isEnd = false;
                break;
            }
        }

        if (isEnd){
            if (this._callback !== null)
                this._callback.execute();
            if (this._loop)
                this.play();
            else{
                this._playing = false;
                this._scheduler.unschedule(this.simulationActionUpdate, this);
            }
        }
    }
});