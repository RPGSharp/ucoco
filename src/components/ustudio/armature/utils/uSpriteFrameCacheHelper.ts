import { spriteFrameCache } from '../../../../core/sprites/uSpriteFrameCache.js'
import { TextureAtlas } from '../../../../core/textures/uTextureAtlas.js'
import { uStudio } from '../../CocoStudio.js'
/**
 * uStudio.spriteFrameCacheHelper is a singleton object, it's a sprite frame cache helper
 * @class * @name uStudio.spriteFrameCacheHelper
 */
uStudio.spriteFrameCacheHelper = /** @lends uStudio.spriteFrameCacheHelper# */ {
    _textureAtlasDic:{},
    _imagePaths:[],

    /**
     * Adds sprite frame from file
     * @param plistPath
     * @param imagePath
     */
    addSpriteFrameFromFile:function (plistPath: any, imagePath: any) {
        spriteFrameCache.addSpriteFrames(plistPath, imagePath);
    },

    /**
     * Returns texture atlas with texture.
     * @param texture
     * @returns {*}
     */
    getTextureAtlasWithTexture:function (texture: any) {
        //todo
        return null;
        var textureName = texture.getName();
        var atlas = this._textureAtlasDic[textureName];
        if (atlas == null) {
            atlas = new TextureAtlas(texture, 20);
            this._textureAtlasDic[textureName] = atlas;
        }
        return atlas;
    },

    /**
     * Clear the sprite frame cache's data.
     */
	clear: function () {
		this._textureAtlasDic = {};
		this._imagePaths = [];
	}
};