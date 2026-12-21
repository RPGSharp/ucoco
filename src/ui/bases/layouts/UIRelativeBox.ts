import { uUI } from '../system/CocosGUI.js'
/**
 * The Relative box for Cocos UI layout.  Its layout type is uUI.Layout.RELATIVE.
 * @class * @extends uUI.Layout
 */
uUI.RelativeBox = uUI.Layout.extend(/** @lends uUI.RelativeBox# */{
    /**
     * The constructor of uUI.RelativeBox
     * @function
     * @param {Size} [size]
     */
    ctor: function(size: any){
        uUI.Layout.prototype.ctor.call(this);
        this.setLayoutType(uUI.Layout.RELATIVE);

        if(size) {
            this.setContentSize(size);
        }
    }
});

/**
 * Creates a relative box
 * @deprecated  since v3.0, please use new uUI.RelativeBox(size) instead.
 * @param size - * @returns {uUI.RelativeBox}
 */
uUI.RelativeBox.create = function(size: any){
    return new uUI.RelativeBox(size);
};