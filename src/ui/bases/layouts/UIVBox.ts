import { uUI } from '../system/CocosGUI.js'
/**
 * The vertical box of Cocos UI. Its layout type is uUI.Layout.LINEAR_VERTICAL.
 * @class * @extends uUI.Layout
 */
uUI.VBox = uUI.Layout.extend(/** @lends uUI.VBox# */{
    /**
     * The constructor of uUI.VBox
     * @function
     * @param size - */
    ctor: function(size: any){
        uUI.Layout.prototype.ctor.call(this);
        this.setLayoutType(uUI.Layout.LINEAR_VERTICAL);

        if (size) {
            this.setContentSize(size);
        }
    },

    /**
     * Initializes a VBox with size.
     * @param size - * @returns {boolean}
     */
    initWithSize: function(size: any){
        if(this.init()){
            
            return true;
        }
        return false;
    }
});

/**
 * Creates a VBox
 * @param size - * @returns {uUI.VBox}
 */
uUI.VBox.create = function(size: any){
    return new uUI.VBox(size);
};