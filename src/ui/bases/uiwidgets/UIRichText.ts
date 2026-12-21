import { FontDefinition } from '../../../core/platform/uTypes.js'
import { rect } from '../../../core/cocoa/uGeometry.js'
import { TEXT_ALIGNMENT_LEFT } from '../../../core/platform/uTypes.js'
import { VERTICAL_TEXT_ALIGNMENT_TOP } from '../../../core/platform/uTypes.js'
import { Node } from '../../../core/base-nodes/uNode.js'
import { isNumber } from '../../../components/uBoot.js'
import { arrayRemoveObject } from '../../../core/platform/uMacro.js'
import { LabelTTF } from '../../../core/labelttf/uLabelTTF.js'
import { Sprite } from '../../../core/sprites/uSprite.js'
import { p } from '../../../core/cocoa/uGeometry.js'
import { TEXT_ALIGNMENT_RIGHT } from '../../../core/platform/uTypes.js'
import { TEXT_ALIGNMENT_CENTER } from '../../../core/platform/uTypes.js'
import { VERTICAL_TEXT_ALIGNMENT_BOTTOM } from '../../../core/platform/uTypes.js'
import { VERTICAL_TEXT_ALIGNMENT_CENTER } from '../../../core/platform/uTypes.js'
import { uUI } from '../system/CocosGUI.js'
/**
 * uUI.RichElement is the base class of RichElementText, RichElementImage etc. It has type, tag, color and opacity attributes.
 * @class * @extends uUI.Class
 */
uUI.RichElement = uUI.Class.extend(/** @lends uUI.RichElement# */{
    _type: 0,
    _tag: 0,
    _color: null,
    _opacity: 0,
    /**
     * Constructor of uUI.RichElement
     */
    ctor: function (tag: any, color: any, opacity: any) {
        this._type = 0;
        this._tag = tag || 0;
        this._color = color(255, 255, 255, 255);
        if (color) {
            this._color.r = color.r;
            this._color.g = color.g;
            this._color.b = color.b;
        }
        this._opacity = opacity || 0;
        if (opacity === undefined) {
            this._color.a = color.a;
        }
        else {
            this._color.a = opacity;
        }
    }
});

/**
 * The text element for RichText, it has text, fontName, fontSize attributes.
 * @class * @extends uUI.RichElement
 */
uUI.RichElementText = uUI.RichElement.extend(/** @lends uUI.RichElementText# */{
    _text: "",
    _fontName: "",
    _fontSize: 0,
    /** @type FontDefinition */
    _fontDefinition: null,
    /**
     * Usage Example using FontDefinition:
     *
     * var rtEl  = new uUI.RichElementText("tag", new FontDefinition({
     *                              fillStyle: color.BLACK,
     *                              fontName: "Arial",
     *                              fontSize: 12,
     *                              fontWeight: "bold",
     *                              fontStyle: "normal",
     *                              lineHeight: 14
     *                          }), 255, "Some Text");
     *
     * Constructor of uUI.RichElementText
     * @param tag - * @param colorOrFontDef - * @param opacity - * @param text - * @param fontName - * @param fontSize - */
    ctor: function (tag: any, colorOrFontDef: any, opacity: any, text: any, fontName: any, fontSize: any) {
        var color = colorOrFontDef;
        if (colorOrFontDef && colorOrFontDef instanceof FontDefinition) {
            color = colorOrFontDef.fillStyle;
            fontName = colorOrFontDef.fontName;
            fontSize = colorOrFontDef.fontSize;
            this._fontDefinition = colorOrFontDef;
        }
        uUI.RichElement.prototype.ctor.call(this, tag, color, opacity);
        this._type = uUI.RichElement.TEXT;
        this._text = text;
        this._fontName = fontName;
        this._fontSize = fontSize;
    }
});

/**
 * Create a richElementText
 * @deprecated since v3.0, please use new uUI.RichElementText() instead.
 * @param tag - * @param color - * @param opacity - * @param text - * @param fontName - * @param fontSize - * @returns {uUI.RichElementText}
 */
uUI.RichElementText.create = function (tag: any, color: any, opacity: any, text: any, fontName: any, fontSize: any) {
    return new uUI.RichElementText(tag, color, opacity, text, fontName, fontSize);
};

/**
 * The image element for RichText, it has filePath, textureRect, textureType attributes.
 * @class * @extends uUI.RichElement
 */
uUI.RichElementImage = uUI.RichElement.extend(/** @lends uUI.RichElementImage# */{
    _filePath: "",
    _textureRect: null,
    _textureType: 0,

    /**
     * Constructor of uUI.RichElementImage
     * @param tag - * @param color - * @param opacity - * @param filePath - */
    ctor: function (tag: any, color: any, opacity: any, filePath: any) {
        uUI.RichElement.prototype.ctor.call(this, tag, color, opacity);
        this._type = uUI.RichElement.IMAGE;
        this._filePath = filePath || "";
        this._textureRect = rect(0, 0, 0, 0);
        this._textureType = 0;
    }
});

/**
 * Create a richElementImage
 * @deprecated since v3.0, please use new uUI.RichElementImage() instead.
 * @param tag - * @param color - * @param opacity - * @param filePath - * @returns {uUI.RichElementImage}
 */
uUI.RichElementImage.create = function (tag: any, color: any, opacity: any, filePath: any) {
    return new uUI.RichElementImage(tag, color, opacity, filePath);
};

/**
 * The custom node element for RichText.
 * @class * @extends uUI.RichElement
 */
uUI.RichElementCustomNode = uUI.RichElement.extend(/** @lends uUI.RichElementCustomNode# */{
    _customNode: null,

    /**
     * Constructor of uUI.RichElementCustomNode
     * @param tag - * @param color - * @param opacity - * @param customNode - */
    ctor: function (tag: any, color: any, opacity: any, customNode: any) {
        uUI.RichElement.prototype.ctor.call(this, tag, color, opacity);
        this._type = uUI.RichElement.CUSTOM;
        this._customNode = customNode || null;
    }
});

/**
 * Create a richElementCustomNode
 * @deprecated since v3.0, please use new uUI.RichElementCustomNode() instead.
 * @param tag - * @param color - * @param opacity - * @param customNode - * @returns {uUI.RichElementCustomNode}
 */
uUI.RichElementCustomNode.create = function (tag: any, color: any, opacity: any, customNode: any) {
    return new uUI.RichElementCustomNode(tag, color, opacity, customNode);
};

/**
 * The rich text control of Cocos UI. It receives text, image, and custom node as its children to display.
 * @class * @extends uUI.Widget
 */
uUI.RichText = uUI.Widget.extend(/** @lends uUI.RichText# */{
    _formatTextDirty: false,
    _richElements: null,
    _elementRenders: null,
    _leftSpaceWidth: 0,
    _verticalSpace: 0,
    _elementRenderersContainer: null,
    _lineBreakOnSpace: false,
    _textHorizontalAlignment: null,
    _textVerticalAlignment: null,

    /**
     * create a rich text
     * Constructor of uUI.RichText. override it to extend the construction behavior, remember to call "this._super()" in the extended "ctor" function.
     * @example
     * var uiRichText = new uUI.RichTex();
     */
    ctor: function () {
        uUI.Widget.prototype.ctor.call(this);
        this._formatTextDirty = false;
        this._richElements = [];
        this._elementRenders = [];
        this._leftSpaceWidth = 0;
        this._verticalSpace = 0;
        this._textHorizontalAlignment = TEXT_ALIGNMENT_LEFT;
        this._textVerticalAlignment = VERTICAL_TEXT_ALIGNMENT_TOP;
    },

    _initRenderer: function () {
        this._elementRenderersContainer = new Node();
        this._elementRenderersContainer.setAnchorPoint(0.5, 0.5);
        this.addProtectedChild(this._elementRenderersContainer, 0, -1);
    },

    /**
     * Insert a element
     * @param element - * @param index - */
    insertElement: function (element: any, index: any) {
        this._richElements.splice(index, 0, element);
        this._formatTextDirty = true;
    },

    /**
     * Push a element
     * @param element - */
    pushBackElement: function (element: any) {
        this._richElements.push(element);
        this._formatTextDirty = true;
    },

    /**
     * Remove element
     * @param element - */
    removeElement: function (element: any) {
        if (isNumber(element))
            this._richElements.splice(element, 1);
        else
            arrayRemoveObject(this._richElements, element);
        this._formatTextDirty = true;
    },

    /**
     * Formats the richText's content.
     */
    formatText: function () {
        if (this._formatTextDirty) {
            this._elementRenderersContainer.removeAllChildren();
            this._elementRenders.length = 0;
            var i: any, element: any, locRichElements = this._richElements;
            if (this._ignoreSize) {
                this._addNewLine();
                for (i = 0; i < locRichElements.length; i++) {
                    element = locRichElements[i];
                    var elementRenderer = null;
                    switch (element._type) {
                        case uUI.RichElement.TEXT:
                            if (element._fontDefinition)
                                elementRenderer = new LabelTTF(element._text, element._fontDefinition);
                            else //todo: There may be ambiguous
                                elementRenderer = new LabelTTF(element._text, element._fontName, element._fontSize);
                            break;
                        case uUI.RichElement.IMAGE:
                            elementRenderer = new Sprite(element._filePath);
                            break;
                        case uUI.RichElement.CUSTOM:
                            elementRenderer = element._customNode;
                            break;
                        default:
                            break;
                    }
                    elementRenderer.setColor(element._color);
                    elementRenderer.setOpacity(element._color.a);
                    this._pushToContainer(elementRenderer);
                }
            } else {
                this._addNewLine();
                for (i = 0; i < locRichElements.length; i++) {
                    element = locRichElements[i];
                    switch (element._type) {
                        case uUI.RichElement.TEXT:
                            if (element._fontDefinition)
                                this._handleTextRenderer(element._text, element._fontDefinition, element._fontDefinition.fontSize, element._fontDefinition.fillStyle);
                            else
                                this._handleTextRenderer(element._text, element._fontName, element._fontSize, element._color);
                            break;
                        case uUI.RichElement.IMAGE:
                            this._handleImageRenderer(element._filePath, element._color, element._color.a);
                            break;
                        case uUI.RichElement.CUSTOM:
                            this._handleCustomRenderer(element._customNode);
                            break;
                        default:
                            break;
                    }
                }
            }
            this.formatRenderers();
            this._formatTextDirty = false;
        }
    },
    /**
     * Prepare the child LabelTTF based on line breaking
     * @param text - * @param fontNameOrFontDef - * @param fontSize - * @param color - * @private
     */
    _handleTextRenderer: function (text: any, fontNameOrFontDef: any, fontSize: any, color: any) {
        if (text === "")
            return;

        if (text === "\n") { //Force Line Breaking
            this._addNewLine();
            return;
        }

        var textRenderer = fontNameOrFontDef instanceof FontDefinition ? new LabelTTF(text, fontNameOrFontDef) : new LabelTTF(text, fontNameOrFontDef, fontSize);
        var textRendererWidth = textRenderer.getContentSize().width;
        this._leftSpaceWidth -= textRendererWidth;
        if (this._leftSpaceWidth < 0) {
            var overstepPercent = (-this._leftSpaceWidth) / textRendererWidth;
            var curText = text;
            var stringLength = curText.length;
            var leftLength = stringLength * (1 - overstepPercent);
            var leftWords = curText.substr(0, leftLength);
            var cutWords = curText.substr(leftLength, curText.length - 1);
            var validLeftLength = leftLength > 0;

            if (this._lineBreakOnSpace) {
                var lastSpaceIndex = leftWords.lastIndexOf(' ');
                leftLength = lastSpaceIndex === -1 ? leftLength : lastSpaceIndex + 1;
                cutWords = curText.substr(leftLength, curText.length - 1);
                validLeftLength = leftLength > 0 && cutWords !== " ";
            }

            if (validLeftLength) {
                var leftRenderer = null;
                if (fontNameOrFontDef instanceof FontDefinition) {
                    leftRenderer = new LabelTTF(leftWords.substr(0, leftLength), fontNameOrFontDef);
                    leftRenderer.setOpacity(fontNameOrFontDef.fillStyle.a); //TODO: Verify that might not be needed...
                } else {
                    leftRenderer = new LabelTTF(leftWords.substr(0, leftLength), fontNameOrFontDef, fontSize);
                    leftRenderer.setColor(color);
                    leftRenderer.setOpacity(color.a);
                }
                this._pushToContainer(leftRenderer);
            }

            this._addNewLine();
            this._handleTextRenderer(cutWords, fontNameOrFontDef, fontSize, color);
        } else {
            if (fontNameOrFontDef instanceof FontDefinition) {
                textRenderer.setOpacity(fontNameOrFontDef.fillStyle.a); //TODO: Verify that might not be needed...
            } else {
                textRenderer.setColor(color);
                textRenderer.setOpacity(color.a);
            }
            this._pushToContainer(textRenderer);
        }
    },

    _handleImageRenderer: function (filePath: any, color: any, opacity: any) {
        var imageRenderer = new Sprite(filePath);
        this._handleCustomRenderer(imageRenderer);
    },

    _handleCustomRenderer: function (renderer: any) {
        var imgSize = renderer.getContentSize();
        this._leftSpaceWidth -= imgSize.width;
        if (this._leftSpaceWidth < 0) {
            this._addNewLine();
            this._pushToContainer(renderer);
            this._leftSpaceWidth -= imgSize.width;
        } else
            this._pushToContainer(renderer);
    },

    _addNewLine: function () {
        this._leftSpaceWidth = this._customSize.width;
        this._elementRenders.push([]);
    },

    /**
     * Formats richText's renderer.
     */
    formatRenderers: function () {
        var newContentSizeHeight = 0, locRenderersContainer = this._elementRenderersContainer;
        var locElementRenders = this._elementRenders;
        var i: any, j: any, row: any, nextPosX: any, l: any;
        var lineHeight: any, offsetX: any;
        if (this._ignoreSize) {
            var newContentSizeWidth = 0;
            row = locElementRenders[0];
            nextPosX = 0;

            for (j = 0; j < row.length; j++) {
                l = row[j];
                l.setAnchorPoint(p(0, 0));
                l.setPosition(nextPosX, 0);
                locRenderersContainer.addChild(l, 1, j);

                lineHeight = l.getLineHeight ? l.getLineHeight() : newContentSizeHeight;

                var iSize = l.getContentSize();
                newContentSizeWidth += iSize.width;
                newContentSizeHeight = Math.max(Math.min(newContentSizeHeight, lineHeight), iSize.height);
                nextPosX += iSize.width;
            }

            //Text flow horizontal alignment:
            if (this._textHorizontalAlignment !== TEXT_ALIGNMENT_LEFT) {
                offsetX = 0;
                if (this._textHorizontalAlignment === TEXT_ALIGNMENT_RIGHT)
                    offsetX = this._contentSize.width - nextPosX;
                else if (this._textHorizontalAlignment === TEXT_ALIGNMENT_CENTER)
                    offsetX = (this._contentSize.width - nextPosX) / 2;

                for (j = 0; j < row.length; j++)
                    row[j].x += offsetX;
            }

            locRenderersContainer.setContentSize(newContentSizeWidth, newContentSizeHeight);
        } else {
            var maxHeights = [];
            for (i = 0; i < locElementRenders.length; i++) {
                row = locElementRenders[i];
                var maxHeight = 0;
                for (j = 0; j < row.length; j++) {
                    l = row[j];
                    lineHeight = l.getLineHeight ? l.getLineHeight() : l.getContentSize().height;
                    maxHeight = Math.max(Math.min(l.getContentSize().height, lineHeight), maxHeight);
                }
                maxHeights[i] = maxHeight;
                newContentSizeHeight += maxHeights[i];
            }

            var nextPosY = this._customSize.height;

            for (i = 0; i < locElementRenders.length; i++) {
                row = locElementRenders[i];
                nextPosX = 0;
                nextPosY -= (maxHeights[i] + this._verticalSpace);

                for (j = 0; j < row.length; j++) {
                    l = row[j];
                    l.setAnchorPoint(p(0, 0));
                    l.setPosition(p(nextPosX, nextPosY));
                    locRenderersContainer.addChild(l, 1);
                    nextPosX += l.getContentSize().width;
                }
                //Text flow alignment(s)
                if (this._textHorizontalAlignment !== TEXT_ALIGNMENT_LEFT || this._textVerticalAlignment !== VERTICAL_TEXT_ALIGNMENT_TOP) {
                    offsetX = 0;
                    if (this._textHorizontalAlignment === TEXT_ALIGNMENT_RIGHT)
                        offsetX = this._contentSize.width - nextPosX;
                    else if (this._textHorizontalAlignment === TEXT_ALIGNMENT_CENTER)
                        offsetX = (this._contentSize.width - nextPosX) / 2;

                    var offsetY = 0;
                    if (this._textVerticalAlignment === VERTICAL_TEXT_ALIGNMENT_BOTTOM)
                        offsetY = this._customSize.height - newContentSizeHeight;
                    else if (this._textVerticalAlignment === VERTICAL_TEXT_ALIGNMENT_CENTER)
                        offsetY = (this._customSize.height - newContentSizeHeight) / 2;

                    for (j = 0; j < row.length; j++) {
                        l = row[j];
                        l.x += offsetX;
                        l.y -= offsetY;
                    }
                }
            }

            locRenderersContainer.setContentSize(this._contentSize);
        }

        var length = locElementRenders.length;
        for (i = 0; i < length; i++) {
            locElementRenders[i].length = 0;
        }
        this._elementRenders.length = 0;

        this.setContentSize(this._ignoreSize ? this.getVirtualRendererSize() : this._customSize);
        this._updateContentSizeWithTextureSize(this._contentSize);

        locRenderersContainer.setPosition(this._contentSize.width * 0.5, this._contentSize.height * 0.5);
    },

    _pushToContainer: function (renderer: any) {
        if (this._elementRenders.length <= 0)
            return;
        this._elementRenders[this._elementRenders.length - 1].push(renderer);
    },

    _adaptRenderers: function () {
        this.formatText();
    },

    /**
     * Sets vertical space
     * @param space - */
    setVerticalSpace: function (space: any) {
        this._verticalSpace = space;
    },

    /**
     * Sets anchor point
     * @override
     * @param pt - */
    setAnchorPoint: function (pt: any) {
        uUI.Widget.prototype.setAnchorPoint.call(this, pt);
        this._elementRenderersContainer.setAnchorPoint(pt);
    },
    _setAnchorX: function (x: any) {
        uUI.Widget.prototype._setAnchorX.call(this, x);
        this._elementRenderersContainer._setAnchorX(x);
    },
    _setAnchorY: function (y: any) {
        uUI.Widget.prototype._setAnchorY.call(this, y);
        this._elementRenderersContainer._setAnchorY(y);
    },

    /**
     * Returns the renderer container's content size.
     * @override
     * @returns {Size}
     */
    getVirtualRendererSize: function () {
        return this._elementRenderersContainer.getContentSize();
    },

    /**
     * Ignore the richText's custom size, If ignore is true that richText will ignore it's custom size, use renderer's content size, false otherwise.
     * @param ignore - * @override
     */
    ignoreContentAdaptWithSize: function (ignore: any) {
        if (this._ignoreSize !== ignore) {
            this._formatTextDirty = true;
            uUI.Widget.prototype.ignoreContentAdaptWithSize.call(this, ignore);
        }
    },

    /**
     * Gets the content size of uUI.RichText
     * @override
     * @returns {Size}
     */
    getContentSize: function () {
        this.formatText();
        return Node.prototype.getContentSize.call(this);
    },
    _getWidth: function () {
        this.formatText();
        return Node.prototype._getWidth.call(this);
    },
    _getHeight: function () {
        this.formatText();
        return Node.prototype._getHeight.call(this);
    },

    setContentSize: function (contentSize: any, height: any) {
        var locWidth = (height === undefined) ? contentSize.width : contentSize;
        var locHeight = (height === undefined) ? contentSize.height : height;
        uUI.Widget.prototype.setContentSize.call(this, locWidth, locHeight);
        this._formatTextDirty = true;
    },

    /**
     * Returns the class name of uUI.RichText.
     * @returns {string}
     */
    getDescription: function () {
        return "RichText";
    },
    /**
     * Allow child renderer to be affected by uUI.RichText's opacity
     * @param value - */
    setCascadeOpacityEnabled: function (value: any) {
        uUI.Widget.prototype.setCascadeOpacityEnabled.call(this, value);
        this._elementRenderersContainer.setCascadeOpacityEnabled(value);
    },
    /**
     * This allow the RichText layout to break line on space only like in Latin text format
     * by default the property is false, which break the line on characters
     * @param value
     */
    setLineBreakOnSpace: function (value: any) {
        this._lineBreakOnSpace = value;
        this._formatTextDirty = true;
        this.formatText();
    },
    /**
     * Set the renderer horizontal flow alignment for the Control
     * although it is named TextHorizontalAlignment, it should work with all type of renderer too.
     * NOTE: we should rename this to setHorizontalAlignment directly
     *
     * @example
     * var richText = new uUI.RichText();
     * richText.setTextHorizontalAlignment(TEXT_ALIGNMENT_RIGHT);
     *
     * @param value - - example TEXT_ALIGNMENT_RIGHT
     */
    setTextHorizontalAlignment: function (value: any) {
        if (value !== this._textHorizontalAlignment) {
            this._textHorizontalAlignment = value;
            this.formatText();
        }
    },
    /**
     * Set the renderer vertical flow alignment for the Control
     * although it is named TextVerticalAlignment, it should work with all type of renderer too.
     *
     * @example
     * var richText = new uUI.RichText();
     * richText.setTextVerticalAlignment(VERTICAL_TEXT_ALIGNMENT_CENTER);
     *
     * @param value - - example VERTICAL_TEXT_ALIGNMENT_CENTER
     */
    setTextVerticalAlignment: function (value: any) {
        if (value !== this._textVerticalAlignment) {
            this._textVerticalAlignment = value;
            this.formatText();
        }
    }
});

/**
 * create a rich text
 * @deprecated since v3.0, please use new uUI.RichText() instead.
 * @returns {RichText}
 */
uUI.RichText.create = function () {
    return new uUI.RichText();
};

// Constants
//Rich element type
/**
 * The text type of rich element.
 * @constant
 * @type {number}
 */
uUI.RichElement.TEXT = 0;
/**
 * The image type of rich element.
 * @constant
 * @type {number}
 */
uUI.RichElement.IMAGE = 1;
/**
 * The custom type of rich element.
 * @constant
 * @type {number}
 */
uUI.RichElement.CUSTOM = 2;
