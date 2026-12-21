export let Scene: any
import { Node } from '../base-nodes/uNode.js'
import { director } from '../../components/uBoot.js'
/**
 * <p>Scene is a subclass of Node that is used only as an abstract concept.</p>
 *  <p>Scene an Node are almost identical with the difference that Scene has it's
 * anchor point (by default) at the center of the screen.</p>
 *
 * <p>For the moment Scene has no other logic than that, but in future releases it might have
 * additional logic.</p>
 *
 * <p>It is a good practice to use and Scene as the parent of all your nodes.</p>
 * @class * @extends Node
 * @example
 * var scene = new Scene();
 */
Scene = Node.extend(/** @lends Scene# */{
    /**
     * Constructor of Scene
     */
    _className:"Scene",
    ctor:function () {
        Node.prototype.ctor.call(this);
        this._ignoreAnchorPointForPosition = true;
        this.setAnchorPoint(0.5, 0.5);
        // `director` itself is undefined until game.init() assigns it. Scenes
        // created before game.run() (common in single-chunk IIFE builds where
        // module evaluation order differs) must still get a valid contentSize.
        // getWinSize() also guards its null _winSizeInPoints early state.
        this.setContentSize(director ? director.getWinSize() : { width: 0, height: 0 });
    }
});

/**
 * creates a scene
 * @deprecated since v3.0,please use new Scene() instead.
 * @returns {Scene}
 */
Scene.create = function () {
    return new Scene();
};
