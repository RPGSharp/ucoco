export let LabelAtlas: any
import { LabelBMFont } from './uLabelBMFont.js'
import { SpriteBatchNode } from '../core/sprites/uSpriteBatchNode.js'
import { p } from '../core/cocoa/uGeometry.js'
import { _renderType } from '../components/uBoot.js'
import { game } from '../components/uBoot.js'
import { loader } from '../components/uBoot.js'
import { log } from '../components/uDebugger.js'
import { path } from '../components/uBoot.js'
import { contentScaleFactor } from '../core/platform/uMacro.js'
import { spriteFrameCache } from '../core/sprites/uSpriteFrameCache.js'
import { textureCache } from '../core/textures/uTextureCache.js'
import { Texture2D } from '../core/textures/uTexture2D.js'
import { TEXT_ALIGNMENT_LEFT } from '../core/platform/uTypes.js'
import { color } from '../core/platform/uTypes.js'
import { warn } from '../components/uDebugger.js'
/**
 * using image file to print text label on the screen, might be a bit slower than Label, similar to LabelBMFont
 * @class * @extends LabelBMFont
 *
 * @property string - - Content string of label
 *
 * @param strText - * @param charMapFile - charMapFile or fntFile
 * @param {Number} [itemWidth=0]
 * @param {Number} [itemHeight=0]
 * @param {Number} [startCharMap=""]
 * @example
 * //creates the LabelAtlas with a string, a char map file(the atlas), the width and height of each element and the starting char of the atlas
 * var myLabel = new LabelAtlas('Text to display', 'CharMapfile.png', 12, 20, ' ')
 *
 * //creates the LabelAtlas with a string, a fnt file
 * var myLabel = new LabelAtlas('Text to display', 'CharMapFile.plist‘);
 */
LabelAtlas = LabelBMFont.extend(/** @lends LabelBMFont# */{
    _className: "LabelAtlas",

    /**
     * <p>
     *  Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
     *  Create a label atlas. <br />
     *  It accepts two groups of parameters: <br/>
     * a) string, fntFile <br/>
     * b) label, textureFilename, width, height, startChar <br/>
     * </p>
     * @param strText - * @param charMapFile - charMapFile or fntFile
     * @param {Number} [itemWidth=0]
     * @param {Number} [itemHeight=0]
     * @param {Number} [startCharMap=""]
     */
    ctor: function (strText: any, charMapFile: any, itemWidth: any, itemHeight: any, startCharMap: any) {
        SpriteBatchNode.prototype.ctor.call(this);
        this._imageOffset = p(0, 0);
        this._cascadeColorEnabled = true;
        this._cascadeOpacityEnabled = true;

        charMapFile && LabelAtlas.prototype.initWithString.call(this, strText, charMapFile, itemWidth, itemHeight, startCharMap);
    },

    _createRenderCmd: function () {
        if (_renderType === game.RENDER_TYPE_WEBGL)
            return new LabelBMFont.WebGLRenderCmd(this);
        else
            return new LabelBMFont.CanvasRenderCmd(this);
    },

    _createFntConfig: function (texture: any, itemWidth: any, itemHeight: any, startCharMap: any) {
        var fnt: any = {};
        fnt.commonHeight = itemHeight;

        var fontDefDictionary: any = fnt.fontDefDictionary = {};

        var textureWidth = texture.pixelsWidth;
        var textureHeight = texture.pixelsHeight;

        var startCharCode = startCharMap.charCodeAt(0);
        var i = 0;
        for (var col = itemHeight; col <= textureHeight; col += itemHeight) {
            for (var row = 0; row < textureWidth; row += itemWidth) {
                fontDefDictionary[startCharCode+i] = {
                    rect: {x: row, y: col - itemHeight, width:itemWidth, height: itemHeight },
                    xOffset: 0,
                    yOffset: 0,
                    xAdvance: itemWidth
                };
                ++i;
            }
        }

        fnt.kerningDict = {};

        return fnt;
    },

    /**
     * <p>
     *  initializes the LabelAtlas with a string, a char map file(the atlas), <br/>
     *  the width and height of each element and the starting char of the atlas <br/>
     *  It accepts two groups of parameters: <br/>
     * a) string, fntFile <br/>
     * b) label, textureFilename, width, height, startChar <br/>
     * </p>
     * @param strText - * @param charMapFile - charMapFile or fntFile or texture file
     * @param {Number} [itemWidth=0]
     * @param {Number} [itemHeight=0]
     * @param {Number} [startCharMap=""]
     * @returns {Boolean} returns true on success
     */
    initWithString: function (this: any, strText: any, charMapFile: any, itemWidth: any, itemHeight: any, startCharMap: any) {
        var label = strText + "", textureFilename: any, width: any, height: any, startChar: any;
        var self = this, theString = label || "";
        this._initialString = theString;
        self._string = theString;

        if (itemWidth === undefined) {
            var dict = loader.getRes(charMapFile);
            if (parseInt(dict["version"], 10) !== 1) {
                log("LabelAtlas.initWithString(): Unsupported version. Upgrade cocos2d version");
                return false;
            }

            textureFilename = path.changeBasename(charMapFile, dict["textureFilename"]);
            var locScaleFactor = contentScaleFactor();
            width = parseInt(dict["itemWidth"], 10) / locScaleFactor;
            height = parseInt(dict["itemHeight"], 10) / locScaleFactor;
            startChar = String.fromCharCode(parseInt(dict["firstChar"], 10));
        } else {
            textureFilename = charMapFile;
            width = itemWidth || 0;
            height = itemHeight || 0;
            startChar = startCharMap || " ";
        }

        var texture: any;
        if (charMapFile) {
            self._fntFile = "dummy_fnt_file:" + textureFilename;
            var spriteFrameBaseName = textureFilename;
            var spriteFrame = spriteFrameCache.getSpriteFrame(spriteFrameBaseName) || spriteFrameCache.getSpriteFrame(path.basename(spriteFrameBaseName));
            if(spriteFrame) {
                texture = spriteFrame.getTexture();
                this._spriteFrame = spriteFrame;
            } else {
                texture = textureCache.addImage(textureFilename);
            }

            var newConf = this._createFntConfig(texture, width, height, startChar);
            newConf.atlasName = textureFilename;
            self._config = newConf;

            var locIsLoaded = texture.isLoaded();
            self._textureLoaded = locIsLoaded;
            if (!locIsLoaded) {
                texture.addEventListener("load", function (this: any, sender: any) {
                    var self1 = this;
                    self1._textureLoaded = true;
                    //reset the LabelBMFont
                    self1.initWithTexture(sender, self1._initialString.length);
                    self1.setString(self1._initialString, true);
                    self1.dispatchEvent("load");
                }, self);
            }
        } else {
            texture = new Texture2D();
            var image = new Image();
            texture.initWithElement(image);
            self._textureLoaded = false;
        }

        if (self.initWithTexture(texture, theString.length)) {
            self._alignment = TEXT_ALIGNMENT_LEFT;
            self._imageOffset = p(0, 0);
            self._width = -1;

            self._realOpacity = 255;
            self._realColor = color(255, 255, 255, 255);

            self._contentSize.width = 0;
            self._contentSize.height = 0;

            self.setString(theString, true);
            return true;
        }
        return false;
    },

    setFntFile: function () {
        warn("setFntFile doesn't support with LabelAtlas.");
    }

});

/**
 * <p>
 *     Please use new LabelAtlas instead. <br />
 *     Create a label atlas. <br />
 *     It accepts two groups of parameters:                                                            <br/>
 *         a) string, fntFile                                                                               <br/>
 *         b) label, textureFilename, width, height, startChar                                              <br/>
 * </p>
 * @deprecated since v3.0 please use new LabelAtlas
 * @param strText - * @param charMapFile - charMapFile or fntFile
 * @param {Number} [itemWidth=0]
 * @param {Number} [itemHeight=0]
 * @param {Number} [startCharMap=""]
 * @returns {LabelAtlas} returns the LabelAtlas object on success
 */
LabelAtlas.create = function (strText: any, charMapFile: any, itemWidth: any, itemHeight: any, startCharMap: any) {
    return new LabelAtlas(strText, charMapFile, itemWidth, itemHeight, startCharMap);
};

