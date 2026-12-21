import { ParticleSystem } from '../../../../particle/uParticleSystem.js'
import { Node } from '../../../../core/base-nodes/uNode.js'
import { log } from '../../../uDebugger.js'
import { renderer } from '../../../uBoot.js'
import { p } from '../../../../core/cocoa/uGeometry.js'
import { size } from '../../../../core/cocoa/uGeometry.js'
import { rect } from '../../../../core/cocoa/uGeometry.js'
import { uStudio } from '../../CocoStudio.js'
/**
 * The display manager for CocoStudio Armature bone.
 * @Class uStudio.DisplayManager
 * @extend Class
 *
 * @param bone - The bone for the display manager
 */
uStudio.DisplayManager = uStudio.Class.extend(/** @lends uStudio.DisplayManager */{
    _decoDisplayList: null,
    _currentDecoDisplay: null,
    _displayRenderNode: null,
    _displayIndex: null,
    _forceChangeDisplay: false,
    _bone: null,
    _visible: true,
    _displayType: null,

    ctor: function (bone: any) {
        this._decoDisplayList = [];
        this._currentDecoDisplay = null;
        this._displayRenderNode = null;
        this._displayIndex = null;
        this._forceChangeDisplay = false;
        this._bone = null;
        this._visible = true;
        this._displayType = uStudio.DISPLAY_TYPE_MAX;

        bone && uStudio.DisplayManager.prototype.init.call(this, bone);
    },

    /**
     * Initializes a uStudio.DisplayManager.
     * @param bone
     * @returns {boolean}
     */
    init: function (bone: any) {
        this._bone = bone;
        this.initDisplayList(bone.getBoneData());
        return true;
    },

    /**
     * <p>
     *     Add display and use  _DisplayData init the display.                              <br/>
     *     If index already have a display, then replace it.                                <br/>
     *     If index is current display index, then also change display to _index            <br/>
     * </p>
     * @param display - it include the display information, like DisplayType. If you want to create a sprite display, then create a SpriteDisplayData param
     * @param index - the index of the display you want to replace or add to. -1 : append display from back
     */
    addDisplay: function (display: any, index: any) {
        var decoDisplay: any, locDisplayList = this._decoDisplayList;
        if ((index >= 0) && (index < locDisplayList.length))
            decoDisplay = locDisplayList[index];
        else {
            decoDisplay = new uStudio.DecorativeDisplay();
            locDisplayList.push(decoDisplay);
        }

        if (display instanceof uStudio.DisplayData) {
            uStudio.displayFactory.addDisplay(this._bone, decoDisplay, display);
            //! if changed display index is current display index, then change current display to the new display
            if (index === this._displayIndex) {
                this._displayIndex = -1;
                this.changeDisplayWithIndex(index, false);
            }
            return;
        }

        var displayData = null;
        if (display instanceof uStudio.Skin) {
            display.setBone(this._bone);
            displayData = new uStudio.SpriteDisplayData();
            uStudio.displayFactory.initSpriteDisplay(this._bone, decoDisplay, display.getDisplayName(), display);

            var spriteDisplayData = decoDisplay.getDisplayData();
            if (spriteDisplayData instanceof uStudio.SpriteDisplayData) {
                display.setSkinData(spriteDisplayData.skinData);
                displayData.skinData = spriteDisplayData.skinData;
            } else {
                var find = false;
                for (var i = locDisplayList.length - 2; i >= 0; i--) {
                    var dd = locDisplayList[i];
                    var sdd = dd.getDisplayData();
                    if (sdd instanceof uStudio.SpriteDisplayData) {
                        find = true;
                        display.setSkinData(sdd.skinData);
                        displayData.skinData = sdd.skinData;
                        break;
                    }
                }
                if (!find)
                    display.setSkinData(new uStudio.BaseData());
            }
        } else if (display instanceof ParticleSystem) {
            displayData = new uStudio.ParticleDisplayData();
            display.removeFromParent();
            display._performRecursive(Node._stateCallbackType.cleanup);
            var armature = this._bone.getArmature();
            if (armature)
                display.setParent(armature);
        } else if (display instanceof uStudio.Armature) {
            displayData = new uStudio.ArmatureDisplayData();
            displayData.displayName = display.getName();
            display.setParentBone(this._bone);
        } else
            displayData = new uStudio.DisplayData();
        decoDisplay.setDisplay(display);
        decoDisplay.setDisplayData(displayData);

        //! if changed display index is current display index, then change current display to the new display
        if (index === this._displayIndex) {
            this._displayIndex = -1;
            this.changeDisplayWithIndex(index, false);
        }
    },

    _addDisplayOther: function (decoDisplay: any, display: any) {
        var displayData = null;
        if (display instanceof uStudio.Skin) {
            var skin = display;
            skin.setBone(this._bone);
            displayData = new uStudio.SpriteDisplayData();
            displayData.displayName = skin.getDisplayName();
            uStudio.displayFactory.initSpriteDisplay(this._bone, decoDisplay, skin.getDisplayName(), skin);
            var spriteDisplayData = decoDisplay.getDisplayData();
            if (spriteDisplayData instanceof uStudio.SpriteDisplayData)
                skin.setSkinData(spriteDisplayData.skinData);
            else {
                var find = false;
                for (var i = this._decoDisplayList.length - 2; i >= 0; i--) {
                    var dd = this._decoDisplayList[i];
                    var sdd = dd.getDisplayData();
                    if (sdd) {
                        find = true;
                        skin.setSkinData(sdd.skinData);
                        displayData.skinData = sdd.skinData;
                        break;
                    }
                }
                if (!find) {
                    skin.setSkinData(new uStudio.BaseData());
                }
                skin.setSkinData(new uStudio.BaseData());
            }
                
        }
        else if (display instanceof ParticleSystem) {
            displayData = new uStudio.ParticleDisplayData();
            displayData.displayName = display._plistFile;
        }
        else if (display instanceof uStudio.Armature) {
            displayData = new uStudio.ArmatureDisplayData();
            displayData.displayName = display.getName();
            display.setParentBone(this._bone);
        }
        else {
            displayData = new uStudio.DisplayData();
        }
        decoDisplay.setDisplay(display);
        decoDisplay.setDisplayData(displayData);
    },

    /**
     * Removes display node from list.
     * @param index - */
    removeDisplay: function (index: any) {
        this._decoDisplayList.splice(index, 1);
        if (index === this._displayIndex) {
            this.setCurrentDecorativeDisplay(null);
            this._displayIndex = -1;
        }
    },

    /**
     * Returns the display node list.
     * @returns {Array}
     */
    getDecorativeDisplayList: function () {
        return this._decoDisplayList;
    },

    /**
     * <p>
     *     Change display by index. You can just use this method to change display in the display list.            <br/>
     *     The display list is just used for this bone, and it is the displays you may use in every frame.         <br/>
     *     Note : if index is the same with prev index, the method will not effect                                 <br/>
     * </p>
     * @param index - The index of the display you want to change
     * @param force - If true, then force change display to specified display, or current display will set to  display index edit in the flash every key frame.
     */
    changeDisplayWithIndex: function (index: any, force: any) {
        if (index >= this._decoDisplayList.length) {
            log("the index value is out of range");
            return;
        }
        this._forceChangeDisplay = force;

        //if index is equal to current display index,then do nothing
        if (this._displayIndex === index)
            return;

        this._displayIndex = index;

        //! If displayIndex < 0, it means you want to hide you display
        if (index < 0) {
            if (this._displayRenderNode) {
                this._displayRenderNode.removeFromParent(true);
                this.setCurrentDecorativeDisplay(null);
            }
            return;
        }
        this.setCurrentDecorativeDisplay(this._decoDisplayList[index]);
    },

    /**
     * Change display by name. @see changeDisplayWithIndex.
     * @param name - * @param force - */
    changeDisplayWithName: function (name: any, force: any) {
        var locDisplayList = this._decoDisplayList;
        for (var i = 0; i < locDisplayList.length; i++) {
            if (locDisplayList[i].getDisplayData().displayName === name) {
                this.changeDisplayWithIndex(i, force);
                break;
            }
        }
    },

    /**
     * Sets current decorative display.
     * @param decoDisplay - */
    setCurrentDecorativeDisplay: function (decoDisplay: any) {
        var locCurrentDecoDisplay = this._currentDecoDisplay;
        if (uStudio.ENABLE_PHYSICS_CHIPMUNK_DETECT || uStudio.ENABLE_PHYSICS_SAVE_CALCULATED_VERTEX) {
            if (locCurrentDecoDisplay && locCurrentDecoDisplay.getColliderDetector())
                locCurrentDecoDisplay.getColliderDetector().setActive(false);
        }

        this._currentDecoDisplay = decoDisplay;
        locCurrentDecoDisplay = this._currentDecoDisplay;
        if (uStudio.ENABLE_PHYSICS_CHIPMUNK_DETECT || uStudio.ENABLE_PHYSICS_SAVE_CALCULATED_VERTEX) {
            if (locCurrentDecoDisplay && locCurrentDecoDisplay.getColliderDetector())
                locCurrentDecoDisplay.getColliderDetector().setActive(true);
        }

        var displayRenderNode = (!locCurrentDecoDisplay) ? null : locCurrentDecoDisplay.getDisplay();

        var locRenderNode = this._displayRenderNode, locBone = this._bone;
        if (locRenderNode) {
            if (locRenderNode instanceof uStudio.Armature)
                locBone.setChildArmature(null);
            locRenderNode.removeFromParent(true);
        }
        this._displayRenderNode = displayRenderNode;

        if (displayRenderNode) {
            if (displayRenderNode instanceof uStudio.Armature) {
                this._bone.setChildArmature(displayRenderNode);
                displayRenderNode.setParentBone(this._bone);
            } else if (displayRenderNode instanceof ParticleSystem) {
                if (displayRenderNode instanceof uStudio.Armature) {
                    locBone.setChildArmature(displayRenderNode);
                    displayRenderNode.setParentBone(locBone);
                } else if (displayRenderNode instanceof ParticleSystem)
                    displayRenderNode.resetSystem();
            }

            displayRenderNode.setColor(locBone.getDisplayedColor());
            displayRenderNode.setOpacity(locBone.getDisplayedOpacity());

            this._displayRenderNode.setVisible(this._visible);
            this._displayType = this._currentDecoDisplay.getDisplayData().displayType;
        } else
            this._displayType = uStudio.DISPLAY_TYPE_MAX;


        renderer.childrenOrderDirty = true;
    },

    /**
     *  Returns the current display render node.
     * @returns {Node}
     */
    getDisplayRenderNode: function () {
        return this._displayRenderNode;
    },

    /**
     * Returns the type of display render node.
     * @returns {Number}
     */
    getDisplayRenderNodeType: function () {
        return this._displayType;
    },

    /**
     * Returns the index of display render node.
     * @returns {Number}
     */
    getCurrentDisplayIndex: function () {
        return this._displayIndex;
    },

    /**
     * Returns the current decorative display
     * @returns {uStudio.DecorativeDisplay}
     */
    getCurrentDecorativeDisplay: function () {
        return this._currentDecoDisplay;
    },

    /**
     * Gets a decorative display by index.
     * @param index
     * @returns {uStudio.DecorativeDisplay}
     */
    getDecorativeDisplayByIndex: function (index: any) {
        return this._decoDisplayList[index];
    },

    /**
     * <p>
     *  Use BoneData to init the display list.
     *  If display is a sprite, and it have texture info in the TextureData, then use TextureData to init the display node's anchor point
     *  If the display is a Armature, then create a new Armature
     * </p>
     * @param boneData - */
    initDisplayList: function (boneData: any) {
        this._decoDisplayList.length = 0;
        if (!boneData)
            return;
        var displayList = boneData.displayDataList, decoList = this._decoDisplayList, locBone = this._bone;
        for (var i = 0; i < displayList.length; i++) {
            var displayData = displayList[i];
            var decoDisplay = new uStudio.DecorativeDisplay();
            decoDisplay.setDisplayData(displayData);
            uStudio.displayFactory.createDisplay(locBone, decoDisplay);
            decoList.push(decoDisplay);
        }
    },

    /**
     * Check if the position is inside the bone.
     * @param point - * @param {Number} [y]
     * @returns {boolean}
     */
    containPoint: function (point: any, y: any) {
        if (!this._visible || this._displayIndex < 0)
            return false;

        if (y !== undefined)
            point = p(point, y);

        if (this._currentDecoDisplay.getDisplayData().displayType === uStudio.DISPLAY_TYPE_SPRITE) {
            /*
             *  First we first check if the point is in the sprite content rect. If false, then we continue to check
             *  the contour point. If this step is also false, then we can say the bone not contain this point.
             *
             */
            var sprite = this._currentDecoDisplay.getDisplay();
            sprite = sprite.getChildByTag(0);
            return uStudio.SPRITE_CONTAIN_POINT_WITH_RETURN(sprite, point);
        }
        return false;
    },

    /**
     * <p>
     *  Sets whether the display is visible                                               <br/>
     *  The default value is true, a node is default to visible
     * </p>
     * @param visible - */
    setVisible: function (visible: any) {
        if (!this._displayRenderNode)
            return;
        this._visible = visible;
        this._displayRenderNode.setVisible(visible);
    },

    /**
     * Determines if the display is visible
     * @returns {boolean} true if the node is visible, false if the node is hidden.
     */
    isVisible: function () {
        return this._visible;
    },

    getContentSize: function () {
        if (!this._displayRenderNode)
            return size(0, 0);
        return this._displayRenderNode.getContentSize();
    },

    getBoundingBox: function () {
        if (!this._displayRenderNode)
            return rect(0, 0, 0, 0);
        return this._displayRenderNode.getBoundingBox();
    },

    getAnchorPoint: function () {
        if (!this._displayRenderNode)
            return p(0, 0);
        return this._displayRenderNode.getAnchorPoint();
    },

    getAnchorPointInPoints: function () {
        if (!this._displayRenderNode)
            return p(0, 0);
        return this._displayRenderNode.getAnchorPointInPoints();
    },

    getForceChangeDisplay: function () {
        return this._forceChangeDisplay;
    },

    release: function () {
        this._decoDisplayList = null;
        if (this._displayRenderNode) {
            this._displayRenderNode.removeFromParent(true);
            this._displayRenderNode = null;
        }
    }
});

/**
 * Allocates and initializes a display manager with uStudio.Bone.
 * @param bone - * @returns {uStudio.DisplayManager}
 * @deprecated since v3.1, please use new construction instead
 */
uStudio.DisplayManager.create = function (bone: any) {
    return new uStudio.DisplayManager(bone);
};
