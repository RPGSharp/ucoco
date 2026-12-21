// Legacy globals/types kept for type checking only; runtime behavior is unchanged.
declare const child: any
import '../core/base-nodes/uAtlasNodeCanvasRenderCmd.js'
import { rect as _uRect } from '../core/cocoa/uGeometry.js'
import { LabelAtlas } from './uLabelAtlas.js'
import { AtlasNode } from '../core/base-nodes/uAtlasNode.js'
import { Sprite } from '../core/sprites/uSprite.js'
import { size } from '../core/cocoa/uGeometry.js'
import { Node } from '../core/base-nodes/uNode.js'
(function(){
    LabelAtlas.CanvasRenderCmd = function(renderableObject: any){
        AtlasNode.CanvasRenderCmd.call(this, renderableObject);
        this._needDraw = false;
    };

    var proto = LabelAtlas.CanvasRenderCmd.prototype = Object.create(AtlasNode.CanvasRenderCmd.prototype);
    proto.constructor = LabelAtlas.CanvasRenderCmd;

    proto.setCascade = function(){
        var node = this._node;
        node._cascadeOpacityEnabled = true;
        node._cascadeColorEnabled = false;
    };

    proto.updateAtlasValues = function(){
        var node = this._node;
        var locString = node._string || "";
        var n = locString.length;
        var texture = this._textureToRender;
        var locItemWidth = node._itemWidth , locItemHeight = node._itemHeight;     //needn't multiply contentScaleFactor(), because sprite's draw will do this

        for (var i = 0, cr = -1; i < n; i++) {
            var a = locString.charCodeAt(i) - node._mapStartChar.charCodeAt(0);
            var row = parseInt(String(a % node._itemsPerRow), 10);
            var col = parseInt(String(a / node._itemsPerRow), 10);
            if(row < 0 || col < 0)
                continue;
            var locRect = _uRect(row * locItemWidth, col * locItemHeight, locItemWidth, locItemHeight);
            var textureContent = texture._contentSize;
            if(locRect.x < 0 || locRect.y < 0 || locRect.x + locRect.width > textureContent.width || locRect.y + locRect.height > textureContent.height)
                continue;

            cr++;
            var c = locString.charCodeAt(i);
            var fontChar = node.getChildByTag(i);
            if (!fontChar) {
                fontChar = new Sprite();
                if (c === 32) {
                    fontChar.init();
                    fontChar.setTextureRect(_uRect(0, 0, 10, 10), false, size(0, 0));
                } else
                    fontChar.initWithTexture(texture, locRect);

                Node.prototype.addChild.call(node, fontChar, 0, i);
            } else {
                if (c === 32) {
                    fontChar.init();
                    fontChar.setTextureRect(_uRect(0, 0, 10, 10), false, size(0, 0));
                } else {
                    // reusing fonts
                    fontChar.initWithTexture(texture, locRect);
                    // restore to default in case they were modified
                    fontChar.visible = true;
                }
            }
            fontChar.setPosition(cr * locItemWidth + locItemWidth / 2, locItemHeight / 2);
        }
        this.updateContentSize(i, cr+1);
    };

    proto.updateContentSize = function(i: any, cr: any){
        var node = this._node,
            contentSize = node._contentSize;
        if(i !== cr && i*node._itemWidth === contentSize.width && node._itemHeight === contentSize.height){
            node.setContentSize(cr * node._itemWidth, node._itemHeight);
        }
    };

    proto.setString = function(label: any){
        var node = this._node;
        if (node._children) {
            var locChildren = node._children;
            var len = locChildren.length;
            for (var i = 0; i < len; i++) {
                var child = locChildren[i];
                if (child && !child._lateChild)
                    child.visible = false;
            }
        }
    };

    proto._addChild = function(){
        child._lateChild = true;
    };
})();