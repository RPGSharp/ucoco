import { isObject } from '../../../components/uBoot.js'
import { uUI } from '../system/CocosGUI.js'
/**
 * Base class for uUI.Margin
 * @class * @extends uUI.Class
 *
 * @property left - - Left of margin
 * @property top - - Top of margin
 * @property right - - right of margin
 * @property bottom - - bottom of margin
 */
uUI.Margin = uUI.Class.extend(/** @lends uUI.Margin# */{
    left: 0,
    top: 0,
    right: 0,
    bottom: 0,
    /**
     * Constructor of uUI.Margin.
     * @param margin - a margin or left
     * @param {Number} [top]
     * @param {Number} [right]
     * @param {Number} [bottom]
     */
    ctor: function (margin: any, top: any, right: any, bottom: any) {
        if (margin !== undefined && top === undefined) {
            this.left = margin.left;
            this.top = margin.top;
            this.right = margin.right;
            this.bottom = margin.bottom;
        }
        if (bottom !== undefined) {
            this.left = margin;
            this.top = top;
            this.right = right;
            this.bottom = bottom;
        }
    },
    /**
     * Sets boundary of margin
     * @param l - left
     * @param t - top
     * @param r - right
     * @param b - bottom
     */
    setMargin: function (l: any, t: any, r: any, b: any) {
        this.left = l;
        this.top = t;
        this.right = r;
        this.bottom = b;
    },
    /**
     * Checks target whether equals itself.
     * @param target - * @returns {boolean}
     */
    equals: function (target: any) {
        return (this.left === target.left && this.top === target.top && this.right === target.right && this.bottom === target.bottom);
    }
});

/**
 * Gets a zero margin object
 * @function
 * @returns {uUI.Margin}
 */
uUI.MarginZero = function(){
    return new uUI.Margin(0,0,0,0);
};

/**
 * Layout parameter contains a margin and layout parameter type. It uses for uUI.LayoutManager.
 * @class * @extends uUI.Class
 */
uUI.LayoutParameter = uUI.Class.extend(/** @lends uUI.LayoutParameter# */{
    _margin: null,
    _layoutParameterType: null,

    /**
     * The constructor of uUI.LayoutParameter.
     * @function
     */
    ctor: function () {
        this._margin = new uUI.Margin();
        this._layoutParameterType = uUI.LayoutParameter.NONE;
    },

    /**
     * Sets Margin to LayoutParameter.
     * @param margin - */
    setMargin: function (margin: any) {
        if(isObject(margin)){
            this._margin.left = margin.left;
            this._margin.top = margin.top;
            this._margin.right = margin.right;
            this._margin.bottom = margin.bottom;
        }else{
            this._margin.left = arguments[0];
            this._margin.top = arguments[1];
            this._margin.right = arguments[2];
            this._margin.bottom = arguments[3];
        }
    },

    /**
     * Gets Margin of LayoutParameter.
     * @returns {uUI.Margin}
     */
    getMargin: function () {
        return this._margin;
    },

    /**
     * Gets LayoutParameterType of LayoutParameter.
     * @returns {Number}
     */
    getLayoutType: function () {
        return this._layoutParameterType;
    },

    /**
     * Clones a uUI.LayoutParameter object from itself.
     * @returns {uUI.LayoutParameter}
     */
    clone:function(){
        var parameter = this._createCloneInstance();
        parameter._copyProperties(this);
        return parameter;
    },

    /**
     * create clone instance.
     * @returns {uUI.LayoutParameter}
     */
    _createCloneInstance:function(){
        return new uUI.LayoutParameter();
    },

    /**
     * copy properties from model.
     * @param model - */
    _copyProperties:function(model: any){
        this._margin.bottom = model._margin.bottom;
        this._margin.left = model._margin.left;
        this._margin.right = model._margin.right;
        this._margin.top = model._margin.top;
    }
});

/**
 * allocates and initializes a LayoutParameter.
 * @constructs
 * @returns {uUI.LayoutParameter}
 */
uUI.LayoutParameter.create = function () {
    return new uUI.LayoutParameter();
};

// Constants
//layout parameter type
/**
 * The none of uUI.LayoutParameter's type.
 * @constant
 * @type {number}
 */
uUI.LayoutParameter.NONE = 0;
/**
 * The linear of uUI.LayoutParameter's type.
 * @constant
 * @type {number}
 */
uUI.LayoutParameter.LINEAR = 1;
/**
 * The relative of uUI.LayoutParameter's type.
 * @constant
 * @type {number}
 */
uUI.LayoutParameter.RELATIVE = 2;

/**
 * The linear of Layout parameter. its parameter type is uUI.LayoutParameter.LINEAR.
 * @class * @extends uUI.LayoutParameter
 */
uUI.LinearLayoutParameter = uUI.LayoutParameter.extend(/** @lends uUI.LinearLayoutParameter# */{
    _linearGravity: null,
    /**
     * The constructor of uUI.LinearLayoutParameter.
     * @function
     */
    ctor: function () {
        uUI.LayoutParameter.prototype.ctor.call(this);
        this._linearGravity = uUI.LinearLayoutParameter.NONE;
        this._layoutParameterType = uUI.LayoutParameter.LINEAR;
    },

    /**
     * Sets LinearGravity to LayoutParameter.
     * @param gravity - */
    setGravity: function (gravity: any) {
        this._linearGravity = gravity;
    },

    /**
     * Gets LinearGravity of LayoutParameter.
     * @returns {Number}
     */
    getGravity: function () {
        return this._linearGravity;
    },

    _createCloneInstance: function () {
        return new uUI.LinearLayoutParameter();
    },

    _copyProperties: function (model: any) {
        uUI.LayoutParameter.prototype._copyProperties.call(this, model);
        if (model instanceof uUI.LinearLayoutParameter)
            this.setGravity(model._linearGravity);
    }
});

/**
 * allocates and initializes a LinearLayoutParameter.
 * @constructs
 * @returns {uUI.LinearLayoutParameter}
 * @deprecated since v3.0, please use new construction instead
 */
uUI.LinearLayoutParameter.create = function () {
    return new uUI.LinearLayoutParameter();
};

// Constants
//Linear layout parameter LinearGravity
/**
 * The none of uUI.LinearLayoutParameter's linear gravity.
 * @constant
 * @type {number}
 */
uUI.LinearLayoutParameter.NONE = 0;

/**
 * The left of uUI.LinearLayoutParameter's linear gravity.
 * @constant
 * @type {number}
 */
uUI.LinearLayoutParameter.LEFT = 1;
/**
 * The top of uUI.LinearLayoutParameter's linear gravity.
 * @constant
 * @type {number}
 */
uUI.LinearLayoutParameter.TOP = 2;
/**
 * The right of uUI.LinearLayoutParameter's linear gravity.
 * @constant
 * @type {number}
 */
uUI.LinearLayoutParameter.RIGHT = 3;
/**
 * The bottom of uUI.LinearLayoutParameter's linear gravity.
 * @constant
 * @type {number}
 */
uUI.LinearLayoutParameter.BOTTOM = 4;
/**
 * The center vertical of uUI.LinearLayoutParameter's linear gravity.
 * @constant
 * @type {number}
 */
uUI.LinearLayoutParameter.CENTER_VERTICAL = 5;
/**
 * The center horizontal of uUI.LinearLayoutParameter's linear gravity.
 * @constant
 * @type {number}
 */
uUI.LinearLayoutParameter.CENTER_HORIZONTAL = 6;

/**
 * The relative of layout parameter. Its layout parameter type is uUI.LayoutParameter.RELATIVE.
 * @class * @extends uUI.LayoutParameter
 */
uUI.RelativeLayoutParameter = uUI.LayoutParameter.extend(/** @lends uUI.RelativeLayoutParameter# */{
    _relativeAlign: null,
    _relativeWidgetName: "",
    _relativeLayoutName: "",
    _put:false,
    /**
     * The constructor of uUI.RelativeLayoutParameter
     * @function
     */
    ctor: function () {
        uUI.LayoutParameter.prototype.ctor.call(this);
        this._relativeAlign = uUI.RelativeLayoutParameter.NONE;
        this._relativeWidgetName = "";
        this._relativeLayoutName = "";
        this._put = false;
        this._layoutParameterType = uUI.LayoutParameter.RELATIVE;
    },

    /**
     * Sets RelativeAlign parameter for LayoutParameter.
     * @param align - */
    setAlign: function (align: any) {
        this._relativeAlign = align;
    },

    /**
     * Gets RelativeAlign parameter for LayoutParameter.
     * @returns {Number}
     */
    getAlign: function () {
        return this._relativeAlign;
    },

    /**
     * Sets a key for LayoutParameter. Witch widget named this is relative to.
     * @param name - */
    setRelativeToWidgetName: function (name: any) {
        this._relativeWidgetName = name;
    },

    /**
     * Gets the key of LayoutParameter. Witch widget named this is relative to.
     * @returns {string}
     */
    getRelativeToWidgetName: function () {
        return this._relativeWidgetName;
    },

    /**
     * Sets a name in Relative Layout for LayoutParameter.
     * @param name - */
    setRelativeName: function (name: any) {
        this._relativeLayoutName = name;
    },

    /**
     * Gets a name in Relative Layout of LayoutParameter.
     * @returns {string}
     */
    getRelativeName: function () {
        return this._relativeLayoutName;
    },

    _createCloneInstance:function(){
        return new uUI.RelativeLayoutParameter();
    },

    _copyProperties:function(model: any){
        uUI.LayoutParameter.prototype._copyProperties.call(this, model);
        if (model instanceof uUI.RelativeLayoutParameter) {
            this.setAlign(model._relativeAlign);
            this.setRelativeToWidgetName(model._relativeWidgetName);
            this.setRelativeName(model._relativeLayoutName);
        }
    }
});

/**
 * Allocates and initializes a RelativeLayoutParameter.
 * @function
 * @deprecated since v3.0, please use new uUI.RelativeLayoutParameter() instead.
 * @returns {uUI.RelativeLayoutParameter}
 */
uUI.RelativeLayoutParameter.create = function () {
    return new uUI.RelativeLayoutParameter();
};

// Constants
//Relative layout parameter RelativeAlign
/**
 * The none of uUI.RelativeLayoutParameter's relative align.
 * @constant
 * @type {number}
 */
uUI.RelativeLayoutParameter.NONE = 0;
/**
 * The parent's top left of uUI.RelativeLayoutParameter's relative align.
 * @constant
 * @type {number}
 */
uUI.RelativeLayoutParameter.PARENT_TOP_LEFT = 1;
/**
 * The parent's top center horizontal of uUI.RelativeLayoutParameter's relative align.
 * @constant
 * @type {number}
 */
uUI.RelativeLayoutParameter.PARENT_TOP_CENTER_HORIZONTAL = 2;
/**
 * The parent's top right of uUI.RelativeLayoutParameter's relative align.
 * @constant
 * @type {number}
 */
uUI.RelativeLayoutParameter.PARENT_TOP_RIGHT = 3;
/**
 * The parent's left center vertical of uUI.RelativeLayoutParameter's relative align.
 * @constant
 * @type {number}
 */
uUI.RelativeLayoutParameter.PARENT_LEFT_CENTER_VERTICAL = 4;

/**
 * The center in parent of uUI.RelativeLayoutParameter's relative align.
 * @constant
 * @type {number}
 */
uUI.RelativeLayoutParameter.CENTER_IN_PARENT = 5;

/**
 * The parent's right center vertical of uUI.RelativeLayoutParameter's relative align.
 * @constant
 * @type {number}
 */
uUI.RelativeLayoutParameter.PARENT_RIGHT_CENTER_VERTICAL = 6;
/**
 * The parent's left bottom of uUI.RelativeLayoutParameter's relative align.
 * @constant
 * @type {number}
 */
uUI.RelativeLayoutParameter.PARENT_LEFT_BOTTOM = 7;
/**
 * The parent's bottom center horizontal of uUI.RelativeLayoutParameter's relative align.
 * @constant
 * @type {number}
 */
uUI.RelativeLayoutParameter.PARENT_BOTTOM_CENTER_HORIZONTAL = 8;
/**
 * The parent's right bottom of uUI.RelativeLayoutParameter's relative align.
 * @constant
 * @type {number}
 */
uUI.RelativeLayoutParameter.PARENT_RIGHT_BOTTOM = 9;

/**
 * The location above left align of uUI.RelativeLayoutParameter's relative align.
 * @constant
 * @type {number}
 */
uUI.RelativeLayoutParameter.LOCATION_ABOVE_LEFTALIGN = 10;
/**
 * The location above center of uUI.RelativeLayoutParameter's relative align.
 * @constant
 * @type {number}
 */
uUI.RelativeLayoutParameter.LOCATION_ABOVE_CENTER = 11;
/**
 * The location above right align of uUI.RelativeLayoutParameter's relative align.
 * @constant
 * @type {number}
 */
uUI.RelativeLayoutParameter.LOCATION_ABOVE_RIGHTALIGN = 12;
/**
 * The location left of top align of uUI.RelativeLayoutParameter's relative align.
 * @constant
 * @type {number}
 */
uUI.RelativeLayoutParameter.LOCATION_LEFT_OF_TOPALIGN = 13;
/**
 * The location left of center of uUI.RelativeLayoutParameter's relative align.
 * @constant
 * @type {number}
 */
uUI.RelativeLayoutParameter.LOCATION_LEFT_OF_CENTER = 14;
/**
 * The location left of bottom align of uUI.RelativeLayoutParameter's relative align.
 * @constant
 * @type {number}
 */
uUI.RelativeLayoutParameter.LOCATION_LEFT_OF_BOTTOMALIGN = 15;
/**
 * The location right of top align of uUI.RelativeLayoutParameter's relative align.
 * @constant
 * @type {number}
 */
uUI.RelativeLayoutParameter.LOCATION_RIGHT_OF_TOPALIGN = 16;
/**
 * The location right of center of uUI.RelativeLayoutParameter's relative align.
 * @constant
 * @type {number}
 */
uUI.RelativeLayoutParameter.LOCATION_RIGHT_OF_CENTER = 17;
/**
 * The location right of bottom align of uUI.RelativeLayoutParameter's relative align.
 * @constant
 * @type {number}
 */
uUI.RelativeLayoutParameter.LOCATION_RIGHT_OF_BOTTOMALIGN = 18;
/**
 * The location below left align of uUI.RelativeLayoutParameter's relative align.
 * @constant
 * @type {number}
 */
uUI.RelativeLayoutParameter.LOCATION_BELOW_LEFTALIGN = 19;
/**
 * The location below center of uUI.RelativeLayoutParameter's relative align.
 * @constant
 * @type {number}
 */
uUI.RelativeLayoutParameter.LOCATION_BELOW_CENTER = 20;
/**
 * The location below right align of uUI.RelativeLayoutParameter's relative align.
 * @constant
 * @type {number}
 */
uUI.RelativeLayoutParameter.LOCATION_BELOW_RIGHTALIGN = 21;

/**
 * @ignore
 */
uUI.LINEAR_GRAVITY_NONE = 0;
uUI.LINEAR_GRAVITY_LEFT = 1;
uUI.LINEAR_GRAVITY_TOP = 2;
uUI.LINEAR_GRAVITY_RIGHT = 3;
uUI.LINEAR_GRAVITY_BOTTOM = 4;
uUI.LINEAR_GRAVITY_CENTER_VERTICAL = 5;
uUI.LINEAR_GRAVITY_CENTER_HORIZONTAL = 6;

//RelativeAlign
uUI.RELATIVE_ALIGN_NONE = 0;
uUI.RELATIVE_ALIGN_PARENT_TOP_LEFT = 1;
uUI.RELATIVE_ALIGN_PARENT_TOP_CENTER_HORIZONTAL = 2;
uUI.RELATIVE_ALIGN_PARENT_TOP_RIGHT = 3;
uUI.RELATIVE_ALIGN_PARENT_LEFT_CENTER_VERTICAL = 4;
uUI.RELATIVE_ALIGN_PARENT_CENTER = 5;
uUI.RELATIVE_ALIGN_PARENT_RIGHT_CENTER_VERTICAL = 6;
uUI.RELATIVE_ALIGN_PARENT_LEFT_BOTTOM = 7;
uUI.RELATIVE_ALIGN_PARENT_BOTTOM_CENTER_HORIZONTAL = 8;
uUI.RELATIVE_ALIGN_PARENT_RIGHT_BOTTOM = 9;

uUI.RELATIVE_ALIGN_LOCATION_ABOVE_LEFT = 10;
uUI.RELATIVE_ALIGN_LOCATION_ABOVE_CENTER = 11;
uUI.RELATIVE_ALIGN_LOCATION_ABOVE_RIGHT = 12;

uUI.RELATIVE_ALIGN_LOCATION_LEFT_TOP = 13;
uUI.RELATIVE_ALIGN_LOCATION_LEFT_CENTER = 14;
uUI.RELATIVE_ALIGN_LOCATION_LEFT_BOTTOM = 15;

uUI.RELATIVE_ALIGN_LOCATION_RIGHT_TOP = 16;
uUI.RELATIVE_ALIGN_LOCATION_RIGHT_CENTER = 17;
uUI.RELATIVE_ALIGN_LOCATION_RIGHT_BOTTOM = 18;

uUI.RELATIVE_ALIGN_LOCATION_BELOW_TOP = 19;
uUI.RELATIVE_ALIGN_LOCATION_BELOW_CENTER = 20;
uUI.RELATIVE_ALIGN_LOCATION_BELOW_BOTTOM = 21;