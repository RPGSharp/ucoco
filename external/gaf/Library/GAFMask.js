import { assert } from '../../../src/runtime-state.js'
import { ClippingNode } from '../../../cocos2d/clipping-nodes/CCClippingNode.js'
import { affineTransformEqualToTransform } from '../../../cocos2d/core/cocoa/CCAffineTransform.js'
import { gaf } from '../GAFMacros.js'

gaf.Mask = gaf.Object.extend
({
    _className: "GAFMask",
    _clippingNode: null,

    ctor : function(gafSpriteProto)
    {
        this._super();
        assert(gafSpriteProto, "Error! Missing mandatory parameter.");
        this._gafproto = gafSpriteProto;
    },

    _init : function()
    {
        var maskNodeProto = this._gafproto.getMaskNodeProto();
        assert(maskNodeProto, "Error. Mask node for id ref " + this._gafproto.getIdRef() + " not found.");
        this._maskNode = maskNodeProto._gafConstruct();
            this._clippingNode = ClippingNode.create(this._maskNode);
        this._clippingNode.setAlphaThreshold(0.5);
        this.addChild(this._clippingNode);
    },

    setExternalTransform : function(affineTransform)
    {
        if(!affineTransformEqualToTransform(this._maskNode._additionalTransform, affineTransform))
        {
            this._maskNode.setAdditionalTransform(affineTransform);
        }
    },

    _getNode : function()
    {
        return this._clippingNode;
    }
});