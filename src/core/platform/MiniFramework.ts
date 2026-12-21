import { onSysReady } from '../../RuntimeState.js'
export let $: any
export let $new: any
/**
 * the dollar sign, classic like jquery, this selector add extra methods to HTMLElement without touching its prototype</br>
 * it is also chainable like jquery
 * @param value - x - pass in a css selector in string or the whole HTMLElement (Type: HTMLElement|String)
 * @returns (Type: $)
 */
$ = function (this: any, x: any) {
    
    var parent = (this === undefined || this === globalThis) ? document : this;

    var el = (x instanceof HTMLElement) ? x : parent.querySelector(x);

    if (el) {
        /**
         * find and return the child wth css selector (same as jquery.find)
         * @lends $#
         * @param value - x - pass in a css selector in string or the whole HTMLElement (Type: HTMLElement|String)
         * @returns (Type: $)
         */
        el.find = el.find || $;
        /**
         * check if a DOMNode has a specific class
         * @lends $#
         * @param value - cls (Type: String)
         * @returns (Type: Boolean)
         */
        el.hasClass = el.hasClass || function (this: any, cls: any) {
            return this.className.match(new RegExp('(\\s|^)' + cls + '(\\s|$)'));
        };
        /**
         * add a class to a DOMNode, returns self to allow chaining
         * @lends $#
         * @param value - cls (Type: String)
         * @returns (Type: $)
         */
        el.addClass = el.addClass || function (this: any, cls: any) {
            if (!this.hasClass(cls)) {
                if (this.className) {
                    this.className += " ";
                }
                this.className += cls;
            }
            return this;
        };
        /**
         * remove a specific class from a DOMNode, returns self to allow chaining
         * @lends $#
         * @param value - cls (Type: String)
         * @returns (Type: $)
         */
        el.removeClass = el.removeClass || function (this: any, cls: any) {
            if (this.hasClass(cls)) {
                this.className = this.className.replace(cls, '');
            }
            return this;
        };
        /**
         * detach it self from parent
         * @lends $#
         */
        el.remove = el.remove || function (this: any, ) {
            if (this.parentNode)
                this.parentNode.removeChild(this);
            return this;
        };

        /**
         * add to another element as a child
         * @lends $#
         * @param value - x (Type: HTMLElement|$)
         * @returns (Type: $)
         */
        el.appendTo = el.appendTo || function (this: any, x: any) {
            x.appendChild(this);
            return this;
        };

        /**
         * add to another element as a child and place on the top of the children list
         * @lends $#
         * @param value - x (Type: HTMLElement|$)
         * @returns (Type: $)
         */
        el.prependTo = el.prependTo || function (this: any, x: any) {
            ( x.childNodes[0]) ? x.insertBefore(this, x.childNodes[0]) : x.appendChild(this);
            return this;
        };

        /**
         * helper function for updating the css transform
         * @lends $#
         * @returns (Type: $)
         */
        el.transforms = el.transforms || function (this: any, ) {
            this.style[$.trans] = $.translate(this.position) + $.rotate(this.rotation) + $.scale(this.scale) + $.skew(this.skew);
            return this;
        };

        el.position = el.position || {x: 0, y: 0};
        el.rotation = el.rotation || 0;
        el.scale = el.scale || {x: 1, y: 1};
        el.skew = el.skew || {x: 0, y: 0};

        /**
         * move the element
         * @param value - x - in pixel (Type: Number)
         * @param value - y - in pixel (Type: Number)
         * @returns (Type: $)
         */
        el.translates = function (x: any, y: any) {
            this.position.x = x;
            this.position.y = y;
            this.transforms();
            return this
        };

        /**
         * rotate the element
         * @param value - x - in degrees (Type: Number)
         * @returns (Type: $)
         */
        el.rotate = function (x: any) {
            this.rotation = x;
            this.transforms();
            return this
        };

        /**
         * resize the element
         * @param value - x (Type: Number)
         * @param value - y (Type: Number)
         * @returns (Type: $)
         */
        el.resize = function (x: any, y: any) {
            this.scale.x = x;
            this.scale.y = y;
            this.transforms();
            return this
        };

        /**
         * skews the element
         * @param value - x - in degrees (Type: Number)
         * @param value - y (Type: Number)
         * @returns (Type: $)
         */
        el.setSkew = function (x: any, y: any) {
            this.skew.x = x;
            this.skew.y = y;
            this.transforms();
            return this
        };
    }
    return el;
};
//getting the prefix and css3 3d support
onSysReady(function (sys: any) {
switch (sys.browserType) {
    case sys.BROWSER_TYPE_FIREFOX:
        $.pfx = "Moz";
        $.hd = true;
        break;
    case sys.BROWSER_TYPE_CHROME:
    case sys.BROWSER_TYPE_SAFARI:
        $.pfx = "webkit";
        $.hd = true;
        break;
    case sys.BROWSER_TYPE_OPERA:
        $.pfx = "O";
        $.hd = false;
        break;
    case sys.BROWSER_TYPE_IE:
        $.pfx = "ms";
        $.hd = false;
        break;
    default:
        $.pfx = "webkit";
        $.hd = true;
}
//cache for prefixed transform
$.trans = $.pfx + "Transform";
//helper function for constructing transform strings
$.translate = ($.hd) ? function (a: any) {
    return "translate3d(" + a.x + "px, " + a.y + "px, 0) "
} : function (a: any) {
    return "translate(" + a.x + "px, " + a.y + "px) "
};
$.rotate = ($.hd) ? function (a: any) {
    return "rotateZ(" + a + "deg) ";
} : function (a: any) {
    return "rotate(" + a + "deg) ";
};
})
$.scale = function (a: any) {
    return "scale(" + a.x + ", " + a.y + ") "
};
$.skew = function (a: any) {
    return "skewX(" + -a.x + "deg) skewY(" + a.y + "deg)";
};


/**
 * Creates a new element, and adds $ methods
 * @param value - x - name of the element tag to create (Type: String)
 * @returns (Type: $)
 */
$new = function (x: any) {
    return $(document.createElement(x))
};
$.findpos = function (obj: any) {
    var curleft = 0;
    var curtop = 0;
    do {
        curleft += obj.offsetLeft;
        curtop += obj.offsetTop;
    } while (obj = obj.offsetParent);
    return {x: curleft, y: curtop};
};

