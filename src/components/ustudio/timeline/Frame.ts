import { color as _uColor } from '../../../core/platform/uTypes.js'
import { p as _uPoint } from '../../../core/cocoa/uGeometry.js'
import { p } from '../../../core/cocoa/uGeometry.js'
import { _easeSineInObj } from '../../../actions/uActionEase.js'
import { _easeSineOutObj } from '../../../actions/uActionEase.js'
import { _easeSineInOutObj } from '../../../actions/uActionEase.js'
import { _easeQuadraticActionIn } from '../../../actions/uActionEase.js'
import { _easeQuadraticActionOut } from '../../../actions/uActionEase.js'
import { _easeQuadraticActionInOut } from '../../../actions/uActionEase.js'
import { _easeCubicActionIn } from '../../../actions/uActionEase.js'
import { _easeCubicActionOut } from '../../../actions/uActionEase.js'
import { _easeCubicActionInOut } from '../../../actions/uActionEase.js'
import { _easeQuinticActionIn } from '../../../actions/uActionEase.js'
import { _easeQuinticActionOut } from '../../../actions/uActionEase.js'
import { _easeQuinticActionInOut } from '../../../actions/uActionEase.js'
import { _easeExponentialInObj } from '../../../actions/uActionEase.js'
import { _easeExponentialOutObj } from '../../../actions/uActionEase.js'
import { _easeExponentialInOutObj } from '../../../actions/uActionEase.js'
import { _easeCircleActionIn } from '../../../actions/uActionEase.js'
import { _easeCircleActionOut } from '../../../actions/uActionEase.js'
import { _easeCircleActionInOut } from '../../../actions/uActionEase.js'
import { easeElasticIn } from '../../../actions/uActionEase.js'
import { easeElasticOut } from '../../../actions/uActionEase.js'
import { easeElasticInOut } from '../../../actions/uActionEase.js'
import { _easeBackInObj } from '../../../actions/uActionEase.js'
import { _easeBackOutObj } from '../../../actions/uActionEase.js'
import { _easeBackInOutObj } from '../../../actions/uActionEase.js'
import { _easeBounceInObj } from '../../../actions/uActionEase.js'
import { _easeBounceOutObj } from '../../../actions/uActionEase.js'
import { _easeBounceInOutObj } from '../../../actions/uActionEase.js'
import { spriteFrameCache } from '../../../core/sprites/uSpriteFrameCache.js'
import { log } from '../../uDebugger.js'
import { uStudio } from '../CocoStudio.js'
import { color } from '../../../core/platform/uTypes.js'
/**
 * Timeline Frame.
 * base class
 * @class */
uStudio.Frame = uStudio.Class.extend({

    _frameIndex: null,
    _tween: null,
    _timeline: null,
    _node: null,
    _tweenType: null,
    _easingParam: null,
    _enterWhenPassed: null,

    ctor: function () {
        this._frameIndex = 0;
        this._tween = true;
        this._timeline = null;
        this._node = null;
        this._enterWhenPassed = false;
        this._easingParam = [];
    },

    _emitEvent: function () {
        if (this._timeline) {
            this._timeline.getActionTimeline()._emitFrameEvent(this);
        }
    },

    _cloneProperty: function (frame: any) {
        this._frameIndex = frame.getFrameIndex();
        this._tween = frame.isTween();
        this._tweenType = frame.getTweenType();
        this.setEasingParams(frame.getEasingParams());
    },

    /**
     * Set the frame index
     * @param frameIndex - */
    setFrameIndex: function (frameIndex: any) {
        this._frameIndex = frameIndex;
    },

    /**
     * Get the frame index
     * @returns {null}
     */
    getFrameIndex: function () {
        return this._frameIndex;
    },

    /**
     * Set timeline
     * @param timeline
     */
    setTimeline: function (timeline: any) {
        this._timeline = timeline;
    },

    /**
     * Get timeline
     * @param timeline
     * @returns {uStudio.timeline}
     */
    getTimeline: function (timeline: any) {
        return this._timeline;
    },

    /**
     * Set Node
     * @param node - */
    setNode: function (node: any) {
        this._node = node;
    },

    /**
     * gets the Node
     * @returns node
     */
    getNode: function () {
        return this._node;
    },

    /**
     * set tween
     * @param tween
     */
    setTween: function (tween: any) {
        this._tween = tween;
    },

    /**
     * Gets the tween
     * @returns {boolean | null}
     */
    isTween: function () {
        return this._tween;
    },

    /**
     * the execution of the callback
     * @override
     * @param nextFrame - */
    onEnter: function (nextFrame: any) { // = 0
    },

    /**
     * Each frame logic
     * @override
     * @param percent - */
    apply: function (percent: any) {
        if (!this._tween)
            return;
        if (this._tweenType !== uStudio.FrameEaseType.TWEEN_EASING_MAX && this._tweenType !== uStudio.FrameEaseType.LINEAR)
            percent = this.tweenPercent(percent);
        this._onApply(percent);
    },

    _onApply: function (percent: any) {

    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     * @override
     * @returns {uStudio.Frame}
     */
    clone: function () { // = 0
    },

    tweenPercent: function (percent: any) {
        var func = uStudio.Frame.tweenToMap[this._tweenType];
        if (func)
            return func(percent, this._easingParam);
        else
            return percent;
    },

    setEasingParams: function (easingParams: any) {
        if (easingParams) {
            this._easingParam.length = 0;
            for (var i = 0; i < easingParams.length; i++)
                this._easingParam[i] = easingParams[i];
        }
    },

    getEasingParams: function () {
        return this._easingParam;
    },

    setTweenType: function (tweenType: any) {
        this._tweenType = tweenType;
    },

    getTweenType: function () {
        return this._tweenType;
    },

    isEnterWhenPassed: function () {
        return this._enterWhenPassed;
    }
});

uStudio.Frame.tweenToMap = {
    "-1": function (time: any, easingParam: any) {
        if (easingParam) {
            var tt = 1 - time;
            return easingParam[1] * tt * tt * tt + 3 * easingParam[3] * time * tt * tt + 3 * easingParam[5] * time * time * tt + easingParam[7] * time * time * time;
        }
        return time;
    },
    1: _easeSineInObj.easing,//Sine_EaseIn
    2: _easeSineOutObj.easing,//Sine_EaseOut
    3: _easeSineInOutObj.easing,//Sine_EaseInOut

    4: _easeQuadraticActionIn.easing,//Quad_EaseIn
    5: _easeQuadraticActionOut.easing,//Quad_EaseOut
    6: _easeQuadraticActionInOut.easing,//Quad_EaseInOut

    7: _easeCubicActionIn.easing, //Cubic_EaseIn
    8: _easeCubicActionOut.easing,//Cubic_EaseOut
    9: _easeCubicActionInOut.easing,//Cubic_EaseInOut

    10: _easeCubicActionIn.easing,//Cubic_EaseIn
    11: _easeCubicActionOut.easing,//Cubic_EaseOut
    12: _easeCubicActionInOut.easing,//Cubic_EaseInOut

    13: _easeQuinticActionIn.easing,//Quint_EaseIn
    14: _easeQuinticActionOut.easing,//Quint_EaseOut
    15: _easeQuinticActionInOut.easing,//Quint_EaseInOut

    16: _easeExponentialInObj.easing,//Expo_EaseIn
    17: _easeExponentialOutObj.easing,//Expo_EaseOut
    18: _easeExponentialInOutObj.easing,//Expo_EaseInOut

    19: _easeCircleActionIn.easing,//Circ_EaseIn
    20: _easeCircleActionOut.easing,//Circ_EaseOut
    21: _easeCircleActionInOut.easing,//Circ_EaseInOut

    22: function (time: any, easingParam: any) {
        var period = 0.3;
        easingParam != null && ( period = easingParam[0] );
        return easeElasticIn(period).easing(time);
    },//Elastic_EaesIn
    23: function (time: any, easingParam: any) {
        var period = 0.3;
        easingParam != null && ( period = easingParam[0] );
        return easeElasticOut(period).easing(time);
    },//Elastic_EaesOut
    24: function (time: any, easingParam: any) {
        var period = 0.3;
        easingParam != null && ( period = easingParam[0] );
        return easeElasticInOut(period).easing(time);
    },//Elastic_EaesInOut

    25: _easeBackInObj.easing, //Back_EaseIn
    26: _easeBackOutObj.easing, //Back_EaseOut
    27: _easeBackInOutObj.easing, //Back_EaseInOut

    28: _easeBounceInObj.easing, //Bounce_EaseIn
    29: _easeBounceOutObj.easing, //Bounce_EaseOut
    30: _easeBounceInOutObj.easing //Bounce_EaseInOut
};

/**
 * Visible frame
 * To control the display state
 * @class * @extend uStudio.Frame
 */
uStudio.VisibleFrame = uStudio.Frame.extend({

    _visible: true,

    ctor: function () {
        uStudio.Frame.prototype.ctor.call(this);
        this._visible = true;
    },

    /**
     * the execution of the callback
     * @param nextFrame - */
    onEnter: function (nextFrame: any) {
        if (this._node)
            this._node.setVisible(this._visible);
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     * @returns {uStudio.VisibleFrame}
     */
    clone: function () {
        var frame = new uStudio.VisibleFrame();
        frame.setVisible(this._visible);

        frame._cloneProperty(this);

        return frame;
    },

    /**
     * Set display state
     * @param visible - */
    setVisible: function (visible: any) {
        this._visible = visible;
    },

    /**
     * Get the display state
     * @returns {Boolean}
     */
    isVisible: function () {
        return this._visible;
    }

});

/**
 * Create the visible frame
 *
 * @deprecated v3.0, please use new uStudio.VisibleFrame() instead.
 * @returns {uStudio.VisibleFrame}
 */
uStudio.VisibleFrame.create = function () {
    return new uStudio.VisibleFrame();
};

/**
 * Texture frame
 * @class * @extend uStudio.Frame
 */
uStudio.TextureFrame = uStudio.Frame.extend({

    _sprite: null,
    _textureName: null,

    ctor: function () {
        uStudio.Frame.prototype.ctor.call(this);

        this._textureName = "";
    },

    /**
     * Set the node element to draw texture
     * @param node - */
    setNode: function (node: any) {
        uStudio.Frame.prototype.setNode.call(this, node);
        this._sprite = node;
    },

    /**
     * the execution of the callback
     * @param nextFrame - */
    onEnter: function (nextFrame: any) {
        if (this._sprite) {
            var spriteBlendFunc = this._sprite.getBlendFunc();
            var spriteFrame = spriteFrameCache._spriteFrames[this._textureName];
            if (spriteFrame != null)
                this._sprite.setSpriteFrame(spriteFrame);
            else
                this._sprite.setTexture(this._textureName);

            if (this._sprite.getBlendFunc() !== spriteBlendFunc)
                this._sprite.setBlendFunc(spriteBlendFunc);
        }

    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     * @returns {uStudio.TextureFrame}
     */
    clone: function () {
        var frame = new uStudio.TextureFrame();
        frame.setTextureName(this._textureName);
        frame._cloneProperty(this);
        return frame;
    },

    /**
     * Set the texture name
     * @param textureName - */
    setTextureName: function (textureName: any) {
        this._textureName = textureName;
    },

    /**
     * Gets the Texture name
     * @returns {null}
     */
    getTextureName: function () {
        return this._textureName;
    }

});

/**
 * Create the Texture frame
 *
 * @deprecated v3.0, please use new uStudio.TextureFrame() instead.
 * @returns {uStudio.TextureFrame}
 */
uStudio.TextureFrame.create = function () {
    return new uStudio.TextureFrame();
};

/**
 * Rotation Frame
 * @class * @extend uStudio.Frame
 */
uStudio.RotationFrame = uStudio.Frame.extend({

    _rotation: null,
    _betwennRotation: null,

    ctor: function () {
        uStudio.Frame.prototype.ctor.call(this);
        this._rotation = 0;
    },

    /**
     * the execution of the callback
     * @param nextFrame - */
    onEnter: function (nextFrame: any) {
        if (!this._node)
            return;
        this._node.setRotation(this._rotation);

        if (this._tween) {
            this._betwennRotation = nextFrame._rotation - this._rotation;
        }
    },

    /**
     * Each frame logic
     * @param percent - */
    _onApply: function (percent: any) {
        if (this._betwennRotation !== 0) {
            var rotation = this._rotation + percent * this._betwennRotation;
            this._node.setRotation(rotation);
        }
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     * @returns {uStudio.RotationFrame}
     */
    clone: function () {
        var frame = new uStudio.RotationFrame();
        frame.setRotation(this._rotation);

        frame._cloneProperty(this);

        return frame;
    },

    /**
     * Set the rotation
     * @param rotation - */
    setRotation: function (rotation: any) {
        this._rotation = rotation;
    },

    /**
     * Gets the rotation
     * @returns {Number}
     */
    getRotation: function () {
        return this._rotation;
    }

});

/**
 * Create the Rotation frame
 *
 * @deprecated v3.0, please use new uStudio.RotationFrame() instead.
 * @returns {uStudio.RotationFrame}
 */
uStudio.RotationFrame.create = function () {
    return new uStudio.RotationFrame();
};

/**
 * Skew frame
 * @class * @extend uStudio.Frame
 */
uStudio.SkewFrame = uStudio.Frame.extend({

    _skewX: null,
    _skewY: null,
    _betweenSkewX: null,
    _betweenSkewY: null,

    ctor: function () {
        uStudio.Frame.prototype.ctor.call(this);
        this._skewX = 0;
        this._skewY = 0;
    },

    /**
     * the execution of the callback
     * @param nextFrame - */
    onEnter: function (nextFrame: any) {
        if (!this._node)
            return;
        this._node.setSkewX(this._skewX);
        this._node.setSkewY(this._skewY);

        if (this._tween) {
            this._betweenSkewX = nextFrame._skewX - this._skewX;
            this._betweenSkewY = nextFrame._skewY - this._skewY;
        }

    },

    /**
     * Each frame logic
     * @param percent - */
    _onApply: function (percent: any) {
        if (this._betweenSkewX !== 0 || this._betweenSkewY !== 0) {
            var skewx = this._skewX + percent * this._betweenSkewX;
            var skewy = this._skewY + percent * this._betweenSkewY;

            this._node.setSkewX(skewx);
            this._node.setSkewY(skewy);
        }
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     * @returns {uStudio.SkewFrame}
     */
    clone: function () {
        var frame = new uStudio.SkewFrame();
        frame.setSkewX(this._skewX);
        frame.setSkewY(this._skewY);

        frame._cloneProperty(this);

        return frame;
    },

    /**
     * Set the skew x
     * @param skewx - */
    setSkewX: function (skewx: any) {
        this._skewX = skewx;
    },

    /**
     * Gets the skew x
     * @returns {Number}
     */
    getSkewX: function () {
        return this._skewX;
    },

    /**
     * Set the skew y
     * @param skewy - */
    setSkewY: function (skewy: any) {
        this._skewY = skewy;
    },

    /**
     * Gets the skew y
     * @returns {Number}
     */
    getSkewY: function () {
        return this._skewY;
    }

});

/**
 * Create the Skew frame
 *
 * @deprecated v3.0, please use new uStudio.SkewFrame() instead.
 * @returns {uStudio.SkewFrame}
 */
uStudio.SkewFrame.create = function () {
    return new uStudio.SkewFrame();
};

/**
 * Rotation skew frame
 * @class * @extend uStudio.SkewFrame
 */
uStudio.RotationSkewFrame = uStudio.SkewFrame.extend({

    /**
     * the execution of the callback
     * @param nextFrame - */
    onEnter: function (nextFrame: any) {
        if (!this._node)
            return;
        this._node.setRotationX(this._skewX);
        this._node.setRotationY(this._skewY);

        if (this._tween) {
            this._betweenSkewX = nextFrame._skewX - this._skewX;
            this._betweenSkewY = nextFrame._skewY - this._skewY;
        }

    },

    /**
     * Each frame logic
     * @param percent - */
    _onApply: function (percent: any) {
        if (this._node && (this._betweenSkewX !== 0 || this._betweenSkewY !== 0)) {
            var skewx = this._skewX + percent * this._betweenSkewX;
            var skewy = this._skewY + percent * this._betweenSkewY;

            this._node.setRotationX(skewx);
            this._node.setRotationY(skewy);
        }

    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     * @returns {uStudio.RotationSkewFrame}
     */
    clone: function () {
        var frame = new uStudio.RotationSkewFrame();
        frame.setSkewX(this._skewX);
        frame.setSkewY(this._skewY);

        frame._cloneProperty(this);

        return frame;

    }

});

/**
 * Create the RotationSkew frame
 *
 * @deprecated v3.0, please use new uStudio.RotationSkewFrame() instead.
 * @returns {uStudio.RotationSkewFrame}
 */
uStudio.RotationSkewFrame.create = function () {
    return new uStudio.RotationSkewFrame();
};

/**
 * Position frame
 * @class * @extend uStudio.Frame
 */
uStudio.PositionFrame = uStudio.Frame.extend({

    _position: null,
    _betweenX: null,
    _betweenY: null,

    ctor: function () {
        uStudio.Frame.prototype.ctor.call(this);
        this._position = p(0, 0);
    },

    /**
     * the execution of the callback
     * @param nextFrame - */
    onEnter: function (nextFrame: any) {
        if (!this._node)
            return;

        this._node.setPosition(this._position);

        if (this._tween) {
            this._betweenX = nextFrame._position.x - this._position.x;
            this._betweenY = nextFrame._position.y - this._position.y;
        }
    },

    /**
     * Each frame logic
     * @param percent - */
    _onApply: function (percent: any) {
        if (this._node && (this._betweenX !== 0 || this._betweenY !== 0)) {
            var p = _uPoint(0, 0);
            p.x = this._position.x + this._betweenX * percent;
            p.y = this._position.y + this._betweenY * percent;

            this._node.setPosition(p);
        }
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     * @returns {uStudio.PositionFrame}
     */
    clone: function () {
        var frame = new uStudio.PositionFrame();
        frame.setPosition(this._position);

        frame._cloneProperty(this);

        return frame;
    },

    /**
     * Set the position
     * @param position - */
    setPosition: function (position: any) {
        this._position = position;
    },

    /**
     * gets the position
     * @returns {p}
     */
    getPosition: function () {
        return this._position;
    },

    /**
     * Set the position x
     * @param x - */
    setX: function (x: any) {
        this._position.x = x;
    },

    /**
     * Gets the position x
     * @returns {Number}
     */
    getX: function () {
        return this._position.x;
    },

    /**
     * Set the position y
     * @param y - */
    setY: function (y: any) {
        this._position.y = y;
    },

    /**
     * Gets the position y
     * @returns {Number}
     */
    getY: function () {
        return this._position.y;
    }

});

/**
 * Create the Position frame
 *
 * @deprecated v3.0, please use new uStudio.PositionFrame() instead.
 * @returns {uStudio.PositionFrame}
 */
uStudio.PositionFrame.create = function () {
    return new uStudio.PositionFrame();
};

/**
 * Scale frame
 * @class * @xtend uStudio.Frame
 */
uStudio.ScaleFrame = uStudio.Frame.extend({

    _scaleX: null,
    _scaleY: null,
    _betweenScaleX: null,
    _betweenScaleY: null,

    ctor: function () {
        uStudio.Frame.prototype.ctor.call(this);
        this._scaleX = 1;
        this._scaleY = 1;
    },

    /**
     * the execution of the callback
     * @param nextFrame - */
    onEnter: function (nextFrame: any) {
        if (!this._node)
            return;
        this._node.setScaleX(this._scaleX);
        this._node.setScaleY(this._scaleY);

        if (this._tween) {
            this._betweenScaleX = nextFrame._scaleX - this._scaleX;
            this._betweenScaleY = nextFrame._scaleY - this._scaleY;
        }

    },

    /**
     * Each frame logic
     * @param percent - */
    _onApply: function (percent: any) {
        if (this._node && (this._betweenScaleX !== 0 || this._betweenScaleY !== 0)) {
            var scaleX = this._scaleX + this._betweenScaleX * percent;
            var scaleY = this._scaleY + this._betweenScaleY * percent;

            this._node.setScaleX(scaleX);
            this._node.setScaleY(scaleY);
        }
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     * @returns {uStudio.ScaleFrame}
     */
    clone: function () {
        var frame = new uStudio.ScaleFrame();
        frame.setScaleX(this._scaleX);
        frame.setScaleY(this._scaleY);

        frame._cloneProperty(this);

        return frame;

    },

    /**
     * Set the scale
     * @param scale - */
    setScale: function (scale: any) {
        this._scaleX = scale;
        this._scaleY = scale;
    },

    /**
     * Set the scale x
     * @param scaleX - */
    setScaleX: function (scaleX: any) {
        this._scaleX = scaleX;
    },

    /**
     * Gets the scale x
     * @returns {Number}
     */
    getScaleX: function () {
        return this._scaleX;
    },

    /**
     * Set the scale y
     * @param scaleY - */
    setScaleY: function (scaleY: any) {
        this._scaleY = scaleY;
    },

    /**
     * Gets the scale y
     * @returns {Number}
     */
    getScaleY: function () {
        return this._scaleY;
    }

});

/**
 * Create the Scale frame
 *
 * @deprecated v3.0, please use new uStudio.ScaleFrame() instead.
 * @returns {uStudio.ScaleFrame}
 */
uStudio.ScaleFrame.create = function () {
    return new uStudio.ScaleFrame();
};

/**
 * AnchorPoint frame
 * @class * @extend uStudio.Frame
 */
uStudio.AnchorPointFrame = uStudio.Frame.extend({

    _anchorPoint: null,

    ctor: function () {
        uStudio.Frame.prototype.ctor.call(this);
        this._anchorPoint = p(0, 0);
    },

    /**
     * the execution of the callback
     * @param nextFrame - */
    onEnter: function (nextFrame: any) {
        if (this._node)
            this._node.setAnchorPoint(this._anchorPoint);
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     * @returns {uStudio.AnchorPointFrame}
     */
    clone: function () {
        var frame = new uStudio.AnchorPointFrame();
        frame.setAnchorPoint(this._anchorPoint);

        frame._cloneProperty(this);

        return frame;
    },

    /**
     * Set the anchor point
     * @param point - */
    setAnchorPoint: function (point: any) {
        this._anchorPoint = point;
    },

    /**
     * Gets the anchor point
     * @returns {p}
     */
    getAnchorPoint: function () {
        return this._anchorPoint;
    }

});

/**
 * Create the AnchorPoint frame
 *
 * @deprecated v3.0, please use new uStudio.AnchorPointFrame() instead.
 * @returns {uStudio.AnchorPointFrame}
 */
uStudio.AnchorPointFrame.create = function () {
    return new uStudio.AnchorPointFrame();
};

/**
 * Static param
 * @namespace
 */
uStudio.InnerActionType = {
    LoopAction: 0,
    NoLoopAction: 1,
    SingleFrame: 2
};

/**
 * Inner action frame
 * @class * @extend uStudio.Frame
 */
uStudio.InnerActionFrame = uStudio.Frame.extend({

    _innerActionType: null,
    _startFrameIndex: null,

    _endFrameIndex: 0,
    _singleFrameIndex: 0,
    _enterWithName: null,
    _animationName: "",

    ctor: function () {
        uStudio.Frame.prototype.ctor.call(this);

        this._enterWithName = false;
        this._innerActionType = uStudio.InnerActionType.LoopAction;
        this._startFrameIndex = 0;
    },

    /**
     * the execution of the callback
     * @param nextFrame - */
    onEnter: function (nextFrame: any) {
        if (!this._node)  return;
        var innerActiontimeline = this._node.getActionByTag(this._node.getTag());
        if (!innerActiontimeline) return;
        if (uStudio.InnerActionType.SingleFrame === this._innerActionType) {
            innerActiontimeline.gotoFrameAndPause(this._singleFrameIndex);
            return;
        }

        var innerStart = this._startFrameIndex;
        var innerEnd = this._endFrameIndex;
        if (this._enterWithName) {
            if (this._animationName === "-- ALL --") {
                innerStart = 0;
                innerEnd = innerActiontimeline.getDuration();
            } else if (innerActiontimeline.isAnimationInfoExists(this._animationName)) {
                var info = innerActiontimeline.getAnimationInfo(this._animationName);
                innerStart = info.startIndex;
                innerEnd = info.endIndex;
            } else {
                log("Animation %s not exists!", this._animationName);
            }
        }

        var duration = this._timeline.getActionTimeline().getDuration();
        var odddiff = duration - this._frameIndex - innerEnd + innerStart;
        if (odddiff < 0) {
            innerEnd += odddiff;
        }

        if (uStudio.InnerActionType.NoLoopAction === this._innerActionType) {
            innerActiontimeline.gotoFrameAndPlay(innerStart, innerEnd, false);
        } else if (uStudio.InnerActionType.LoopAction === this._innerActionType) {
            innerActiontimeline.gotoFrameAndPlay(innerStart, innerEnd, true);
        }
    },

    setAnimationName: function (animationName: any) {
        this._animationName = animationName;
    },

    setSingleFrameIndex: function (frameIndex: any) {
        this._singleFrameIndex = frameIndex;
    },

    getSingleFrameIndex: function () {
        return this._startFrameIndex;
    },

    setEnterWithName: function (isEnterWithName: any) {
        this._enterWithName = isEnterWithName;
    },

    getEnterWithName: function () {
        return this._enterWithName;
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     * @returns {uStudio.InnerActionFrame}
     */
    clone: function () {
        var frame = new uStudio.InnerActionFrame();
        frame.setInnerActionType(this._innerActionType);
        frame.setStartFrameIndex(this._startFrameIndex);
        frame.setEnterWithName(this._enterWithName);
        frame.setAnimationName(this._animationName);
        frame.setSingleFrameIndex(this._singleFrameIndex);

        frame._cloneProperty(this);

        return frame;

    },

    /**
     * Set the inner action type
     * @param type - */
    setInnerActionType: function (type: any) {
        this._innerActionType = type;
    },

    /**
     * Gets the inner action type
     * @returns {uStudio.InnerActionType}
     */
    getInnerActionType: function () {
        return this._innerActionType;
    },

    /**
     * Set the start frame index
     * @param frameIndex - */
    setStartFrameIndex: function (frameIndex: any) {
        this._startFrameIndex = frameIndex;
    },

    /**
     * Get the start frame index
     * @returns {Number}
     */
    getStartFrameIndex: function () {
        return this._startFrameIndex;
    }

});

/**
 * Create the InnerAction frame
 *
 * @deprecated v3.0, please use new uStudio.InnerActionFrame() instead.
 * @returns {uStudio.InnerActionFrame}
 */
uStudio.InnerActionFrame.create = function () {
    return new uStudio.InnerActionFrame();
};

/**
 * Color frame
 * @class * @extend uStudio.Frame
 */
uStudio.ColorFrame = uStudio.Frame.extend({

    _alpha: null,
    _color: null,

    _betweenAlpha: null,
    _betweenRed: null,
    _betweenGreen: null,
    _betweenBlue: null,

    ctor: function () {
        uStudio.Frame.prototype.ctor.call(this);
        this._color = color(255, 255, 255);
    },

    /**
     * the execution of the callback
     * @param nextFrame - */
    onEnter: function (nextFrame: any) {
        if (!this._node)
            return;
        this._node.setColor(this._color);
        if (this._tween) {
            var color = nextFrame._color;
            this._betweenRed = color.r - this._color.r;
            this._betweenGreen = color.g - this._color.g;
            this._betweenBlue = color.b - this._color.b;
        }

    },

    /**
     * Each frame logic
     * @param percent - */
    _onApply: function (percent: any) {
        if (this._node && this._tween && (this._betweenAlpha !== 0 || this._betweenRed !== 0 || this._betweenGreen !== 0 || this._betweenBlue !== 0)) {

            var color = _uColor(255, 255, 255);
            color.r = this._color.r + this._betweenRed * percent;
            color.g = this._color.g + this._betweenGreen * percent;
            color.b = this._color.b + this._betweenBlue * percent;

            this._node.setColor(color);
            if (this._alpha !== null) {
                var alpha = this._alpha + this._betweenAlpha * percent;
                this._node.setOpacity(alpha);
            }

        }
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     * @returns {uStudio.ColorFrame}
     */
    clone: function () {
        var frame = new uStudio.ColorFrame();
        frame.setColor(this._color);
        frame._cloneProperty(this);
        return frame;
    },

    /**
     * Set the color
     * @param color - */
    setColor: function (color: any) {
        this._color = color;
    },

    /**
     * Gets the color
     * @returns {color}
     */
    getColor: function () {
        return this._color;
    }

});

/**
 * Create the Color frame
 *
 * @deprecated v3.0, please use new uStudio.ColorFrame() instead.
 * @returns {uStudio.ColorFrame}
 */
uStudio.ColorFrame.create = function () {
    return new uStudio.ColorFrame();
};

/**
 * Alpha frame
 * @class * @extend uStudio.Frame
 */
uStudio.AlphaFrame = uStudio.Frame.extend({

    _alpha: null,
    _betweenAlpha: null,

    ctor: function () {
        uStudio.Frame.prototype.ctor.call(this);
        this._alpha = 255;
    },

    onEnter: function (nextFrame: any) {
        if (!this._node)
            return;
        this._node.setOpacity(this._alpha);
        if (this._tween) {
            this._betweenAlpha = nextFrame._alpha - this._alpha;
        }
    },

    _onApply: function (percent: any) {
        if (!this._node)
            return;
        var alpha = this._alpha + this._betweenAlpha * percent;
        this._node.setOpacity(alpha);
    },

    /**
     * Set the alpha
     * @param alpha - */
    setAlpha: function (alpha: any) {
        this._alpha = alpha;
    },

    /**
     * Gets the alpha
     * @returns {Number}
     */
    getAlpha: function () {
        return this._alpha;
    },

    clone: function () {
        var frame = new uStudio.AlphaFrame();
        frame.setAlpha(this._alpha);
        frame._cloneProperty(this);
        return frame;
    }
});

/**
 * Event frame
 * @class * @extend uStudio.Frame
 */
uStudio.EventFrame = uStudio.Frame.extend({

    _event: null,

    ctor: function () {
        uStudio.Frame.prototype.ctor.call(this);
        this._event = "";
        this._enterWhenPassed = true;
    },

    /**
     * the execution of the callback
     * @param nextFrame - */
    onEnter: function (nextFrame: any) {
        this._emitEvent();
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     * @returns {uStudio.EventFrame}
     */
    clone: function () {
        var frame = new uStudio.EventFrame();
        frame.setEvent(this._event);

        frame._cloneProperty(this);

        return frame;
    },

    /**
     * Set the event
     * @param event
     */
    setEvent: function (event: any) {
        this._event = event;
    },

    /**
     * Gets the event
     * @returns {null}
     */
    getEvent: function () {
        return this._event;
    }

});

/**
 * Create the Event frame
 *
 * @deprecated v3.0, please use new uStudio.EventFrame() instead.
 * @returns {uStudio.EventFrame}
 */
uStudio.EventFrame.create = function () {
    return new uStudio.EventFrame();
};

/**
 * zOrder frame
 * @class * @extend uStudio.Frame
 */
uStudio.ZOrderFrame = uStudio.Frame.extend({

    _zorder: 0,

    /**
     * the execution of the callback
     * @param nextFrame - */
    onEnter: function (nextFrame: any) {
        if (this._node)
            this._node.setLocalZOrder(this._zorder);
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     * @returns {uStudio.ZOrderFrame}
     */
    clone: function () {
        var frame = new uStudio.ZOrderFrame();
        frame.setZOrder(this._zorder);

        frame._cloneProperty(this);

        return frame;
    },

    /**
     * Set the zOrder
     * @param zorder - */
    setZOrder: function (zorder: any) {
        this._zorder = zorder;
    },

    /**
     * Gets the zOrder
     * @returns {Number}
     */
    getZOrder: function () {
        return this._zorder;
    }

});

/**
 * Create the ZOrder frame
 *
 * @deprecated v3.0, please use new uStudio.ZOrderFrame() instead.
 * @returns {uStudio.ZOrderFrame}
 */
uStudio.ZOrderFrame.create = function () {
    return new uStudio.ZOrderFrame();
};

uStudio.BlendFuncFrame = uStudio.Frame.extend({
    ctor: function () {
        this._super();
        this._blendFunc = null;
    },

    onEnter: function (nextFrame: any, currentFrameIndex: any) {
        if (this._node && this._blendFunc)
            this._node.setBlendFunc(this._blendFunc);
    },

    clone: function () {
        var frame = new uStudio.BlendFuncFrame();
        frame.setBlendFunc(this._blendFunc);
        frame._cloneProperty(this);
        return frame;
    },

    setBlendFunc: function (blendFunc: any) {
        if (blendFunc && blendFunc.src && blendFunc.dst)
            this._blendFunc = blendFunc;
    },

    getBlendFunc: function () {
        return this._blendFunc;
    }
});

uStudio.BlendFuncFrame.create = function () {
    return new uStudio.BlendFuncFrame();
};
