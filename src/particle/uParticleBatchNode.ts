// Legacy globals/types kept for type checking only; runtime behavior is unchanged.
declare const i: any
export let PARTICLE_DEFAULT_CAPACITY: any
export let ParticleBatchNode: any
import { Node } from '../core/base-nodes/uNode.js'
import { BLEND_SRC } from '../core/platform/uMacro.js'
import { BLEND_DST } from '../core/platform/uMacro.js'
import { isString } from '../components/uBoot.js'
import { Texture2D } from '../core/textures/uTexture2D.js'
import { _renderType } from '../components/uBoot.js'
import { game } from '../components/uBoot.js'
import { TextureAtlas } from '../core/textures/uTextureAtlas.js'
import { textureCache } from '../core/textures/uTextureCache.js'
import { renderer } from '../components/uBoot.js'
import { ParticleSystem } from './uParticleSystem.js'
import { log } from '../components/uDebugger.js'
import { SRC_ALPHA } from '../core/platform/uMacro.js'
import { ONE_MINUS_SRC_ALPHA } from '../core/platform/uMacro.js'
import { BlendFunc } from '../core/platform/uTypes.js'
import { defineGetterSetter } from '../core/platform/uClass.js'
/**
 * paticle default capacity
 * @constant
 * @type Number
 */
PARTICLE_DEFAULT_CAPACITY = 500;

/**
 * <p>
 *    ParticleBatchNode is like a batch node: if it contains children, it will draw them in 1 single OpenGL call  <br/>
 *    (often known as "batch draw").  </br>
 *
 *    A ParticleBatchNode can reference one and only one texture (one image file, one texture atlas).<br/>
 *    Only the ParticleSystems that are contained in that texture can be added to the SpriteBatchNode.<br/>
 *    All ParticleSystems added to a SpriteBatchNode are drawn in one OpenGL ES draw call.<br/>
 *    If the ParticleSystems are not added to a ParticleBatchNode then an OpenGL ES draw call will be needed for each one, which is less efficient.</br>
 *
 *    Limitations:<br/>
 *    - At the moment only ParticleSystem is supported<br/>
 *    - All systems need to be drawn with the same parameters, blend function, aliasing, texture<br/>
 *
 *    Most efficient usage<br/>
 *    - Initialize the ParticleBatchNode with the texture and enough capacity for all the particle systems<br/>
 *    - Initialize all particle systems and add them as child to the batch node<br/>
 * </p>
 * @class * @extends ParticleSystem
 * @param fileImage - * @param capacity - *
 * @property texture - - The used texture
 * @property textureAtlas - - The texture atlas used for drawing the quads
 *
 * @example
 * 1.
 * //Create a ParticleBatchNode with image path  and capacity
 * var particleBatchNode = new ParticleBatchNode("res/grossini_dance.png",30);
 *
 * 2.
 * //Create a ParticleBatchNode with a texture and capacity
 * var texture = TextureCache.getInstance().addImage("res/grossini_dance.png");
 * var particleBatchNode = new ParticleBatchNode(texture, 30);
 */
ParticleBatchNode = Node.extend(/** @lends ParticleBatchNode# */{
    textureAtlas: null,
    //the blend function used for drawing the quads
    _blendFunc: null,
    _className: "ParticleBatchNode",

    /**
     * initializes the particle system with the name of a file on disk (for a list of supported formats look at the Texture2D class), a capacity of particles
     * Constructor of ParticleBatchNode
     * @param fileImage - * @param capacity - * @example
     * 1.
     * //Create a ParticleBatchNode with image path  and capacity
     * var particleBatchNode = new ParticleBatchNode("res/grossini_dance.png",30);
     *
     * 2.
     * //Create a ParticleBatchNode with a texture and capacity
     * var texture = TextureCache.getInstance().addImage("res/grossini_dance.png");
     * var particleBatchNode = new ParticleBatchNode(texture, 30);
     */
    ctor: function (fileImage: any, capacity: any) {
        Node.prototype.ctor.call(this);
        this._blendFunc = {src: BLEND_SRC, dst: BLEND_DST};
        if (isString(fileImage)) {
            this.init(fileImage, capacity);
        } else if (fileImage instanceof Texture2D) {
            this.initWithTexture(fileImage, capacity);
        }
    },

    _createRenderCmd: function () {
        if (_renderType === game.RENDER_TYPE_CANVAS)
            return new ParticleBatchNode.CanvasRenderCmd(this);
        else
            return new ParticleBatchNode.WebGLRenderCmd(this);
    },

    /**
     * initializes the particle system with Texture2D, a capacity of particles
     * @param texture - * @param capacity - * @returns {Boolean}
     */
    initWithTexture: function (texture: any, capacity: any) {
        this.textureAtlas = new TextureAtlas();
        this.textureAtlas.initWithTexture(texture, capacity);

        // no lazy alloc in this node
        this._children.length = 0;

        this._renderCmd._initWithTexture();
        return true;
    },

    /**
     * initializes the particle system with the name of a file on disk (for a list of supported formats look at the Texture2D class), a capacity of particles
     * @param fileImage - * @param capacity - * @returns {Boolean}
     */
    initWithFile: function (fileImage: any, capacity: any) {
        var tex = textureCache.addImage(fileImage);
        return this.initWithTexture(tex, capacity);
    },

    /**
     * initializes the particle system with the name of a file on disk (for a list of supported formats look at the Texture2D class), a capacity of particles
     * @param fileImage - * @param capacity - * @returns {Boolean}
     */
    init: function (fileImage: any, capacity: any) {
        var tex = textureCache.addImage(fileImage);
        return this.initWithTexture(tex, capacity);
    },

    visit: function (parent: any) {
        var cmd = this._renderCmd, parentCmd = parent ? parent._renderCmd : null;

        // quick return if not visible
        if (!this._visible) {
            cmd._propagateFlagsDown(parentCmd);
            return;
        }

        cmd.visit(parentCmd);
        renderer.pushRenderCommand(cmd);
        cmd._dirtyFlag = 0;
    },

    /**
     * Add a child into the ParticleBatchNode
     * @param child - * @param zOrder - * @param tag - */
    addChild: function (child: any, zOrder: any, tag: any) {
        if (!child)
            throw new Error("ParticleBatchNode.addChild() : child should be non-null");
        if (!(child instanceof ParticleSystem))
            throw new Error("ParticleBatchNode.addChild() : only supports ParticleSystem as children");
        zOrder = (zOrder == null) ? child.zIndex : zOrder;
        tag = (tag == null) ? child.tag : tag;

        if (child.getTexture() !== this.textureAtlas.texture)
            throw new Error("ParticleSystem.addChild() : the child is not using the same texture id");

        // If this is the 1st children, then copy blending function
        var childBlendFunc = child.getBlendFunc();
        if (this._children.length === 0)
            this.setBlendFunc(childBlendFunc);
        else {
            if ((childBlendFunc.src !== this._blendFunc.src) || (childBlendFunc.dst !== this._blendFunc.dst)) {
                log("ParticleSystem.addChild() : Can't add a ParticleSystem that uses a different blending function");
                return;
            }
        }

        //no lazy sorting, so don't call super addChild, call helper instead
        var pos = this._addChildHelper(child, zOrder, tag);

        //get new atlasIndex
        var atlasIndex = 0;

        if (pos !== 0) {
            var p = this._children[pos - 1];
            atlasIndex = p.getAtlasIndex() + p.getTotalParticles();
        } else
            atlasIndex = 0;

        this.insertChild(child, atlasIndex);

        // update quad info
        child.setBatchNode(this);
    },

    /**
     * Inserts a child into the ParticleBatchNode
     * @param pSystem - * @param index - */
    insertChild: function (pSystem: any, index: any) {
        var totalParticles = pSystem.getTotalParticles();
        var locTextureAtlas = this.textureAtlas;
        var totalQuads = locTextureAtlas.totalQuads;
        pSystem.setAtlasIndex(index);
        if (totalQuads + totalParticles > locTextureAtlas.getCapacity()) {
            this._increaseAtlasCapacityTo(totalQuads + totalParticles);
            // after a realloc empty quads of textureAtlas can be filled with gibberish (realloc doesn't perform calloc), insert empty quads to prevent it
            locTextureAtlas.fillWithEmptyQuadsFromIndex(locTextureAtlas.getCapacity() - totalParticles, totalParticles);
        }

        // make room for quads, not necessary for last child
        if (pSystem.getAtlasIndex() + totalParticles !== totalQuads)
            locTextureAtlas.moveQuadsFromIndex(index, index + totalParticles);

        // increase totalParticles here for new particles, update method of particlesystem will fill the quads
        locTextureAtlas.increaseTotalQuadsWith(totalParticles);
        this._updateAllAtlasIndexes();
    },

    /**
     * @param child - * @param cleanup - */
    removeChild: function (child: any, cleanup: any) {
        // explicit nil handling
        if (child == null)
            return;

        if (!(child instanceof ParticleSystem))
            throw new Error("ParticleBatchNode.removeChild(): only supports ParticleSystem as children");
        if (this._children.indexOf(child) === -1) {
            log("ParticleBatchNode.removeChild(): doesn't contain the sprite. Can't remove it");
            return;
        }

        Node.prototype.removeChild.call(this, child, cleanup);

        var locTextureAtlas = this.textureAtlas;
        // remove child helper
        locTextureAtlas.removeQuadsAtIndex(child.getAtlasIndex(), child.getTotalParticles());

        // after memmove of data, empty the quads at the end of array
        locTextureAtlas.fillWithEmptyQuadsFromIndex(locTextureAtlas.totalQuads, child.getTotalParticles());

        // paticle could be reused for self rendering
        child.setBatchNode(null);

        this._updateAllAtlasIndexes();
    },

    /**
     * Reorder will be done in this function, no "lazy" reorder to particles
     * @param child - * @param zOrder - */
    reorderChild: function (child: any, zOrder: any) {
        if (!child)
            throw new Error("ParticleBatchNode.reorderChild(): child should be non-null");
        if (!(child instanceof ParticleSystem))
            throw new Error("ParticleBatchNode.reorderChild(): only supports QuadParticleSystems as children");
        if (this._children.indexOf(child) === -1) {
            log("ParticleBatchNode.reorderChild(): Child doesn't belong to batch");
            return;
        }

        // no reordering if only 1 child
        if (this._children.length > 1) {
            var getIndexes = this._getCurrentIndex(child, zOrder);

            if (getIndexes.oldIndex !== getIndexes.newIndex) {
                // reorder m_pChildren.array
                this._children.splice(getIndexes.oldIndex, 1)
                this._children.splice(getIndexes.newIndex, 0, child);

                // save old altasIndex
                var oldAtlasIndex = child.getAtlasIndex();

                // update atlas index
                this._updateAllAtlasIndexes();

                // Find new AtlasIndex
                var newAtlasIndex = 0;
                var locChildren = this._children;
                for (var i = 0; i < locChildren.length; i++) {
                    var pNode = locChildren[i];
                    if (pNode === child) {
                        newAtlasIndex = child.getAtlasIndex();
                        break;
                    }
                }

                // reorder textureAtlas quads
                this.textureAtlas.moveQuadsFromIndex(oldAtlasIndex, child.getTotalParticles(), newAtlasIndex);

                child.updateWithNoTime();
            }
        }
        child._setLocalZOrder(zOrder);
    },

    /**
     * @param index - * @param doCleanup - */
    removeChildAtIndex: function (index: any, doCleanup: any) {
        this.removeChild(this._children[i], doCleanup);
    },

    /**
     * @param {Boolean} [doCleanup=true]
     */
    removeAllChildren: function (doCleanup: any) {
        var locChildren = this._children;
        for (var i = 0; i < locChildren.length; i++) {
            locChildren[i].setBatchNode(null);
        }
        Node.prototype.removeAllChildren.call(this, doCleanup);
        this.textureAtlas.removeAllQuads();
    },

    /**
     * disables a particle by inserting a 0'd quad into the texture atlas
     * @param particleIndex - */
    disableParticle: function (particleIndex: any) {
        var quad = this.textureAtlas.quads[particleIndex];
        quad.br.vertices.x = quad.br.vertices.y = quad.tr.vertices.x = quad.tr.vertices.y =
            quad.tl.vertices.x = quad.tl.vertices.y = quad.bl.vertices.x = quad.bl.vertices.y = 0.0;
        this.textureAtlas._setDirty(true);
    },

    /**
     * returns the used texture
     * @returns {Texture2D}
     */
    getTexture: function () {
        return this.textureAtlas.texture;
    },

    /**
     * sets a new texture. it will be retained
     * @param texture - */
    setTexture: function (texture: any) {
        this.textureAtlas.texture = texture;

        // If the new texture has No premultiplied alpha, AND the blendFunc hasn't been changed, then update it
        var locBlendFunc = this._blendFunc;
        if (texture && !texture.hasPremultipliedAlpha() && ( locBlendFunc.src === BLEND_SRC && locBlendFunc.dst === BLEND_DST )) {
            locBlendFunc.src = SRC_ALPHA;
            locBlendFunc.dst = ONE_MINUS_SRC_ALPHA;
        }
    },

    /**
     * set the blending function used for the texture
     * @param src - * @param dst - */
    setBlendFunc: function (src: any, dst: any) {
        if (dst === undefined) {
            this._blendFunc.src = src.src;
            this._blendFunc.dst = src.dst;
        } else {
            this._blendFunc.src = src;
            this._blendFunc.src = dst;
        }
    },

    /**
     * returns the blending function used for the texture
     * @returns {BlendFunc}
     */
    getBlendFunc: function () {
        return new BlendFunc(this._blendFunc.src, this._blendFunc.dst);
    },

    _updateAllAtlasIndexes: function () {
        var index = 0;
        var locChildren = this._children;
        for (var i = 0; i < locChildren.length; i++) {
            var child = locChildren[i];
            child.setAtlasIndex(index);
            index += child.getTotalParticles();
        }
    },

    _increaseAtlasCapacityTo: function (quantity: any) {
        log("ucoco: ParticleBatchNode: resizing TextureAtlas capacity from [" + this.textureAtlas.getCapacity()
            + "] to [" + quantity + "].");

        if (!this.textureAtlas.resizeCapacity(quantity)) {
            // serious problems
            log("ParticleBatchNode._increaseAtlasCapacityTo() : WARNING: Not enough memory to resize the atlas");
        }
    },

    _searchNewPositionInChildrenForZ: function (z: any) {
        var locChildren = this._children;
        var count = locChildren.length;
        for (var i = 0; i < count; i++) {
            if (locChildren[i].zIndex > z)
                return i;
        }
        return count;
    },

    _getCurrentIndex: function (child: any, z: any) {
        var foundCurrentIdx = false;
        var foundNewIdx = false;

        var newIndex = 0;
        var oldIndex = 0;

        var minusOne = 0, locChildren = this._children;
        var count = locChildren.length;
        for (var i = 0; i < count; i++) {
            var pNode = locChildren[i];
            // new index
            if (pNode.zIndex > z && !foundNewIdx) {
                newIndex = i;
                foundNewIdx = true;

                if (foundCurrentIdx && foundNewIdx)
                    break;
            }
            // current index
            if (child === pNode) {
                oldIndex = i;
                foundCurrentIdx = true;
                if (!foundNewIdx)
                    minusOne = -1;
                if (foundCurrentIdx && foundNewIdx)
                    break;
            }
        }
        if (!foundNewIdx)
            newIndex = count;
        newIndex += minusOne;
        return {newIndex: newIndex, oldIndex: oldIndex};
    },

    //
    // <p>
    //     don't use lazy sorting, reordering the particle systems quads afterwards would be too complex                                    <br/>
    //     XXX research whether lazy sorting + freeing current quads and calloc a new block with size of capacity would be faster           <br/>
    //     XXX or possibly using vertexZ for reordering, that would be fastest                                                              <br/>
    //     this helper is almost equivalent to CCNode's addChild, but doesn't make use of the lazy sorting                                  <br/>
    // </p>
    // @param {ParticleSystem} child
    // @param {Number} z
    // @param {Number} aTag
    // @return {Number}
    // @private
    //
    _addChildHelper: function (child: any, z: any, aTag: any) {
        if (!child)
            throw new Error("ParticleBatchNode._addChildHelper(): child should be non-null");
        if (child.parent) {
            log("ParticleBatchNode._addChildHelper(): child already added. It can't be added again");
            return null;
        }


        if (!this._children)
            this._children = [];

        //don't use a lazy insert
        var pos = this._searchNewPositionInChildrenForZ(z);

        this._children.splice(pos, 0, child);
        child.tag = aTag;
        child._setLocalZOrder(z);
        child.parent = this;
        if (this._running) {
            child._performRecursive(Node._stateCallbackType.onEnter);
            child._performRecursive(Node._stateCallbackType.onEnterTransitionDidFinish);
        }
        return pos;
    },

    _updateBlendFunc: function () {
        if (!this.textureAtlas.texture.hasPremultipliedAlpha()) {
            this._blendFunc.src = SRC_ALPHA;
            this._blendFunc.dst = ONE_MINUS_SRC_ALPHA;
        }
    },

    /**
     * return the texture atlas used for drawing the quads
     * @returns {TextureAtlas}
     */
    getTextureAtlas: function () {
        return this.textureAtlas;
    },

    /**
     * set the texture atlas used for drawing the quads
     * @param textureAtlas - */
    setTextureAtlas: function (textureAtlas: any) {
        this.textureAtlas = textureAtlas;
    }
});

var _p = ParticleBatchNode.prototype;

// Extended properties
/** @expose */
_p.texture;
defineGetterSetter(_p, "texture", _p.getTexture, _p.setTexture);


/**
 * initializes the particle system with the name of a file on disk (for a list of supported formats look at the Texture2D class), a capacity of particles
 * @deprecated since v3.0 please use new ParticleBatchNode(filename, capacity) instead.
 * @param fileImage - * @param capacity - * @returns {ParticleBatchNode}
 */
ParticleBatchNode.create = function (fileImage: any, capacity: any) {
    return new ParticleBatchNode(fileImage, capacity);
};
