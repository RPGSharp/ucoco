// Legacy globals kept for type checking only; runtime behavior is unchanged.
declare const _indexNodesScale: any
import { ProtectedNode } from '../../base-classes/uProtectedNode.js'
import { color } from '../../../../core/platform/uTypes.js'
import { p } from '../../../../core/cocoa/uGeometry.js'
import { Sprite } from '../../../../core/sprites/uSprite.js'
import { defineGetterSetter } from '../../../../core/platform/uClass.js'
import { uUI } from '../../system/CocosGUI.js'
/**
 * The PageViewIndicator control of Cocos UI <br/>
 * Indicator being attached to page view.
 * @class * @extends uUI.ProtectedNode
 * @property spaceBetweenIndexNodes - - Space between index nodes in PageViewIndicator
 */
uUI.PageViewIndicator = uUI.ProtectedNode.extend(/** @lends uUI.PageViewIndicator# */{
    _direction: null,
    _indexNodes: null,
    _currentIndexNode: null,
    _spaceBetweenIndexNodes: 0,
    _indexNodesScale: 1.0,
    _indexNodesColor: null,
    _useDefaultTexture: true,
    _indexNodesTextureFile: "",
    _indexNodesTexType: uUI.Widget.LOCAL_TEXTURE,

    _className: "PageViewIndicator",

    /**
     * Allocates and initializes a PageViewIndicator.
     * Constructor of uUI.PageViewIndicator. override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     */
    ctor: function () {
        ProtectedNode.prototype.ctor.call(this);

        this._direction = uUI.ScrollView.DIR_HORIZONTAL;
        this._indexNodes = [];
        this._spaceBetweenIndexNodes = uUI.PageViewIndicator.SPACE_BETWEEN_INDEX_NODES_DEFAULT;
        this._indexNodesColor = color.WHITE;

        this._currentIndexNode = uUI.helper._createSpriteFromBase64(uUI.PageViewIndicator.CIRCLE_IMAGE, uUI.PageViewIndicator.CIRCLE_IMAGE_KEY);
        this._currentIndexNode.setVisible(false);
        this.addProtectedChild(this._currentIndexNode, 1);

        // this.setCascadeColorEnabled(true);
        // this.setCascadeOpacityEnabled(true);
    },

    /**
     * Sets direction of indicator
     * @param direction - */
    setDirection: function (direction: any) {
        this._direction = direction;
        this._rearrange();
    },

    /**
     * resets indicator with new page count.
     * @param numberOfTotalPages - */
    reset: function (numberOfTotalPages: any) {
        while (this._indexNodes.length < numberOfTotalPages) {
            this._increaseNumberOfPages();
        }
        while (this._indexNodes.length > numberOfTotalPages) {
            this._decreaseNumberOfPages();
        }
        this._rearrange();
        this._currentIndexNode.setVisible(this._indexNodes.length > 0);
    },

    /**
     * Indicates node by index
     * @param index - */
    indicate: function (index: any) {
        if (index < 0 || index >= this._indexNodes.length) {
            return;
        }
        this._currentIndexNode.setPosition(this._indexNodes[index].getPosition());
    },

    _rearrange: function () {
        if (this._indexNodes.length === 0) {
            return;
        }

        var horizontal = (this._direction === uUI.ScrollView.DIR_HORIZONTAL);

        // Calculate total size
        var indexNodeSize = this._indexNodes[0].getContentSize();
        var sizeValue = (horizontal ? indexNodeSize.width : indexNodeSize.height);

        var numberOfItems = this._indexNodes.length;
        var totalSizeValue = sizeValue * numberOfItems + this._spaceBetweenIndexNodes * (numberOfItems - 1);

        var posValue = -(totalSizeValue / 2) + (sizeValue / 2);
        for (var i = 0; i < this._indexNodes.length; ++i) {
            var position: any;
            if (horizontal) {
                position = p(posValue, indexNodeSize.height / 2.0);
            }
            else {
                position = p(indexNodeSize.width / 2.0, -posValue);
            }
            this._indexNodes[i].setPosition(position);
            posValue += sizeValue + this._spaceBetweenIndexNodes;
        }
    },

    /**
     * Sets space between index nodes.
     * @param spaceBetweenIndexNodes - */
    setSpaceBetweenIndexNodes: function (spaceBetweenIndexNodes: any) {
        if (this._spaceBetweenIndexNodes === spaceBetweenIndexNodes) {
            return;
        }
        this._spaceBetweenIndexNodes = spaceBetweenIndexNodes;
        this._rearrange();
    },

    /**
     * Gets space between index nodes.
     * @returns {number}
     */
    getSpaceBetweenIndexNodes: function () {
        return this._spaceBetweenIndexNodes;
    },

    /**
     * Sets color of selected index node
     * @param color - */
    setSelectedIndexColor: function (color: any) {
        this._currentIndexNode.setColor(color);
    },

    /**
     * Gets color of selected index node
     * @returns {Color}
     */
    getSelectedIndexColor: function () {
        return this._currentIndexNode.getColor();
    },

    /**
     * Sets color of index nodes
     * @param indexNodesColor - */
    setIndexNodesColor: function (indexNodesColor: any) {
        this._indexNodesColor = indexNodesColor;

        for (var i = 0; i < this._indexNodes.length; ++i) {
            this._indexNodes[i].setColor(indexNodesColor);
        }
    },

    /**
     * Gets color of index nodes
     * @returns {Color}
     */
    getIndexNodesColor: function () {
        var locRealColor = this._indexNodesColor;
        return color(locRealColor.r, locRealColor.g, locRealColor.b, locRealColor.a);
    },

    /**
     * Sets scale of index nodes
     * @param indexNodesScale - */
    setIndexNodesScale: function (indexNodesScale: any) {
        if (this._indexNodesScale === indexNodesScale) {
            return;
        }
        this._indexNodesScale = indexNodesScale;

        this._currentIndexNode.setScale(indexNodesScale);

        for (var i = 0; i < this._indexNodes.length; ++i) {
            this._indexNodes[i].setScale(this, _indexNodesScale);
        }

        this._rearrange();
    },

    /**
     * Gets scale of index nodes
     * @returns {Number}
     */
    getIndexNodesScale: function () {
        return this._indexNodesScale;
    },

    /**
     * Sets texture of index nodes
     * @param texName - * @param {uUI.Widget.LOCAL_TEXTURE | uUI.Widget.PLIST_TEXTURE} [texType = uUI.Widget.LOCAL_TEXTURE]
     */
    setIndexNodesTexture: function (texName: any, texType: any) {
        if (texType === undefined)
            texType = uUI.Widget.LOCAL_TEXTURE;
        
        this._useDefaultTexture = false;
        this._indexNodesTextureFile = texName;
        this._indexNodesTexType = texType;

        switch (texType) {
            case uUI.Widget.LOCAL_TEXTURE:
                this._currentIndexNode.setTexture(texName);
                for (var i = 0; i < this._indexNodes.length; ++i) {
                    this._indexNodes[i].setTexture(texName);
                }
                break;
            case uUI.Widget.PLIST_TEXTURE:
                this._currentIndexNode.setSpriteFrame(texName);
                for (var i = 0; i < this._indexNodes.length; ++i) {
                    this._indexNodes[i].setSpriteFrame(texName);
                }
                break;
            default:
                break;
        }

        this._rearrange();
    },

    _increaseNumberOfPages: function () {
        var indexNode: any;

        if (this._useDefaultTexture) {
            indexNode = uUI.helper._createSpriteFromBase64(uUI.PageViewIndicator.CIRCLE_IMAGE, uUI.PageViewIndicator.CIRCLE_IMAGE_KEY);
        }
        else {
            indexNode = new Sprite();
            switch (this._indexNodesTexType) {
                case uUI.Widget.LOCAL_TEXTURE:
                    indexNode.initWithFile(this._indexNodesTextureFile);
                    break;
                case  uUI.Widget.PLIST_TEXTURE:
                    indexNode.initWithSpriteFrameName(this._indexNodesTextureFile);
                    break;
                default:
                    break;
            }
        }

        indexNode.setColor(this._indexNodesColor);
        indexNode.setScale(this._indexNodesScale);

        this.addProtectedChild(indexNode);
        this._indexNodes.push(indexNode);
    },

    _decreaseNumberOfPages: function () {
        if (this._indexNodes.length === 0) {
            return;
        }
        this.removeProtectedChild(this._indexNodes[0]);
        this._indexNodes.splice(0, 1);
    },

    /**
     * Removes all index nodes.
     */
    clear: function () {
        for (var i = 0; i < this._indexNodes.length; ++i) {
            this.removeProtectedChild(this._indexNodes[i]);
        }
        this._indexNodes.length = 0;
        this._currentIndexNode.setVisible(false);
    }

});

var _p = uUI.PageViewIndicator.prototype;

// Extended properties
/** @expose */
_p.spaceBetweenIndexNodes;
defineGetterSetter(_p, "spaceBetweenIndexNodes", _p.getSpaceBetweenIndexNodes, _p.setSpaceBetweenIndexNodes);
/**
 * @ignore
 */
uUI.PageViewIndicator.SPACE_BETWEEN_INDEX_NODES_DEFAULT = 23;
uUI.PageViewIndicator.CIRCLE_IMAGE_KEY = "/__circle_image";
uUI.PageViewIndicator.CIRCLE_IMAGE = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAQAAADZc7J/AAAA8ElEQVRIx62VyRGCQBBF+6gWRCEmYDIQkhiBCgHhSclC8YqWzOV5oVzKAYZp3r1/9fpbxAIBMTsKrjx5cqVgR0wgLhCRUWOjJiPqD56xoaGPhpRZV/iSEy6crHmw5oIrF9b/lVeMofrJgjlnxlIy/wik+JB+mme8BExbBhm+5CJC2LE2LtSEQoyGWDioBA5CoRIohJtK4CYDxzNEM4GAugR1E9VjVC+SZpXvhCJCrjomESLvc17pDGX7bWmlh6UtpjPVCWy9zaJ0TD7qfm3pwERMz2trRVZk3K3BD/L34AY+dEDCniMVBkPFkT2J/b2/AIV+dRpFLOYoAAAAAElFTkSuQmCC";
