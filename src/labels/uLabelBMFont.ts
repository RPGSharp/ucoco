import { rect as _uRect } from '../core/cocoa/uGeometry.js'
import { p } from '../core/cocoa/uGeometry.js'
import { onLoaderReady } from '../RuntimeState.js'
export let LabelBMFont: any
export let FntFrameCache: any
import { SpriteBatchNode } from '../core/sprites/uSpriteBatchNode.js'
import { TEXT_ALIGNMENT_CENTER } from '../core/platform/uTypes.js'
import { _renderType } from '../components/uBoot.js'
import { game } from '../components/uBoot.js'
import { log } from '../components/uDebugger.js'
import { path } from '../components/uBoot.js'
import { spriteFrameCache } from '../core/sprites/uSpriteFrameCache.js'
import { textureCache } from '../core/textures/uTextureCache.js'
import { Texture2D } from '../core/textures/uTexture2D.js'
import { TEXT_ALIGNMENT_LEFT } from '../core/platform/uTypes.js'
import { color } from '../core/platform/uTypes.js'
import { size } from '../core/cocoa/uGeometry.js'
import { rectPixelsToPoints } from '../core/platform/uMacro.js'
import { Sprite } from '../core/sprites/uSprite.js'
import { contentScaleFactor } from '../core/platform/uMacro.js'
import { pointPixelsToPoints } from '../core/platform/uMacro.js'
import { sizePixelsToPoints } from '../core/platform/uMacro.js'
import { LabelTTF } from '../core/labelttf/uLabelTTF.js'
import { TEXT_ALIGNMENT_RIGHT } from '../core/platform/uTypes.js'
import { Node } from '../core/base-nodes/uNode.js'
import { EventHelper } from '../core/event-manager/uEventHelper.js'
import { defineGetterSetter } from '../core/platform/uClass.js'
import { configuration } from '../core/uConfiguration.js'
import { loader } from '../components/uBoot.js'
/**
 * <p>LabelBMFont is a subclass of SpriteBatchNode.</p>
 *
 * <p>Features:<br/>
 * <ul><li>- Treats each character like a Sprite. This means that each individual character can be:</li>
 * <li>- rotated</li>
 * <li>- scaled</li>
 * <li>- translated</li>
 * <li>- tinted</li>
 * <li>- change the opacity</li>
 * <li>- It can be used as part of a menu item.</li>
 * <li>- anchorPoint can be used to align the "label"</li>
 * <li>- Supports AngelCode text format</li></ul></p>
 *
 * <p>Limitations:<br/>
 * - All inner characters are using an anchorPoint of (0.5, 0.5) and it is not recommend to change it
 * because it might affect the rendering</p>
 *
 * <p>LabelBMFont implements the protocol LabelProtocol, like Label and LabelAtlas.<br/>
 * LabelBMFont has the flexibility of Label, the speed of LabelAtlas and all the features of Sprite.<br/>
 * If in doubt, use LabelBMFont instead of LabelAtlas / Label.</p>
 *
 * <p>Supported editors:<br/>
 * http://glyphdesigner.71squared.com/ (Commercial, Mac OS X)<br/>
 * http://www.n4te.com/hiero/hiero.jnlp (Free, Java)<br/>
 * http://slick.cokeandcode.com/demos/hiero.jnlp (Free, Java)<br/>
 * http://www.angelcode.com/products/bmfont/ (Free, Windows only)</p>
 * @class * @extends SpriteBatchNode
 *
 * @property string - - Content string of label
 * @property textAlign - - Horizontal Alignment of label, TEXT_ALIGNMENT_LEFT|TEXT_ALIGNMENT_CENTER|TEXT_ALIGNMENT_RIGHT
 * @property boundingWidth - - Width of the bounding box of label, the real content width is limited by boundingWidth
 *
 * @param str - * @param fntFile - * @param {Number} [width=-1]
 * @param {Number} [alignment=TEXT_ALIGNMENT_LEFT]
 * @param {Point} [imageOffset=p(0,0)]
 *
 * @example
 * // Example 01
 * var label1 = new LabelBMFont("Test case", "test.fnt");
 *
 * // Example 02
 * var label2 = new LabelBMFont("test case", "test.fnt", 200, TEXT_ALIGNMENT_LEFT);
 *
 * // Example 03
 * var label3 = new LabelBMFont("This is a \n test case", "test.fnt", 200, TEXT_ALIGNMENT_LEFT, p(0,0));
 */
LabelBMFont = SpriteBatchNode.extend(/** @lends LabelBMFont# */{
    //property string is Getter and Setter.
    //property textAlign is Getter and Setter.
    //property boundingWidth is Getter and Setter.
    _opacityModifyRGB: false,

    _string: "",
    _config: null,

    // name of fntFile
    _fntFile: "",

    // initial string without line breaks
    _initialString: "",

    // alignment of all lines
    _alignment: TEXT_ALIGNMENT_CENTER,

    // max width until a line break is added
    _width: -1,
    _lineBreakWithoutSpaces: false,
    _imageOffset: null,

    _textureLoaded: false,
    _className: "LabelBMFont",

    _createRenderCmd: function () {
        if (_renderType === game.RENDER_TYPE_WEBGL)
            return new LabelBMFont.WebGLRenderCmd(this);
        else
            return new LabelBMFont.CanvasRenderCmd(this);
    },

    _setString: function (newString: any, needUpdateLabel: any) {
        if (!needUpdateLabel) {
            this._string = newString;
        } else {
            this._initialString = newString;
        }

        var locChildren = this._children;
        if (locChildren) {
            for (var i = 0; i < locChildren.length; i++) {
                var selNode = locChildren[i];
                if (selNode)
                    selNode.setVisible(false);
            }
        }
        if (this._textureLoaded) {
            if(this._string && this._string.length > 0) {
                this.createFontChars();
            }
            if (needUpdateLabel)
                this.updateLabel();
        }
    },

    /**
     * Constructor function, override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function. <br />
     * creates a bitmap font atlas with an initial string and the FNT file.
     * @param str - * @param fntFile - * @param {Number} [width=-1]
     * @param {Number} [alignment=TEXT_ALIGNMENT_LEFT]
     * @param {Point} [imageOffset=p(0,0)]
     */
    ctor: function (str: any, fntFile: any, width: any, alignment: any, imageOffset: any) {
        SpriteBatchNode.prototype.ctor.call(this);
        this._imageOffset = p(0, 0);
        this._cascadeColorEnabled = true;
        this._cascadeOpacityEnabled = true;
        this.initWithString(str, fntFile, width, alignment, imageOffset);
    },

    /**
     * return  texture is loaded
     * @returns {boolean}
     */
    textureLoaded: function () {
        return this._textureLoaded;
    },

    /**
     * add texture loaded event listener. <br />
     * Will execute the callback in the loaded.
     * @param callback - * @param target - * @deprecated since 3.1, please use addEventListener instead
     */
    addLoadedEventListener: function (callback: any, target: any) {
        this.addEventListener("load", callback, target);
    },

    /**
     * Conforms to RGBAProtocol protocol.
     * @returns {Boolean}
     */
    isOpacityModifyRGB: function () {
        return this._opacityModifyRGB;
    },

    /**
     * Set whether to support RGBAProtocol protocol
     * @param opacityModifyRGB - */
    setOpacityModifyRGB: function (opacityModifyRGB: any) {
        this._opacityModifyRGB = opacityModifyRGB;
        var locChildren = this._children;
        if (locChildren) {
            for (var i = 0; i < locChildren.length; i++) {
                var node = locChildren[i];
                if (node)
                    node.opacityModifyRGB = this._opacityModifyRGB;
            }
        }
    },

    _changeTextureColor: function () {
        this._renderCmd._changeTextureColor();
    },

    /**
     * Initialization of the node, please do not call this function by yourself, you should pass the parameters to constructor to initialize it .
     */
    init: function () {
        return this.initWithString(null, null, null, null, null);
    },

    /**
     * init a bitmap font atlas with an initial string and the FNT file
     * @param str - * @param fntFile - * @param {Number} [width=-1]
     * @param {Number} [alignment=TEXT_ALIGNMENT_LEFT]
     * @param {Point} [imageOffset=p(0,0)]
     * @returns {Boolean}
     */
    initWithString: function (this: any, str: any, fntFile: any, width: any, alignment: any, imageOffset: any) {
        var self = this, theString = str || "";

        if (self._config)
            log("LabelBMFont.initWithString(): re-init is no longer supported");

        var texture: any;
        if (fntFile) {
            var newConf = loader.getRes(fntFile);
            if (!newConf) {
                newConf = FntFrameCache[fntFile] || FntFrameCache[path.basename(fntFile)];
                if(!newConf) {
                    log("LabelBMFont.initWithString(): Impossible to create font. Please check file");
                    return false;
                }
            }

            self._config = newConf;
            self._fntFile = fntFile;
            var spriteFrameBaseName = newConf.atlasName;
            var spriteFrame = spriteFrameCache.getSpriteFrame(spriteFrameBaseName) || spriteFrameCache.getSpriteFrame(path.basename(spriteFrameBaseName));
            if(spriteFrame) {
                texture = spriteFrame.getTexture();
                this._spriteFrame = spriteFrame;
            } else {
                texture = textureCache.addImage(newConf.atlasName);
            }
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
            self._alignment = alignment || TEXT_ALIGNMENT_LEFT;
            self._imageOffset = imageOffset || p(0, 0);
            self._width = (width === undefined) ? -1 : width;

            self._realOpacity = 255;
            self._realColor = color(255, 255, 255, 255);

            self._contentSize.width = 0;
            self._contentSize.height = 0;

            self.setAnchorPoint(0.5, 0.5);

            self.setString(theString, true);

            return true;
        }
        return false;
    },

    /**
     * updates the font chars based on the string to render
     */
    createFontChars: function () {
        var locStr = this._string;
        var stringLen = locStr ? locStr.length : 0;

        var self = this;
        var cmd = this._renderCmd;
        var locTexture = cmd._texture || this._texture;

        var nextFontPositionX = 0;

        var tmpSize = size(0, 0);

        var longestLine = 0;

        var quantityOfLines = 1;


        var i: any, locCfg = self._config, locKerningDict = locCfg.kerningDict,
            locCommonH = locCfg.commonHeight, locFontDict = locCfg.fontDefDictionary;
        for (i = 0; i < stringLen - 1; i++) {
            if (locStr.charCodeAt(i) === 10) quantityOfLines++;
        }

        var totalHeight = locCommonH * quantityOfLines;
        var nextFontPositionY = -(locCommonH - locCommonH * quantityOfLines);

        var prev = -1;
        var fontDef: any;
        for (i = 0; i < stringLen; i++) {
            var key = locStr.charCodeAt(i);
            if (key === 0) continue;

            if (key === 10) {
                //new line
                nextFontPositionX = 0;
                nextFontPositionY -= locCfg.commonHeight;
                continue;
            }

            var kerningAmount = locKerningDict[(prev << 16) | (key & 0xffff)] || 0;
            fontDef = locFontDict[key];
            if (!fontDef) {
                log("ucoco: LabelBMFont: character not found " + locStr[i]);

                fontDef = {
                    rect: {
                        x: 0,
                        y: 0,
                        width: 0,
                        height: 0
                    },
                    xOffset: 0,
                    yOffset: 0,
                    xAdvance: 0
                };
            }

            var rect = _uRect(fontDef.rect.x, fontDef.rect.y, fontDef.rect.width, fontDef.rect.height);
            rect = rectPixelsToPoints(rect);
            rect.x += self._imageOffset.x;
            rect.y += self._imageOffset.y;

            var isRotated = false;
            if(this._spriteFrame) {
                var textureWidth = locTexture.width;
                var spriteFrameRect = this._spriteFrame._rect;
                if(!this._spriteFrame._rotated) {
                    rect.x = rect.x + spriteFrameRect.x;
                    rect.y = rect.y + spriteFrameRect.y;
                } else {
                    isRotated = true;
                    var originalX = rect.x;
                    rect.x = rect.y + spriteFrameRect.x;
                    rect.y = originalX + spriteFrameRect.y;
                }
            }

            var fontChar = self.getChildByTag(i);

            if (!fontChar) {
                fontChar = new Sprite();
                fontChar.initWithTexture(locTexture, rect, isRotated);
                fontChar._newTextureWhenChangeColor = true;
                this.addChild(fontChar, 0, i);
            } else {
                cmd._updateCharTexture(fontChar, rect, key, isRotated);
            }

            // Apply label properties
            fontChar.opacityModifyRGB = this._opacityModifyRGB;
            cmd._updateCharColorAndOpacity(fontChar);

            var yOffset = locCfg.commonHeight - fontDef.yOffset;
            var fontPos = p(nextFontPositionX + fontDef.xOffset + fontDef.rect.width * 0.5 + kerningAmount,
                nextFontPositionY + yOffset - rect.height * 0.5 * contentScaleFactor());
            fontChar.setPosition(pointPixelsToPoints(fontPos));

            // update kerning
            nextFontPositionX += fontDef.xAdvance + kerningAmount;
            prev = key;

            if (longestLine < nextFontPositionX)
                longestLine = nextFontPositionX;
        }

        //If the last character processed has an xAdvance which is less that the width of the characters image, then we need
        // to adjust the width of the string to take this into account, or the character will overlap the end of the bounding box
        if (fontDef && fontDef.xAdvance < fontDef.rect.width)
            tmpSize.width = longestLine - fontDef.xAdvance + fontDef.rect.width;
        else
            tmpSize.width = longestLine;
        tmpSize.height = totalHeight;
        self.setContentSize(sizePixelsToPoints(tmpSize));
    },

    /**
     * Update String. <br />
     * Only update this label display string.
     * @param fromUpdate - */
    updateString: function (fromUpdate: any) {
        var self = this;
        var locChildren = self._children;
        if (locChildren) {
            var length = locChildren.length;
            for (var i = 0, li = length; i < li; i++) {
                var node = locChildren[i];
                if (node) node.visible = false;
            }
        }
        if (self._config) {
            if(self._string && self._string.length > 0) {
                self.createFontChars();
            }
        }

        if (!fromUpdate)
            self.updateLabel();
    },

    /**
     * Gets the text of this label
     * @returns {String}
     */
    getString: function () {
        return this._initialString;
    },

    /**
     * Set the text
     * @param newString - * @param needUpdateLabel - */
    setString: function (newString: any, needUpdateLabel: any) {
        newString = String(newString);
        if (needUpdateLabel === undefined)
            needUpdateLabel = true;
        if (newString === undefined || typeof newString !== 'string')
            newString = newString + "";

        this._initialString = newString;
        this._setString(newString, needUpdateLabel);
    },

    _setStringForSetter: function (newString: any) {
        this.setString(newString, false);
    },

    /**
     * Set the text. <br />
     * Change this Label display string.
     * @deprecated since v3.0 please use .setString
     * @param label
     */
    setCString: function (label: any) {
        this.setString(label, true);
    },

    // calc the text all with in a line
    _getCharsWidth: function (startIndex: any, endIndex: any) {
        if (endIndex <= 0) {
            return 0;
        }
        var curTextFirstSprite = this.getChildByTag(startIndex);
        var curTextLastSprite = this.getChildByTag(startIndex + endIndex);
        return this._getLetterPosXLeft(curTextLastSprite) - this._getLetterPosXLeft(curTextFirstSprite);
    },

    _checkWarp: function (strArr: any, i: any, maxWidth: any, initStringWrapNum: any) {
        var self = this;
        var text = strArr[i];
        var curLength = 0;
        for (var strArrIndex = 0; strArrIndex < i; strArrIndex++) {
            curLength += strArr[strArrIndex].length;
        }

        curLength = curLength + i - initStringWrapNum; // add the wrap line num

        var allWidth = self._getCharsWidth(curLength, strArr[i].length - 1);

        if (allWidth > maxWidth && text.length > 1) {
            var fuzzyLen = text.length * ( maxWidth / allWidth ) | 0;
            var tmpText = text.substr(fuzzyLen);
            var width = allWidth - this._getCharsWidth(curLength + fuzzyLen, tmpText.length - 1);
            var sLine: any;
            var pushNum = 0;

            //Increased while cycle maximum ceiling. default 100 time
            var checkWhile = 0;

            //Exceeded the size
            while (width > maxWidth && checkWhile++ < 100) {
                fuzzyLen *= maxWidth / width;
                fuzzyLen = fuzzyLen | 0;
                tmpText = text.substr(fuzzyLen);
                width = allWidth - this._getCharsWidth(curLength + fuzzyLen, tmpText.length - 1);
            }

            checkWhile = 0;

            //Find the truncation point
            while (width < maxWidth && checkWhile++ < 100) {
                if (tmpText) {
                    var exec = LabelTTF._wordRex.exec(tmpText);
                    pushNum = exec ? exec[0].length : 1;
                    sLine = tmpText;
                }
                if (self._lineBreakWithoutSpaces) {
                    pushNum = 0;
                }
                fuzzyLen = fuzzyLen + pushNum;
                tmpText = text.substr(fuzzyLen);
                width = allWidth - this._getCharsWidth(curLength + fuzzyLen, tmpText.length - 1);
            }

            fuzzyLen -= pushNum;
            if (fuzzyLen === 0) {
                fuzzyLen = 1;
                sLine = sLine.substr(1);
            }

            var sText = text.substr(0, fuzzyLen), result: any;

            //symbol in the first
            if (LabelTTF.wrapInspection) {
                if (LabelTTF._symbolRex.test(sLine || tmpText)) {
                    result = LabelTTF._lastWordRex.exec(sText);
                    pushNum = result ? result[0].length : 0;
                    if (self._lineBreakWithoutSpaces) {
                        pushNum = 0;
                    }
                    fuzzyLen -= pushNum;

                    sLine = text.substr(fuzzyLen);
                    sText = text.substr(0, fuzzyLen);
                }
            }

            //To judge whether a English words are truncated
            if (LabelTTF._firsrEnglish.test(sLine)) {
                result = LabelTTF._lastEnglish.exec(sText);
                if (result && sText !== result[0]) {
                    pushNum = result[0].length;
                    if (self._lineBreakWithoutSpaces) {
                        pushNum = 0;
                    }
                    fuzzyLen -= pushNum;
                    sLine = text.substr(fuzzyLen);
                    sText = text.substr(0, fuzzyLen);
                }
            }
            strArr[i] = sLine || tmpText;
            strArr.splice(i, 0, sText);
        }
    },

    /**
     * Update Label. <br />
     * Update this Label display string and more...
     */
    updateLabel: function () {
        var self = this;
        self.string = self._initialString;

        var i: any, j: any, characterSprite: any;
        // process string
        // Step 1: Make multiline
        if (self._width > 0) {
            var stringArr = self.string.split('\n');
            var wrapString = "";
            var newWrapNum = 0;
            var oldArrLength = 0;
            for (i = 0; i < stringArr.length; i++) {
                oldArrLength = stringArr.length;
                this._checkWarp(stringArr, i, self._width * this._scaleX, newWrapNum);
                if (oldArrLength < stringArr.length) {
                    newWrapNum++;
                }
                if (i > 0) {
                    wrapString += "\n";
                }
                wrapString += stringArr[i];
            }
            wrapString = wrapString + String.fromCharCode(0);
            self._setString(wrapString, false);
        }
        // Step 2: Make alignment
        if (self._alignment !== TEXT_ALIGNMENT_LEFT) {
            i = 0;

            var lineNumber = 0;
            var strlen = self._string.length;
            var last_line: any = [];

            for (var ctr = 0; ctr < strlen; ctr++) {
                if (self._string[ctr].charCodeAt(0) === 10 || self._string[ctr].charCodeAt(0) === 0) {
                    var lineWidth = 0;
                    var line_length = last_line.length;
                    // if last line is empty we must just increase lineNumber and work with next line
                    if (line_length === 0) {
                        lineNumber++;
                        continue;
                    }
                    var index = i + line_length - 1 + lineNumber;
                    if (index < 0) continue;

                    var lastChar = self.getChildByTag(index);
                    if (lastChar == null)
                        continue;
                    lineWidth = lastChar.getPositionX() + lastChar._getWidth() / 2;

                    var shift = 0;
                    switch (self._alignment) {
                        case TEXT_ALIGNMENT_CENTER:
                            shift = self.width / 2 - lineWidth / 2;
                            break;
                        case TEXT_ALIGNMENT_RIGHT:
                            shift = self.width - lineWidth;
                            break;
                        default:
                            break;
                    }

                    if (shift !== 0) {
                        for (j = 0; j < line_length; j++) {
                            index = i + j + lineNumber;
                            if (index < 0) continue;
                            characterSprite = self.getChildByTag(index);
                            if (characterSprite)
                                characterSprite.x += shift;
                        }
                    }

                    i += line_length;
                    lineNumber++;

                    last_line.length = 0;
                    continue;
                }
                last_line.push(self._string[i]);
            }
        }
    },

    /**
     * Set text alignment.
     * @param alignment - */
    setAlignment: function (alignment: any) {
        this._alignment = alignment;
        this.updateLabel();
    },

    _getAlignment: function () {
        return this._alignment;
    },

    /**
     * Set the bounding width. <br />
     * max with display width. The exceeding string will be wrapping.
     * @param width - */
    setBoundingWidth: function (width: any) {
        this._width = width;
        this.updateLabel();
    },

    _getBoundingWidth: function () {
        return this._width;
    },

    /**
     * Set the param to change English word warp according to whether the space. <br />
     * default is false.
     * @param breakWithoutSpace - */
    setLineBreakWithoutSpace: function (breakWithoutSpace: any) {
        this._lineBreakWithoutSpaces = breakWithoutSpace;
        this.updateLabel();
    },

    /**
     * Set scale. <br />
     * Input a number, will be decrease or increase the font size. <br />
     * @param scale - * @param {Number} [scaleY=null] default is scale
     */
    setScale: function (scale: any, scaleY: any) {
        Node.prototype.setScale.call(this, scale, scaleY);
        this.updateLabel();
    },

    /**
     * Set scale of x. <br />
     * Input a number, will be decrease or increase the font size. <br />
     * Horizontal scale.
     * @param scaleX - */
    setScaleX: function (scaleX: any) {
        Node.prototype.setScaleX.call(this, scaleX);
        this.updateLabel();
    },

    /**
     * Set scale of x. <br />
     * Input a number, will be decrease or increase the font size. <br />
     * Longitudinal scale.
     * @param scaleY - */
    setScaleY: function (scaleY: any) {
        Node.prototype.setScaleY.call(this, scaleY);
        this.updateLabel();
    },

    /**
     * set fnt file path. <br />
     * Change the fnt file path.
     * @param fntFile - */
    setFntFile: function (this: any, fntFile: any) {
        var self = this;
        if (fntFile != null && fntFile !== self._fntFile) {
            var newConf = loader.getRes(fntFile);

            if (!newConf) {
                log("LabelBMFont.setFntFile() : Impossible to create font. Please check file");
                return;
            }

            self._fntFile = fntFile;
            self._config = newConf;

            var texture = textureCache.addImage(newConf.atlasName);
            var locIsLoaded = texture.isLoaded();
            self._textureLoaded = locIsLoaded;
            if (!locIsLoaded) {
                texture.addEventListener("load", function (this: any, sender: any) {
                    var self1 = this;
                    self1._textureLoaded = true;
                    self1.setTexture(sender);
                    if(self1._string && self1._string.length > 0) {
                        self1.createFontChars();
                    }

                    self1._changeTextureColor();
                    self1.updateLabel();

                    self1.dispatchEvent("load");
                }, self);
            } else {
                self.setTexture(texture);
                if(self._string && self._string.length > 0) {
                    self.createFontChars();
                }
            }
        }
    },

    /**
     * Return the fnt file path.
     * @returns {String}
     */
    getFntFile: function () {
        return this._fntFile;
    },

    setTexture: function (texture: any) {
        this._texture = texture;
        this._renderCmd.setTexture(texture);
    },

    /**
     * Set the AnchorPoint of the labelBMFont. <br />
     * In order to change the location of label.
     * @override
     * @param point - The anchor point of labelBMFont or The anchor point.x of labelBMFont.
     * @param {Number} [y] The anchor point.y of labelBMFont.
     */
    setAnchorPoint: function (point: any, y: any) {
        Node.prototype.setAnchorPoint.call(this, point, y);
        this.updateLabel();
    },

    _setAnchorX: function (x: any) {
        Node.prototype._setAnchorX.call(this, x);
        this.updateLabel();
    },

    _setAnchorY: function (y: any) {
        Node.prototype._setAnchorY.call(this, y);
        this.updateLabel();
    },

    _atlasNameFromFntFile: function (fntFile: any) {
    },

    _kerningAmountForFirst: function (first: any, second: any) {
        var ret = 0;
        var key = (first << 16) | (second & 0xffff);
        if (this._configuration.kerningDictionary) {
            var element = this._configuration.kerningDictionary[key.toString()];
            if (element)
                ret = element.amount;
        }
        return ret;
    },

    _getLetterPosXLeft: function (sp: any) {
        return sp.getPositionX() * this._scaleX - (sp._getWidth() * this._scaleX * sp._getAnchorX());
    },

    _getLetterPosXRight: function (sp: any) {
        return sp.getPositionX() * this._scaleX + (sp._getWidth() * this._scaleX * sp._getAnchorX());
    },

    //Checking whether the character is a whitespace
    _isspace_unicode: function (ch: any) {
        ch = ch.charCodeAt(0);
        return ((ch >= 9 && ch <= 13) || ch === 32 || ch === 133 || ch === 160 || ch === 5760
        || (ch >= 8192 && ch <= 8202) || ch === 8232 || ch === 8233 || ch === 8239
        || ch === 8287 || ch === 12288);
    },

    _utf8_trim_ws: function (str: any) {
        var len = str.length;

        if (len <= 0)
            return;

        var last_index = len - 1;

        // Only start trimming if the last character is whitespace..
        if (this._isspace_unicode(str[last_index])) {
            for (var i = last_index - 1; i >= 0; --i) {
                if (this._isspace_unicode(str[i])) {
                    last_index = i;
                }
                else {
                    break;
                }
            }
            this._utf8_trim_from(str, last_index);
        }
    },

    //Trims str st str=[0, index) after the operation.
    //Return value: the trimmed string.
    _utf8_trim_from: function (str: any, index: any) {
        var len = str.length;
        if (index >= len || index < 0)
            return;
        str.splice(index, len);
    }
});

(function () {
    var p = LabelBMFont.prototype;
    EventHelper.prototype.apply(p);

    /** @expose */
    p.string;
    defineGetterSetter(p, "string", p.getString, p._setStringForSetter);
    /** @expose */
    p.boundingWidth;
    defineGetterSetter(p, "boundingWidth", p._getBoundingWidth, p.setBoundingWidth);
    /** @expose */
    p.textAlign;
    defineGetterSetter(p, "textAlign", p._getAlignment, p.setAlignment);

    // Override properties
    defineGetterSetter(p, "texture", p.getTexture, p.setTexture);
})();

/**
 * creates a bitmap font atlas with an initial string and the FNT file
 * @deprecated since v3.0 please use new LabelBMFont
 * @param str - * @param fntFile - * @param {Number} [width=-1]
 * @param {Number} [alignment=TEXT_ALIGNMENT_LEFT]
 * @param {Point} [imageOffset=p(0,0)]
 * @returns {LabelBMFont|Null}
 */
LabelBMFont.create = function (str: any, fntFile: any, width: any, alignment: any, imageOffset: any) {
    return new LabelBMFont(str, fntFile, width, alignment, imageOffset);
};

FntFrameCache = {};

var _fntLoader = {
    FNT_HEAD: /fntframes [^\n]*(\n|$)/gi,
    FNT_FRAME_NAME: /fntframe [^\n]*(\n|$)/gi,
    INFO_EXP: /info [^\n]*(\n|$)/gi,
    COMMON_EXP: /common [^\n]*(\n|$)/gi,
    PAGE_EXP: /page [^\n]*(\n|$)/gi,
    CHAR_EXP: /char [^\n]*(\n|$)/gi,
    KERNING_EXP: /kerning [^\n]*(\n|$)/gi,
    ITEM_EXP: /\w+=[^ \r\n]+/gi,
    INT_EXP: /^[\-]?\d+$/,

    _parseStrToObj: function (str: any) {
        var arr = str.match(this.ITEM_EXP);
        var obj: any = {};
        if (arr) {
            for (var i = 0, li = arr.length; i < li; i++) {
                var tempStr = arr[i];
                var index = tempStr.indexOf("=");
                var key = tempStr.substring(0, index);
                var value = tempStr.substring(index + 1);
                if (value.match(this.INT_EXP)) value = parseInt(value);
                else if (value[0] === '"') value = value.substring(1, value.length - 1);
                obj[key] = value;
            }
        }
        return obj;
    },

    _parseFntContent: function (fnt: any, fntStr: any, url: any, useAtlas: any) {
        var self = this;
        //common
        var commonObj = self._parseStrToObj(fntStr.match(self.COMMON_EXP)[0]);
        fnt.commonHeight = commonObj["lineHeight"];
        if (_renderType === game.RENDER_TYPE_WEBGL) {
            var texSize = configuration.getMaxTextureSize();
            if (commonObj["scaleW"] > texSize.width || commonObj["scaleH"] > texSize.height)
                log("LabelBMFont._parseCommonArguments(): page can't be larger than supported");
        }
        if (commonObj["pages"] !== 1) log("LabelBMFont._parseCommonArguments(): only supports 1 page");

        //page
        var pageObj = self._parseStrToObj(fntStr.match(self.PAGE_EXP)[0]);
        if (pageObj["id"] !== 0) log("LabelBMFont._parseImageFileName() : file could not be found");
        if(!useAtlas) {
            fnt.atlasName = path.changeBasename(url, pageObj["file"]);
        } else {
            fnt.atlasName = path.join(path.dirname(useAtlas.path) + pageObj["file"]);
        }

        //char
        var charLines = fntStr.match(self.CHAR_EXP);
        var fontDefDictionary: any = fnt.fontDefDictionary = {};
        for (var i = 0, li = charLines.length; i < li; i++) {
            var charObj = self._parseStrToObj(charLines[i]);
            var charId = charObj["id"];
            fontDefDictionary[charId] = {
                rect: {x: charObj["x"], y: charObj["y"], width: charObj["width"], height: charObj["height"]},
                xOffset: charObj["xoffset"],
                yOffset: charObj["yoffset"],
                xAdvance: charObj["xadvance"]
            };
        }

        //kerning
        var kerningDict: any = fnt.kerningDict = {};
        var kerningLines = fntStr.match(self.KERNING_EXP);
        if (kerningLines) {
            for (var i = 0, li = kerningLines.length; i < li; i++) {
                var kerningObj = self._parseStrToObj(kerningLines[i]);
                kerningDict[(kerningObj["first"] << 16) | (kerningObj["second"] & 0xffff)] = kerningObj["amount"];
            }
        }

        return fnt;
    },

    /**
     * Parse Fnt string.
     * @param fntStr
     * @param url
     * @returns {{}}
     */
    parseFnt: function (fntStr: any, url: any) {
        var self = this, fnt: any = {};
        var headString = fntStr.match(self.FNT_HEAD);
        if(headString) {
            var headObj = self._parseStrToObj(headString[0]);
            if(headObj && headObj.count) {
                fntStr = fntStr.substr(headString[0].length);
                var fntFrames = fntStr.split("----");
                for(var i = 0; i < headObj.count; ++i) {
                    var contentString = fntFrames[i];
                    var frameNameStr = contentString.match(self.FNT_FRAME_NAME);
                    if(frameNameStr) {
                        var frameName = self._parseStrToObj(frameNameStr[0]);
                        if(frameName && frameName.name) {
                            fnt = {};
                            var realFntPathKey = path.join(path.dirname(url), frameName.name);
                            FntFrameCache[realFntPathKey] = this._parseFntContent(fnt, contentString.substr(frameNameStr[0].length), url, {path: frameName.name});
                        }
                    }
                }
            }
        } else {
            fnt = this._parseFntContent(fnt, fntStr, url, undefined);
        }
        return fnt;
    },

    /**
     * load the fnt
     * @param realUrl
     * @param url
     * @param res
     * @param cb
     */
    load: function (realUrl: any, url: any, res: any, cb: any) {
        var self = this;
        loader.loadTxt(realUrl, function (err: any, txt: any) {
            if (err) return cb(err);
            cb(null, self.parseFnt(txt, url));
        });
    }
};
onLoaderReady(function (loader: any) {
loader.register(["fnt"], _fntLoader);
})
