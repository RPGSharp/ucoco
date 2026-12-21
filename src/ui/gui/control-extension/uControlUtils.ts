export let RGBA: any
export let HSV: any
export let ControlUtils: any
import { Sprite } from '../../../core/sprites/uSprite.js'
import { rectUnion } from '../../../core/cocoa/uGeometry.js'
/**
 * An RGBA color class, its value present as percent
 * @param r - * @param g - * @param b - * @param a - * @constructor
 */
RGBA = function(this: any, r: any,g: any,b: any,a: any){
    this.r = r ;    // percent
    this.g = g ;    // percent
    this.b = b ;    // percent
    this.a = a ;    // percent
};

HSV = function(this: any, h: any,s: any,v: any){
    this.h = h ;     // angle in degrees
    this.s = s ;     // percent
    this.v = v ;     // percent
};

ControlUtils = {};

ControlUtils.addSpriteToTargetWithPosAndAnchor = function(spriteName: any,target: any,pos: any,anchor: any){
    var sprite = new Sprite("#" + spriteName);

    if (!sprite)
        return null;

    sprite.setPosition(pos);
    sprite.setAnchorPoint(anchor);
    target.addChild(sprite);
    return sprite;
};

ControlUtils.HSVfromRGB = function(rgbaValue: any){
    var out = new HSV();
    var min: any, max: any, delta: any;

    min = rgbaValue.r < rgbaValue.g ? rgbaValue.r : rgbaValue.g;
    min = min  < rgbaValue.b ? min  : rgbaValue.b;

    max = rgbaValue.r > rgbaValue.g ? rgbaValue.r : rgbaValue.g;
    max = max  > rgbaValue.b ? max  : rgbaValue.b;

    out.v = max;                                // v
    delta = max - min;
    if( max > 0.0 ){
        out.s = (delta / max);                  // s
    } else {
        // r = g = b = 0                        // s = 0, v is undefined
        out.s = 0.0;
        out.h = -1;                            // its now undefined (don't know if setting to NAN is a good idea)
        return out;
    }

    if( rgbaValue.r >= max ){                        // > is bogus, just keeps compilor happy
        out.h = ( rgbaValue.g - rgbaValue.b ) / delta;        // between yellow & magenta
    } else {
        if( rgbaValue.g >= max )
            out.h = 2.0 + ( rgbaValue.b - rgbaValue.r ) / delta;  // between cyan & yellow
        else
            out.h = 4.0 + ( rgbaValue.r - rgbaValue.g ) / delta;  // between magenta & cyan
    }

    out.h *= 60.0;                              // degrees

    if( out.h < 0.0 )
        out.h += 360.0;

    return out;
};

ControlUtils.RGBfromHSV = function(hsvValue: any){
    var hh: any, p: any, q: any, t: any, ff: any;
    var i: any;
    var out = new RGBA();
    out.a = 1;

    if (hsvValue.s <= 0.0){ // < is bogus, just shuts up warnings

        if (!hsvValue.h){ // value.h == NAN
            out.r = hsvValue.v;
            out.g = hsvValue.v;
            out.b = hsvValue.v;
            return out;
        }

        // error - should never happen
        out.r = 0.0;
        out.g = 0.0;
        out.b = 0.0;
        return out;
    }

    hh = hsvValue.h;
    if(hh >= 360.0)
        hh = 0.0;
    hh /= 60.0;

    i = 0 | hh;
    ff = hh - i;
    p = hsvValue.v * (1.0 - hsvValue.s);
    q = hsvValue.v * (1.0 - (hsvValue.s * ff));
    t = hsvValue.v * (1.0 - (hsvValue.s * (1.0 - ff)));

    switch(i) {
        case 0:
            out.r = hsvValue.v;
            out.g = t;
            out.b = p;
            break;
        case 1:
            out.r = q;
            out.g = hsvValue.v;
            out.b = p;
            break;
        case 2:
            out.r = p;
            out.g = hsvValue.v;
            out.b = t;
            break;

        case 3:
            out.r = p;
            out.g = q;
            out.b = hsvValue.v;
            break;
        case 4:
            out.r = t;
            out.g = p;
            out.b = hsvValue.v;
            break;
        default:
            out.r = hsvValue.v;
            out.g = p;
            out.b = q;
            break;
    }
    return out;
};

ControlUtils.CCRectUnion = function(rect1: any, rect2: any){
    return rectUnion(rect1,rect2);
};