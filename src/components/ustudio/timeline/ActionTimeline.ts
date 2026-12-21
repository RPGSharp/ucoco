import { Action } from '../../../actions/uAction.js'
import { log } from '../../uDebugger.js'
import { arrayRemoveObject } from '../../../core/platform/uMacro.js'
import { uStudio } from '../CocoStudio.js'
/**
 * ActionTimelineData
 * @name uStudio.ActionTimelineData
 * @extend uStudio.Class
 * @class *
 */
uStudio.ActionTimelineData = uStudio.Class.extend({

    _actionTag: 0,

    ctor: function (actionTag: any) {
        this._init(actionTag);
    },

    _init: function (actionTag: any) {
        this._actionTag = actionTag;
        return true;
    },

    /**
     * Set the action tag.
     * @param actionTag - */
    setActionTag: function (actionTag: any) {
        this._actionTag = actionTag;
    },

    /**
     * Gets the action tag.
     */
    getActionTag: function () {
        return this._actionTag;
    }

});

uStudio.AnimationInfo = function (name: any, start: any, end: any) {
    this.name = name;
    this.startIndex = start;
    this.endIndex = end;
};

uStudio.ComExtensionData = uStudio.Component.extend({

    _customProperty: null,
    _timelineData: null,
    _name: "ComExtensionData",

    ctor: function(){
        this._customProperty = "";
        this._timelineData = new uStudio.ActionTimelineData(0);
        return true;
    },

    setActionTag: function(actionTag: any){
        this._timelineData.setActionTag(actionTag);
    },

    getActionTag: function(){
        return this._timelineData.getActionTag();
    },

    setCustomProperty: function(customProperty: any){
        this._customProperty = customProperty;
    },

    getCustomProperty: function(){
        return this._customProperty;
    }

});

uStudio.ComExtensionData.create = function(){
    return new uStudio.ComExtensionData();
};

/**
 * Create new ActionTimelineData.
 *
 * @deprecated v3.0, please use new uStudio.ActionTimelineData() instead.
 *
 * @name uStudio.ActionTimelineData.create
 * @function
 * @param actionTag
 * @returns {uStudio.ActionTimelineData}
 */
uStudio.ActionTimelineData.create = function (actionTag: any) {
    return new uStudio.ActionTimelineData(actionTag);
};


/**
 * ActionTimeline
 * @class * @extend Action
 *
 * @property gotoFrameAndPlay
 * @property gotoFrameAndPause
 */
uStudio.ActionTimeline = Action.extend({

    _timelineMap: null,
    _timelineList: null,
    _duration: 0,
    _time: null,
    _timeSpeed: 1,
    _frameInternal: 1 / 60,
    _playing: false,
    _currentFrame: 0,
    _startFrame: 0,
    _endFrame: 0,
    _loop: null,
    _frameEventListener: null,
    _animationInfos: null,
    _lastFrameListener: null,

    ctor: function () {
        Action.prototype.ctor.call(this);
        this._timelineMap = {};
        this._timelineList = [];
        this._animationInfos = {};
        this.init();
    },

    _gotoFrame: function (frameIndex: any) {
        var size = this._timelineList.length;
        for (var i = 0; i < size; i++) {
            this._timelineList[i]._gotoFrame(frameIndex);
        }
    },

    _stepToFrame: function (frameIndex: any) {
        var size = this._timelineList.length;
        for (var i = 0; i < size; i++) {
            this._timelineList[i]._stepToFrame(frameIndex);
        }
    },

    //emit frame event, call it when enter a frame
    _emitFrameEvent: function (frame: any) {
        if (this._frameEventListener) {
            this._frameEventListener(frame);
        }
    },

    init: function () {
        return true;
    },

    /**
     * Goto the specified frame index, and start playing from this index.
     * @param startIndex The animation will play from this index.
     * @param [endIndex=] The animation will end at this index.
     * @param [currentFrameIndex=] set current frame index.
     * @param [loop=] Whether or not the animation need loop.
     */
    gotoFrameAndPlay: function (startIndex: any, endIndex: any, currentFrameIndex: any, loop: any) {
        //Consolidation parameters
        var i = 0,
            argLen = arguments.length;
        var num = [],
            bool: any;
        for (i; i < argLen; i++) {
            if (typeof arguments[i] === "boolean") {
                bool = arguments[i];
            } else {
                num.push(arguments[i]);
            }
        }
        startIndex = num[0];
        endIndex = num[1] !== undefined ? num[1] : this._duration;
        currentFrameIndex = num[2] || startIndex;
        loop = bool != null ? bool : true;

        this._startFrame = startIndex;
        this._endFrame = endIndex;
        this._currentFrame = currentFrameIndex;
        this._loop = loop;
        this._time = this._currentFrame * this._frameInternal;

        this.resume();
        this._gotoFrame(this._currentFrame);
    },

    /**
     * Goto the specified frame index, and pause at this index.
     * @param startIndex The animation will pause at this index.
     */
    gotoFrameAndPause: function (startIndex: any) {
        this._startFrame = this._currentFrame = startIndex;
        this._time = this._currentFrame * this._frameInternal;

        this.pause();
        this._gotoFrame(this._currentFrame);
    },

    /**
     * Pause the animation.
     */
    pause: function () {
        this._playing = false;
    },

    /**
     * Resume the animation.
     */
    resume: function () {
        this._playing = true;
    },

    /**
     * Whether or not Action is playing.
     */
    isPlaying: function () {
        return this._playing;
    },

    /**
     * Set the animation speed, this will speed up or slow down the speed.
     * @param speed - */
    setTimeSpeed: function (speed: any) {
        this._timeSpeed = speed;
    },

    /**
     * Get current animation speed.
     * @returns {number}
     */
    getTimeSpeed: function () {
        return this._timeSpeed;
    },

    /**
     * duration of the whole action
     * @param duration - */
    setDuration: function (duration: any) {
        this._duration = duration;
    },

    /**
     * Get current animation duration.
     * @returns {number}
     */
    getDuration: function () {
        return this._duration;
    },

    /**
     * Start frame index of this action
     * @returns {number}
     */
    getStartFrame: function () {
        return this._startFrame;
    },

    /**
     * End frame of this action.
     * When action play to this frame, if action is not loop, then it will stop,
     * or it will play from start frame again.
     * @returns {number}
     */
    getEndFrame: function () {
        return this._endFrame;
    },

    /**
     * Set current frame index, this will cause action plays to this frame.
     */
    setCurrentFrame: function (frameIndex: any) {
        if (frameIndex >= this._startFrame && frameIndex <= this._endFrame) {
            this._currentFrame = frameIndex;
            this._time = this._currentFrame * this._frameInternal;
        } else {
            log("frame index is not between start frame and end frame");
        }

    },

    /**
     * Get current frame.
     * @returns {number}
     */
    getCurrentFrame: function () {
        return this._currentFrame;
    },

    /**
     * add Timeline to ActionTimeline
     * @param timeline - */
    addTimeline: function (timeline: any) {
        var tag = timeline.getActionTag();
        if (!this._timelineMap[tag]) {
            this._timelineMap[tag] = [];
        }

        if (this._timelineMap[tag].indexOf(timeline) === -1) {
            this._timelineList.push(timeline);
            this._timelineMap[tag].push(timeline);
            timeline.setActionTimeline(this);
        }

    },

    /**
     * remove Timeline to ActionTimeline
     * @param timeline - */
    removeTimeline: function (timeline: any) {
        var tag = timeline.getActionTag();
        if (this._timelineMap[tag]) {
            if (this._timelineMap[tag].some(function (item: any) {
                    if (item === timeline)
                        return true;
                })) {
                arrayRemoveObject(this._timelineMap[tag], timeline);
                arrayRemoveObject(this._timelineList, timeline);
                timeline.setActionTimeline(null);
            }
        }
    },

    /**
     * Gets the timeline list
     * @returns {array | null}
     */
    getTimelines: function () {
        return this._timelineList;
    },

    /**
     * Set the Frame event
     * @param listener - */
    setFrameEventCallFunc: function (listener: any) {
        this._frameEventListener = listener;
    },

    /**
     * remove event
     */
    clearFrameEventCallFunc: function () {
        this._frameEventListener = null;
    },

    /**
     * Clone this timeline
     * @returns {uStudio.ActionTimeline}
     */
    clone: function () {
        var newAction = new uStudio.ActionTimeline();
        newAction.setDuration(this._duration);
        newAction.setTimeSpeed(this._timeSpeed);

        for (var a in this._timelineMap) {
            var timelines = this._timelineMap[a];
            for (var b in timelines) {
                var timeline = timelines[b];
                var newTimeline = timeline.clone();
                newAction.addTimeline(newTimeline);
            }
        }

        return newAction;

    },

    /**
     * Reverse is not defined;
     * @returns {null}
     */
    reverse: function () {
        return null;
    },

    /**
     * Stepping of this time line.
     * @param delta - */
    step: function (delta: any) {
        if (!this._playing || this._timelineMap.length === 0 || this._duration === 0) {
            return;
        }

        this._time += delta * this._timeSpeed;
        var endoffset = this._time - this._endFrame * this._frameInternal;

        if (endoffset < this._frameInternal) {
            this._currentFrame = Math.floor(this._time / this._frameInternal);
            this._stepToFrame(this._currentFrame);
            if (endoffset >= 0 && this._lastFrameListener)
                this._lastFrameListener();
        } else {
            this._playing = this._loop;
            if (!this._playing) {
                this._time = this._endFrame * this._frameInternal;
                if (this._currentFrame != this._endFrame) {
                    this._currentFrame = this._endFrame;
                    this._stepToFrame(this._currentFrame);
                    if (this._lastFrameListener)
                        this._lastFrameListener();
                }
            } else
                this.gotoFrameAndPlay(this._startFrame, this._endFrame, this._loop);
        }

    },

    _foreachNodeDescendant: function (parent: any, callback: any) {
        callback(parent);

        var children = parent.getChildren();
        for (var i = 0; i < children.length; i++) {
            var child = children[i];
            this._foreachNodeDescendant(child, callback);
        }
    },

    /**
     * start with node.
     * @param target - */
    startWithTarget: function(target: any){
        Action.prototype.startWithTarget.call(this, target);

        var self = this;
        var callback = function(child: any){
            var data = child.getComponent("ComExtensionData");

            if(data) {
                var actionTag = data.getActionTag();
                if(self._timelineMap[actionTag]) {
                    var timelines = self._timelineMap[actionTag];
                    for (var i=0; i<timelines.length; i++) {
                        var timeline = timelines[i];
                        timeline.setNode(child);
                    }
                }
            }
        };

        this._foreachNodeDescendant(target, callback);
    },

    /**
     * Whether or not complete
     * @returns {boolean}
     */
    isDone: function () {
        return false;
    },

    /**
     * @param name - * @param loop - */
    play: function (name: any, loop: any) {
        var info = this._animationInfos[name];
        if (!info)
            return log("Can't find animation info for %s", name);

        this.gotoFrameAndPlay(info.startIndex, info.endIndex, loop);
    },

    /**
     * Add animationInfo
     * @param info - */
    addAnimationInfo: function (info: any) {
        this._animationInfos[info.name] = info;
    },

    /**
     * Remove animationInfo
     * @param name - */
    removeAnimationInfo: function (name: any) {
        delete this._animationInfos[name];
    },

    isAnimationInfoExists: function (name: any) {
        return this._animationInfos[name];
    },

    getAnimationInfo: function (name: any) {
        return this._animationInfos[name];
    },

    setLastFrameCallFunc: function (listener: any) {
        this._lastFrameListener = listener;
    },

    clearLastFrameCallFunc: function () {
        this._lastFrameListener = null;
    }
});

/**
 * create new ActionTimeline
 *
 * @deprecated v3.0, please use new uStudio.ActionTimeline() instead.
 *
 * @name uStudio.ActionTimeline.create
 * @function
 * @returns {uStudio.ActionTimeline}
 */
uStudio.ActionTimeline.create = function () {
    return new uStudio.ActionTimeline();
};
