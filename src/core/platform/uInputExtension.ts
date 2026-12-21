// Legacy globals/types kept for type checking only; runtime behavior is unchanged.
declare const BROWSER_TYPE_UC: any
import { inputManager } from './uInputManager.js'
import { director } from '../../components/uBoot.js'
import { _canvas } from '../../components/uBoot.js'
import { eventManager } from '../event-manager/uEventManager.js'
import { EventKeyboard } from '../event-manager/uEventExtension.js'
import { Acceleration } from './uTypes.js'
import { sys } from '../../components/uBoot.js'
import { UIInterfaceOrientationLandscapeRight } from './uInputManager.js'
import { UIInterfaceOrientationLandscapeLeft } from './uInputManager.js'
import { UIInterfaceOrientationPortraitUpsideDown } from './uInputManager.js'
var _p = inputManager;

/**
 * whether enable accelerometer event
 * @param value - isEnable (Type: Boolean)
 */
_p.setAccelerometerEnabled = function(isEnable: any){
    var _t = this;
    if(_t._accelEnabled === isEnable)
        return;

    _t._accelEnabled = isEnable;
    var scheduler = director.getScheduler();
    if(_t._accelEnabled){
        _t._accelCurTime = 0;
        _t._registerAccelerometerEvent();
        scheduler.scheduleUpdate(_t);
    } else {
        _t._accelCurTime = 0;
        _t._unregisterAccelerometerEvent();
        scheduler.unscheduleUpdate(_t);
    }
};

/**
 * set accelerometer interval value
 * @param value - interval (Type: Number)
 */
_p.setAccelerometerInterval = function(interval: any){
    if (this._accelInterval !== interval) {
        this._accelInterval = interval;
    }
};

_p._registerKeyboardEvent = function(){
    _canvas.addEventListener("keydown", function (e: any) {
        eventManager.dispatchEvent(new EventKeyboard(e.keyCode, true));
        e.stopPropagation();
        e.preventDefault();
    }, false);
    _canvas.addEventListener("keyup", function (e: any) {
        eventManager.dispatchEvent(new EventKeyboard(e.keyCode, false));
        e.stopPropagation();
        e.preventDefault();
    }, false);
};

_p._registerAccelerometerEvent = function(){
    var w = window, _t = this;
    _t._acceleration = new Acceleration();
    _t._accelDeviceEvent = w.DeviceMotionEvent || w.DeviceOrientationEvent;

    //TODO fix DeviceMotionEvent bug on QQ Browser version 4.1 and below.
    if (sys.browserType === sys.BROWSER_TYPE_MOBILE_QQ)
        _t._accelDeviceEvent = window.DeviceOrientationEvent;

    var _deviceEventType = (_t._accelDeviceEvent === w.DeviceMotionEvent) ? "devicemotion" : "deviceorientation";
    var ua = navigator.userAgent;
    if (/Android/.test(ua) || (/Adr/.test(ua) && sys.browserType === BROWSER_TYPE_UC)) {
        _t._minus = -1;
    }

    _t.didAccelerateCallback = _t.didAccelerate.bind(_t);
    w.addEventListener(_deviceEventType, _t.didAccelerateCallback, false);
};

_p._unregisterAccelerometerEvent = function () {
    this._acceleration = null;
    var _deviceEventType = (this._accelDeviceEvent === window.DeviceMotionEvent) ? "devicemotion" : "deviceorientation";
    window.removeEventListener(_deviceEventType, this.didAccelerateCallback, false);
};

_p.didAccelerate = function (eventData: any) {
    var _t = this, w = window;
    if (!_t._accelEnabled)
        return;

    var mAcceleration = _t._acceleration;

    var x: any, y: any, z: any;

    if (_t._accelDeviceEvent === window.DeviceMotionEvent) {
        var eventAcceleration = eventData["accelerationIncludingGravity"];
        x = _t._accelMinus * eventAcceleration.x * 0.1;
        y = _t._accelMinus * eventAcceleration.y * 0.1;
        z = eventAcceleration.z * 0.1;
    } else {
        x = (eventData["gamma"] / 90) * 0.981;
        y = -(eventData["beta"] / 90) * 0.981;
        z = (eventData["alpha"] / 90) * 0.981;
    }

    mAcceleration.x = x;
    mAcceleration.y = y;
    mAcceleration.z = z;

    mAcceleration.timestamp = eventData.timeStamp || Date.now();

    var tmpX = mAcceleration.x;
    if(w.orientation === UIInterfaceOrientationLandscapeRight){
        mAcceleration.x = -mAcceleration.y;
        mAcceleration.y = tmpX;
    }else if(w.orientation === UIInterfaceOrientationLandscapeLeft){
        mAcceleration.x = mAcceleration.y;
        mAcceleration.y = -tmpX;
    }else if(w.orientation === UIInterfaceOrientationPortraitUpsideDown){
        mAcceleration.x = -mAcceleration.x;
        mAcceleration.y = -mAcceleration.y;
    }
};

void _p;