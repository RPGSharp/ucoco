export let SpriteBatchNode: any
import { Node } from '../base-nodes/uNode.js'
import { BlendFunc } from '../platform/uTypes.js'
import { BLEND_SRC } from '../platform/uMacro.js'
import { BLEND_DST } from '../platform/uMacro.js'
import { isString } from '../../components/uBoot.js'
import { textureCache } from '../textures/uTextureCache.js'
import { Texture2D } from '../textures/uTexture2D.js'
import { assert } from '../../RuntimeState.js'
import { _LogInfos } from '../../components/uDebugger.js'
import { Sprite } from './uSprite.js'
import { log } from '../../components/uDebugger.js'
import { defineGetterSetter } from '../platform/uClass.js'
/**
 * <p>
 *     A SpriteBatchNode can reference one and only one texture (one image file, one texture atlas).<br/>
 *     Only the Sprites that are contained in that texture can be added to the SpriteBatchNode.<br/>
 *     All Sprites added to a SpriteBatchNode are drawn in one WebGL draw call. <br/>
 *     If the Sprites are not added to a SpriteBatchNode then an WebGL draw call will be needed for each one, which is less efficient. <br/>
 *     <br/>
 *     Limitations:<br/>
 *       - The only object that is accepted as child (or grandchild, grand-grandchild, etc...) is Sprite or any subclass of Sprite. <br/>
 *          eg: particles, labels and layer can't be added to a SpriteBatchNode. <br/>
 *       - Either all its children are Aliased or Antialiased. It can't be a mix. <br/>
 *          This is because "alias" is a property of the texture, and all the sprites share the same texture. </br>
 * </p>
 * @class * @extends Node
 *
 * @param fileImage - * @example
 *
 * // 1. create a SpriteBatchNode with image path
 * var spriteBatchNode = new SpriteBatchNode("res/animations/grossini.png");
 *
 * // 2. create a SpriteBatchNode with texture
 * var texture = textureCache.addImage("res/animations/grossini.png");
 * var spriteBatchNode = new SpriteBatchNode(texture);
 *
 * @property textureAtlas - - The texture atlas
 * @property descendants - - <@readonly> Descendants of sprite batch node
 */
SpriteBatchNode = Node.extend(/** @lends SpriteBatchNode# */{
    _blendFunc: null,
    // all descendants: chlidren, gran children, etc...
    _texture: null,
    _className: "SpriteBatchNode",

    ctor: function (fileImage: any) {
        Node.prototype.ctor.call(this);
        this._blendFunc = new BlendFunc(BLEND_SRC, BLEND_DST);

        var texture2D: any;
        if (isString(fileImage)) {
            texture2D = textureCache.getTextureForKey(fileImage);
            if (!texture2D)
                texture2D = textureCache.addImage(fileImage);
        } else if (fileImage instanceof Texture2D)
            texture2D = fileImage;

        texture2D && this.initWithTexture(texture2D);
    },

    /**
     * <p>
     *    Same as addChild
     * </p>
     * @param child - * @param z - zOrder
     * @param aTag - * @returns {SpriteBatchNode}
     * @deprecated since v3.12
     */
    addSpriteWithoutQuad: function (child: any, z: any, aTag: any) {
        this.addChild(child, z, aTag);
        return this;
    },

    // property
    /**
     * Return null, no texture atlas is used any more
     * @returns {TextureAtlas}
     * @deprecated since v3.12
     */
    getTextureAtlas: function () {
        return null;
    },

    /**
     * TextureAtlas of SpriteBatchNode setter
     * @param textureAtlas - * @deprecated since v3.12
     */
    setTextureAtlas: function (textureAtlas: any) {
    },

    /**
     * Return Descendants of SpriteBatchNode
     * @returns {Array}
     * @deprecated since v3.12
     */
    getDescendants: function () {
        return this._children;
    },

    /**
     * <p>
     *    Initializes a SpriteBatchNode with a file image (.png, .jpeg, .pvr, etc) and a capacity of children.<br/>
     *    The capacity will be increased in 33% in runtime if it run out of space.<br/>
     *    The file will be loaded using the TextureMgr.<br/>
     *    Please pass parameters to constructor to initialize the sprite batch node, do not call this function yourself.
     * </p>
     * @param fileImage - * @param capacity - * @returns {Boolean}
     */
    initWithFile: function (fileImage: any, capacity: any) {
        var texture2D = textureCache.getTextureForKey(fileImage);
        if (!texture2D)
            texture2D = textureCache.addImage(fileImage);
        return this.initWithTexture(texture2D, capacity);
    },

    /**
     * <p>
     *    initializes a SpriteBatchNode with a file image (.png, .jpeg, .pvr, etc) and a capacity of children.<br/>
     *    The capacity will be increased in 33% in runtime if it run out of space.<br/>
     *    The file will be loaded using the TextureMgr.<br/>
     *    Please pass parameters to constructor to initialize the sprite batch node, do not call this function yourself.
     * </p>
     * @param fileImage - * @param capacity - * @returns {Boolean}
     */
    init: function (fileImage: any, capacity: any) {
        var texture2D = textureCache.getTextureForKey(fileImage);
        if (!texture2D)
            texture2D = textureCache.addImage(fileImage);
        return this.initWithTexture(texture2D, capacity);
    },

    /**
     * Do nothing
     * @deprecated since v3.12
     */
    increaseAtlasCapacity: function () {
    },

    /**
     * Removes a child given a certain index. It will also cleanup the running actions depending on the cleanup parameter.
     * @warning Removing a child from a SpriteBatchNode is very slow
     * @param index - * @param doCleanup - */
    removeChildAtIndex: function (index: any, doCleanup: any) {
        this.removeChild(this._children[index], doCleanup);
    },

    /**
     * Do nothing
     * @param pobParent - * @param index - * @returns {Number}
     * @deprecated since v3.12
     */
    rebuildIndexInOrder: function (pobParent: any, index: any) {
        return index;
    },

    /**
     * Returns highest atlas index in child
     * @param sprite - * @returns {Number}
     * @deprecated since v3.12
     */
    highestAtlasIndexInChild: function (sprite: any) {
        var children = sprite.children;
        if (!children || children.length === 0)
            return sprite.zIndex;
        else
            return this.highestAtlasIndexInChild(children[children.length - 1]);
    },

    /**
     * Returns lowest atlas index in child
     * @param sprite - * @returns {Number}
     * @deprecated since v3.12
     */
    lowestAtlasIndexInChild: function (sprite: any) {
        var children = sprite.children;
        if (!children || children.length === 0)
            return sprite.zIndex;
        else
            return this.lowestAtlasIndexInChild(children[children.length - 1]);
    },

    /**
     * Returns index for child
     * @param sprite - * @returns {Number}
     * @deprecated since v3.12
     */
    atlasIndexForChild: function (sprite: any) {
        return sprite.zIndex;
    },

    /**
     * Sprites use this to start sortChildren, don't call this manually
     * @param reorder - * @deprecated since v3.12
     */
    reorderBatch: function (reorder: any) {
        this._reorderChildDirty = reorder;
    },

    /**
     * Sets the source and destination blending function for the texture
     * @param src - * @param dst - */
    setBlendFunc: function (src: any, dst: any) {
        if (dst === undefined)
            this._blendFunc = src;
        else
            this._blendFunc = {src: src, dst: dst};
    },

    /**
     * Returns the blending function used for the texture
     * @returns {BlendFunc}
     */
    getBlendFunc: function () {
        return new BlendFunc(this._blendFunc.src, this._blendFunc.dst);
    },

    /**
     * <p>
     *   Updates a quad at a certain index into the texture atlas. The CCSprite won't be added into the children array.                 <br/>
     *   This method should be called only when you are dealing with very big AtlasSrite and when most of the Sprite won't be updated.<br/>
     *   For example: a tile map (TMXMap) or a label with lots of characters (BitmapFontAtlas)<br/>
     * </p>
     * @function
     * @param sprite - * @param index - */
    updateQuadFromSprite: function (sprite: any, index: any) {
        assert(sprite, _LogInfos.CCSpriteBatchNode_updateQuadFromSprite_2);
        if (!(sprite instanceof Sprite)) {
            log(_LogInfos.CCSpriteBatchNode_updateQuadFromSprite);
            return;
        }

        //
        // update the quad directly. Don't add the sprite to the scene graph
        //
        sprite.dirty = true;
        // UpdateTransform updates the textureAtlas quad
        sprite._renderCmd.transform(this._renderCmd, true);
    },

    /**
     * <p>
     *    Same as addChild(sprite, index)
     * </p>
     * @function
     * @param sprite - * @param index - * @deprecated since v3.12
     */
    insertQuadFromSprite: function (sprite: any, index: any) {
        this.addChild(sprite, index);
    },

    /**
     * Same as addChild(sprite, index)
     * @param sprite - The child sprite
     * @param index - The insert index
     * @deprecated since v3.12
     */
    insertChild: function (sprite: any, index: any) {
        this.addChild(sprite, index);
    },

    /**
     * Add child at the end
     * @function
     * @param sprite - */
    appendChild: function (sprite: any) {
        this.sortAllChildren();
        var lastLocalZOrder = this._children[this._children.length - 1]._localZOrder;
        this.addChild(sprite.lastLocalZOrder + 1);
    },

    /**
     * Same as removeChild
     * @function
     * @param sprite - * @param {Boolean} [cleanup=true]  true if all running actions and callbacks on the child node will be cleanup, false otherwise.
     * @deprecated since v3.12
     */
    removeSpriteFromAtlas: function (sprite: any, cleanup: any) {
        this.removeChild(sprite, cleanup);
    },

    /**
     * Set the texture property
     * @function
     * @param tex - * @returns {Boolean}
     */
    initWithTexture: function (tex: any) {
        this.setTexture(tex);
        return true;
    },

    // CCTextureProtocol
    /**
     * Returns texture of the sprite batch node
     * @function
     * @returns {Texture2D}
     */
    getTexture: function () {
        return this._texture;
    },

    /**
     * Sets the texture of the sprite batch node.
     * @function
     * @param texture - */
    setTexture: function (this: any, texture: any) {
        this._texture = texture;

        if (texture._textureLoaded) {
            var i: any, children = this._children, len = children.length;
            for (i = 0; i < len; ++i) {
                children[i].setTexture(texture);
            }
        }
        else {
            texture.addEventListener("load", function (this: any, ) {
                var i: any, children = this._children, len = children.length;
                for (i = 0; i < len; ++i) {
                    children[i].setTexture(texture);
                }
            }, this);
        }
    },

    setShaderProgram: function (newShaderProgram: any) {
        this._renderCmd.setShaderProgram(newShaderProgram);
        var i: any, children = this._children, len = children.length;
        for (i = 0; i < len; ++i) {
            children[i].setShaderProgram(newShaderProgram);
        }
    },

    /**
     * Add child to the sprite batch node (override addChild of Node)
     * @function
     * @override
     * @param child - * @param {Number} [zOrder]
     * @param {Number} [tag]
     */
    addChild: function (child: any, zOrder: any, tag: any) {
        assert(child !== undefined, _LogInfos.CCSpriteBatchNode_addChild_3);

        if (!this._isValidChild(child))
            return;

        zOrder = (zOrder === undefined) ? child.zIndex : zOrder;
        tag = (tag === undefined) ? child.tag : tag;
        Node.prototype.addChild.call(this, child, zOrder, tag);
        
        // Apply shader
        if (this._renderCmd._shaderProgram) {
            child.shaderProgram = this._renderCmd._shaderProgram;
        }
    },

    _isValidChild: function (child: any) {
        if (!(child instanceof Sprite)) {
            log(_LogInfos.Sprite_addChild_4);
            return false;
        }
        if (child.texture !== this._texture) {
            log(_LogInfos.Sprite_addChild_5);
            return false;
        }
        return true;
    }
});

var _p = SpriteBatchNode.prototype;

// Override properties
defineGetterSetter(_p, "texture", _p.getTexture, _p.setTexture);
defineGetterSetter(_p, "shaderProgram", _p.getShaderProgram, _p.setShaderProgram);


/**
 * <p>
 *    creates a SpriteBatchNodeCanvas with a file image (.png, .jpg etc) with a default capacity of 29 children.<br/>
 *    The capacity will be increased in 33% in runtime if it run out of space.<br/>
 *    The file will be loaded using the TextureMgr.<br/>
 * </p>
 * @deprecated since v3.0, please use new construction instead
 * @see SpriteBatchNode
 * @param fileImage - * @returns {SpriteBatchNode}
 */
SpriteBatchNode.create = function (fileImage: any) {
    return new SpriteBatchNode(fileImage);
};

/**
 * @deprecated since v3.0, please use new construction instead
 * @see SpriteBatchNode
 * @function
 */
SpriteBatchNode.createWithTexture = SpriteBatchNode.create;
