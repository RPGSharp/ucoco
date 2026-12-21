import { uStudio } from '../../CocoStudio.js'
/**
 * TweenType
 * @type Object
 */
uStudio.TweenType = {
    CUSTOM_EASING: -1,
    LINEAR: 0,

    SINE_EASEIN: 1,
    SINE_EASEOUT: 2,
    SINE_EASEINOUT: 3,

    QUAD_EASEIN: 4,
    QUAD_EASEOUT: 5,
    QUAD_EASEINOUT: 6,

    CUBIC_EASEIN: 7,
    CUBIC_EASEOUT: 8,
    CUBIC_EASEINOUT: 9,

    QUART_EASEIN: 10,
    QUART_EASEOUT: 11,
    QUART_EASEINOUT: 12,

    QUINT_EASEIN: 13,
    QUINT_EASEOUT: 14,
    QUINT_EASEINOUT: 15,

    EXPO_EASEIN: 16,
    EXPO_EASEOUT: 17,
    EXPO_EASEINOUT: 18,

    CIRC_EASEIN: 19,
    CIRC_EASEOUT: 20,
    CIRC_EASEINOUT: 21,

    ELASTIC_EASEIN: 22,
    ELASTIC_EASEOUT: 23,
    ELASTIC_EASEINOUT: 24,

    BACK_EASEIN: 25,
    BACK_EASEOUT: 26,
    BACK_EASEINOUT: 27,

    BOUNCE_EASEIN: 28,
    BOUNCE_EASEOUT: 29,
    BOUNCE_EASEINOUT: 30,

    TWEEN_EASING_MAX: 10000
};

uStudio.TweenFunction = uStudio.TweenFunction || uStudio.Class.extend({});

uStudio.DOUBLE_PI = uStudio.M_PI_X_2 = Math.PI * 2;
uStudio.HALF_PI = uStudio.M_PI_2 = Math.PI / 2;
uStudio.M_PI = Math.PI;

uStudio.TweenFunction.tweenTo = function (time: any, type: any, easingParam: any) {
    var delta = 0;

    switch (type) {
        case uStudio.TweenType.CUSTOM_EASING:
            delta = this.customEase(time, easingParam);
            break;
        case uStudio.TweenType.LINEAR:
            delta = this.linear(time);
            break;
        case uStudio.TweenType.SINE_EASEIN:
            delta = this.sineEaseIn(time);
            break;
        case uStudio.TweenType.SINE_EASEOUT:
            delta = this.sineEaseOut(time);
            break;
        case uStudio.TweenType.SINE_EASEINOUT:
            delta = this.sineEaseInOut(time);
            break;

        case uStudio.TweenType.QUAD_EASEIN:
            delta = this.quadEaseIn(time);
            break;
        case uStudio.TweenType.QUAD_EASEOUT:
            delta = this.quadEaseOut(time);
            break;
        case uStudio.TweenType.QUAD_EASEINOUT:
            delta = this.quadEaseInOut(time);
            break;

        case uStudio.TweenType.CUBIC_EASEIN:
            delta = this.cubicEaseIn(time);
            break;
        case uStudio.TweenType.CUBIC_EASEOUT:
            delta = this.cubicEaseOut(time);
            break;
        case uStudio.TweenType.CUBIC_EASEINOUT:
            delta = this.cubicEaseInOut(time);
            break;

        case uStudio.TweenType.QUART_EASEIN:
            delta = this.quartEaseIn(time);
            break;
        case uStudio.TweenType.QUART_EASEOUT:
            delta = this.quartEaseOut(time);
            break;
        case uStudio.TweenType.QUART_EASEINOUT:
            delta = this.quartEaseInOut(time);
            break;

        case uStudio.TweenType.QUINT_EASEIN:
            delta = this.quintEaseIn(time);
            break;
        case uStudio.TweenType.QUINT_EASEOUT:
            delta = this.quintEaseOut(time);
            break;
        case uStudio.TweenType.QUINT_EASEINOUT:
            delta = this.quintEaseInOut(time);
            break;

        case uStudio.TweenType.EXPO_EASEIN:
            delta = this.expoEaseIn(time);
            break;
        case uStudio.TweenType.EXPO_EASEOUT:
            delta = this.expoEaseOut(time);
            break;
        case uStudio.TweenType.EXPO_EASEINOUT:
            delta = this.expoEaseInOut(time);
            break;

        case uStudio.TweenType.CIRC_EASEIN:
            delta = this.circEaseIn(time);
            break;
        case uStudio.TweenType.CIRC_EASEOUT:
            delta = this.circEaseOut(time);
            break;
        case uStudio.TweenType.CIRC_EASEINOUT:
            delta = this.circEaseInOut(time);
            break;

        case uStudio.TweenType.ELASTIC_EASEIN:
            var period = 0.3;
            if(null != easingParam && easingParam.length > 0){
                period = easingParam[0];
            }
            delta = this.elasticEaseIn(time, period);
            break;
        case uStudio.TweenType.ELASTIC_EASEOUT:
            var period = 0.3;
            if(null != easingParam && easingParam.length > 0){
                period = easingParam[0];
            }
            delta = this.elasticEaseOut(time, period);
            break;
        case uStudio.TweenType.ELASTIC_EASEINOUT:
            var period = 0.3;
            if(null != easingParam && easingParam.length > 0){
                period = easingParam[0];
            }
            delta = this.elasticEaseInOut(time, period);
            break;

        case uStudio.TweenType.BACK_EASEIN:
            delta = this.backEaseIn(time);
            break;
        case uStudio.TweenType.BACK_EASEOUT:
            delta = this.backEaseOut(time);
            break;
        case uStudio.TweenType.BACK_EASEINOUT:
            delta = this.backEaseInOut(time);
            break;

        case uStudio.TweenType.BOUNCE_EASEIN:
            delta = this.bounceEaseIn(time);
            break;
        case uStudio.TweenType.BOUNCE_EASEOUT:
            delta = this.bounceEaseOut(time);
            break;
        case uStudio.TweenType.BOUNCE_EASEINOUT:
            delta = this.bounceEaseInOut(time);
            break;

        default:
            delta = this.sineEaseInOut(time);
            break;
    }

    return delta;
};


// Linear
uStudio.TweenFunction.linear = function (time: any) {
    return time;
};


// Sine Ease
uStudio.TweenFunction.sineEaseIn = function (time: any) {
    return -1 * Math.cos(time * uStudio.HALF_PI) + 1;
};
uStudio.TweenFunction.sineEaseOut = function (time: any) {
    return Math.sin(time * uStudio.HALF_PI);
};
uStudio.TweenFunction.sineEaseInOut = function (time: any) {
    return -0.5 * (Math.cos(uStudio.M_PI * time) - 1);
};


// Quad Ease
uStudio.TweenFunction.quadEaseIn = function (time: any) {
    return time * time;
};
uStudio.TweenFunction.quadEaseOut = function (time: any) {
    return -1 * time * (time - 2);
};
uStudio.TweenFunction.quadEaseInOut = function (time: any) {
    time = time * 2;
    if (time < 1)
        return 0.5 * time * time;
    --time;
    return -0.5 * (time * (time - 2) - 1);
};


// Cubic Ease
uStudio.TweenFunction.cubicEaseIn = function (time: any) {
    return time * time * time;
};
uStudio.TweenFunction.cubicEaseOut = function (time: any) {
    time -= 1;
    return (time * time * time + 1);
};
uStudio.TweenFunction.cubicEaseInOut = function (time: any) {
    time = time * 2;
    if (time < 1)
        return 0.5 * time * time * time;
    time -= 2;
    return 0.5 * (time * time * time + 2);
};


// Quart Ease
uStudio.TweenFunction.quartEaseIn = function (time: any) {
    return time * time * time * time;
};
uStudio.TweenFunction.quartEaseOut = function (time: any) {
    time -= 1;
    return -(time * time * time * time - 1);
};
uStudio.TweenFunction.quartEaseInOut = function (time: any) {
    time = time * 2;
    if (time < 1)
        return 0.5 * time * time * time * time;
    time -= 2;
    return -0.5 * (time * time * time * time - 2);
};


// Quint Ease
uStudio.TweenFunction.quintEaseIn = function (time: any) {
    return time * time * time * time * time;
};
uStudio.TweenFunction.quintEaseOut = function (time: any) {
    time -= 1;
    return (time * time * time * time * time + 1);
};
uStudio.TweenFunction.quintEaseInOut = function (time: any) {
    time = time * 2;
    if (time < 1)
        return 0.5 * time * time * time * time * time;
    time -= 2;
    return 0.5 * (time * time * time * time * time + 2);
};


// Expo Ease
uStudio.TweenFunction.expoEaseIn = function (time: any) {
    return time === 0 ? 0 : Math.pow(2, 10 * (time - 1)) - 0.001;
};
uStudio.TweenFunction.expoEaseOut = function (time: any) {
    return time === 1 ? 1 : (-Math.pow(2, -10 * time) + 1);
};
uStudio.TweenFunction.expoEaseInOut = function (time: any) {
    time /= 0.5;
    if (time < 1) {
        time = 0.5 * Math.pow(2, 10 * (time - 1));
    }
    else {
        time = 0.5 * (-Math.pow(2, -10 * (time - 1)) + 2);
    }

    return time;
};


// Circ Ease
uStudio.TweenFunction.circEaseIn = function (time: any) {
    return -1 * (Math.sqrt(1 - time * time) - 1);
};
uStudio.TweenFunction.circEaseOut = function (time: any) {
    time = time - 1;
    return Math.sqrt(1 - time * time);
};
uStudio.TweenFunction.circEaseInOut = function (time: any) {
    time = time * 2;
    if (time < 1)
        return -0.5 * (Math.sqrt(1 - time * time) - 1);
    time -= 2;
    return 0.5 * (Math.sqrt(1 - time * time) + 1);
};


// Elastic Ease
uStudio.TweenFunction.elasticEaseIn = function (time: any, easingParam: any) {
    var period = 0.3;

    if (easingParam.length > 0) {
        period = easingParam[0];
    }

    var newT = 0;
    if (time === 0 || time === 1) {
        newT = time;
    }
    else {
        var s = period / 4;
        time = time - 1;
        newT = -Math.pow(2, 10 * time) * Math.sin((time - s) * uStudio.DOUBLE_PI / period);
    }

    return newT;
};
uStudio.TweenFunction.elasticEaseOut = function (time: any, easingParam: any) {
    var period = 0.3;

    if (easingParam.length > 0) {
        period = easingParam[0];
    }

    var newT = 0;
    if (time === 0 || time === 1) {
        newT = time;
    }
    else {
        var s = period / 4;
        newT = Math.pow(2, -10 * time) * Math.sin((time - s) * uStudio.DOUBLE_PI / period) + 1;
    }

    return newT;
};
uStudio.TweenFunction.elasticEaseInOut = function (time: any, easingParam: any) {
    var period = 0.3;

    if (easingParam.length > 0) {
        period = easingParam[0];
    }

    var newT = 0;
    if (time === 0 || time === 1) {
        newT = time;
    }
    else {
        time = time * 2;
        if (!period) {
            period = 0.3 * 1.5;
        }

        var s = period / 4;

        time = time - 1;
        if (time < 0) {
            newT = -0.5 * Math.pow(2, 10 * time) * Math.sin((time - s) * uStudio.DOUBLE_PI / period);
        } else {
            newT = Math.pow(2, -10 * time) * Math.sin((time - s) * uStudio.DOUBLE_PI / period) * 0.5 + 1;
        }
    }
    return newT;
};


// Back Ease
uStudio.TweenFunction.backEaseIn = function (time: any) {
    var overshoot = 1.70158;
    return time * time * ((overshoot + 1) * time - overshoot);
};
uStudio.TweenFunction.backEaseOut = function (time: any) {
    var overshoot = 1.70158;

    time = time - 1;
    return time * time * ((overshoot + 1) * time + overshoot) + 1;
};
uStudio.TweenFunction.backEaseInOut = function (time: any) {
    var overshoot = 1.70158 * 1.525;

    time = time * 2;
    if (time < 1) {
        return (time * time * ((overshoot + 1) * time - overshoot)) / 2;
    }
    else {
        time = time - 2;
        return (time * time * ((overshoot + 1) * time + overshoot)) / 2 + 1;
    }
};


// Bounce Ease
uStudio.bounceTime = function (time: any) {
    if (time < 1 / 2.75) {
        return 7.5625 * time * time;
    } else if (time < 2 / 2.75) {
        time -= 1.5 / 2.75;
        return 7.5625 * time * time + 0.75;
    } else if (time < 2.5 / 2.75) {
        time -= 2.25 / 2.75;
        return 7.5625 * time * time + 0.9375;
    }

    time -= 2.625 / 2.75;
    return 7.5625 * time * time + 0.984375;
};
uStudio.TweenFunction.bounceEaseIn = function (time: any) {
    return 1 - uStudio.bounceTime(1 - time);
};

uStudio.TweenFunction.bounceEaseOut = function (time: any) {
    return uStudio.bounceTime(time);
};

uStudio.TweenFunction.bounceEaseInOut = function (time: any) {
    var newT = 0;
    if (time < 0.5) {
        time = time * 2;
        newT = (1 - uStudio.bounceTime(1 - time)) * 0.5;
    } else {
        newT = uStudio.bounceTime(time * 2 - 1) * 0.5 + 0.5;
    }

    return newT;
};


// Custom Ease
uStudio.TweenFunction.customEase = function (time: any, easingParam: any) {
    if (easingParam.length > 0) {
        var tt = 1 - time;
        return easingParam[1] * tt * tt * tt + 3 * easingParam[3] * time * tt * tt + 3 * easingParam[5] * time * time * tt + easingParam[7] * time * time * time;
    }
    return time;
};

uStudio.TweenFunction.easeIn = function(time: any, rate: any){
    return Math.pow(time, rate);
};

uStudio.TweenFunction.easeOut = function(time: any, rate: any){
    return Math.pow(time, 1 / rate);
};

uStudio.TweenFunction.easeInOut = function(time: any, rate: any){
    time *= 2;
    if(time < 1){
        return 0.5 * Math.pow(time, rate);
    }else{
        return 1 - 0.5 * Math.pow(2 - time, rate);
    }
};

uStudio.TweenFunction.quadraticIn = function(time: any){
    return Math.pow(time, 2);
};

uStudio.TweenFunction.quadraticOut = function(time: any){
    return -time * (time - 2);
};

uStudio.TweenFunction.bezieratFunction = function(a: any, b: any, c: any, d: any, t: any){
    return (Math.pow(1-t,3) * a + 3*t*(Math.pow(1-t,2))*b + 3*Math.pow(t,2)*(1-t)*c + Math.pow(t,3)*d );
};