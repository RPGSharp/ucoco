import { getClass } from '../../RuntimeState.js'
import { _tmp } from '../platform/uCommon.js'
import { defineGetterSetter } from '../platform/uClass.js'
_tmp.PrototypeLabelTTF = function () {
    var _p: any = getClass('LabelTTF').prototype;

    // Override properties
    defineGetterSetter(_p, "color", _p.getColor, _p.setColor);
    defineGetterSetter(_p, "opacity", _p.getOpacity, _p.setOpacity);

    // Extended properties
    /** @expose */
    _p.string;
    defineGetterSetter(_p, "string", _p.getString, _p.setString);
    /** @expose */
    _p.textAlign;
    defineGetterSetter(_p, "textAlign", _p.getHorizontalAlignment, _p.setHorizontalAlignment);
    /** @expose */
    _p.verticalAlign;
    defineGetterSetter(_p, "verticalAlign", _p.getVerticalAlignment, _p.setVerticalAlignment);
    /** @expose */
    _p.fontSize;
    defineGetterSetter(_p, "fontSize", _p.getFontSize, _p.setFontSize);
    /** @expose */
    _p.fontName;
    defineGetterSetter(_p, "fontName", _p.getFontName, _p.setFontName);
    /** @expose */
    _p.font;
    defineGetterSetter(_p, "font", _p._getFont, _p._setFont);
    /** @expose */
    _p.boundingSize;
    //defineGetterSetter(_p, "boundingSize", _p.getDimensions, _p.setDimensions);
    /** @expose */
    _p.boundingWidth;
    defineGetterSetter(_p, "boundingWidth", _p._getBoundingWidth, _p._setBoundingWidth);
    /** @expose */
    _p.boundingHeight;
    defineGetterSetter(_p, "boundingHeight", _p._getBoundingHeight, _p._setBoundingHeight);
    /** @expose */
    _p.fillStyle;
    defineGetterSetter(_p, "fillStyle", _p._getFillStyle, _p.setFontFillColor);
    /** @expose */
    _p.strokeStyle;
    defineGetterSetter(_p, "strokeStyle", _p._getStrokeStyle, _p._setStrokeStyle);
    /** @expose */
    _p.lineWidth;
    defineGetterSetter(_p, "lineWidth", _p._getLineWidth, _p._setLineWidth);
    /** @expose */
    _p.shadowOffset;
    //defineGetterSetter(_p, "shadowOffset", _p._getShadowOffset, _p._setShadowOffset);
    /** @expose */
    _p.shadowOffsetX;
    defineGetterSetter(_p, "shadowOffsetX", _p._getShadowOffsetX, _p._setShadowOffsetX);
    /** @expose */
    _p.shadowOffsetY;
    defineGetterSetter(_p, "shadowOffsetY", _p._getShadowOffsetY, _p._setShadowOffsetY);
    /** @expose */
    _p.shadowOpacity;
    defineGetterSetter(_p, "shadowOpacity", _p._getShadowOpacity, _p._setShadowOpacity);
    /** @expose */
    _p.shadowBlur;
    defineGetterSetter(_p, "shadowBlur", _p._getShadowBlur, _p._setShadowBlur);

};