import { uUI } from '../system/CocosGUI.js'
/**
 * The horizontal box of Cocos UI. Its layout type is uUI.Layout.LINEAR_HORIZONTAL.
 * @class * @extends uUI.Layout
 */
uUI.HBox = uUI.Layout.extend(/** @lends uUI.HBox# */{
    /**
     * The constructor of uUI.HBox
     * @function
     * @param {Size} [size]
     */
    ctor: function(size: any){
        uUI.Layout.prototype.ctor.call(this);
        this.setLayoutType(uUI.Layout.LINEAR_HORIZONTAL);

        if(size) {
            this.setContentSize(size);
        }
    }
});

/**
 * Creates a HBox object
 * @deprecated since v3.0, please use new uUI.HBox(size) instead.
 * @param size - * @returns {uUI.HBox}
 */
uUI.HBox.create = function(size: any){
    return new uUI.HBox(size);
};