export let NodeLoaderLibrary
import { Class } from '../../cocos2d/core/platform/CCClass.js'
import { NodeLoader } from './CCNodeLoader.js'
import { LayerLoader } from './CCSpriteLoader.js'
import { LayerColorLoader } from './CCSpriteLoader.js'
import { LayerGradientLoader } from './CCSpriteLoader.js'
import { SpriteLoader } from './CCSpriteLoader.js'
import { LabelBMFontLoader } from './CCSpriteLoader.js'
import { LabelTTFLoader } from './CCSpriteLoader.js'
import { Scale9SpriteLoader } from './CCControlLoader.js'
import { ScrollViewLoader } from './CCControlLoader.js'
import { BuilderFileLoader } from './CCControlLoader.js'
import { MenuLoader } from './CCSpriteLoader.js'
import { MenuItemImageLoader } from './CCSpriteLoader.js'
import { ControlButtonLoader } from './CCControlLoader.js'
import { ParticleSystemLoader } from './CCSpriteLoader.js'
/****************************************************************************
 Copyright (c) 2008-2010 Ricardo Quesada
 Copyright (c) 2011-2012 cocos2d-x.org
 Copyright (c) 2013-2014 Chukong Technologies Inc.

 http://www.cocos2d-x.org

 Permission is hereby granted, free of charge, to any person obtaining a copy
 of this software and associated documentation files (the "Software"), to deal
 in the Software without restriction, including without limitation the rights
 to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 copies of the Software, and to permit persons to whom the Software is
 furnished to do so, subject to the following conditions:

 The above copyright notice and this permission notice shall be included in
 all copies or substantial portions of the Software.

 THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 THE SOFTWARE.
 ****************************************************************************/

NodeLoaderLibrary = Class.extend({
    _ccNodeLoaders:null,

    ctor:function(){
        this._ccNodeLoaders = {};
    },

    registerDefaultCCNodeLoaders:function(){
        this.registerCCNodeLoader("CCNode", NodeLoader.loader());
        this.registerCCNodeLoader("CCLayer", LayerLoader.loader());
        this.registerCCNodeLoader("CCLayerColor", LayerColorLoader.loader());
        this.registerCCNodeLoader("CCLayerGradient", LayerGradientLoader.loader());
        this.registerCCNodeLoader("CCSprite", SpriteLoader.loader());
        this.registerCCNodeLoader("CCLabelBMFont", LabelBMFontLoader.loader());
        this.registerCCNodeLoader("CCLabelTTF", LabelTTFLoader.loader());
        this.registerCCNodeLoader("CCScale9Sprite", Scale9SpriteLoader.loader());
        this.registerCCNodeLoader("CCScrollView", ScrollViewLoader.loader());
        this.registerCCNodeLoader("CCBFile", BuilderFileLoader.loader());
        this.registerCCNodeLoader("CCMenu", MenuLoader.loader());
        this.registerCCNodeLoader("CCMenuItemImage", MenuItemImageLoader.loader());
        this.registerCCNodeLoader("CCControlButton", ControlButtonLoader.loader());
        this.registerCCNodeLoader("CCParticleSystemQuad", ParticleSystemLoader.loader());
    },

    registerCCNodeLoader:function(className,ccNodeLoader){
        this._ccNodeLoaders[className] =  ccNodeLoader;
    },

    unregisterCCNodeLoader:function(className){
        if(this._ccNodeLoaders[className]){
           delete this._ccNodeLoaders[className];
        }
    },

    getCCNodeLoader:function(className){
        if(this._ccNodeLoaders[className])
            return this._ccNodeLoaders[className];
        return null;
    },

    purge:function(releaseCCNodeLoaders){
        if(releaseCCNodeLoaders) {
            for(var className in this._ccNodeLoaders) {
                delete this._ccNodeLoaders[className];
            }
        }
        this._ccNodeLoaders = {};
    }
});

NodeLoaderLibrary.sSharedCCNodeLoaderLibrary = null;
NodeLoaderLibrary.library = function(){
    return new NodeLoaderLibrary();
};

NodeLoaderLibrary.sharedCCNodeLoaderLibrary = function(){
    if(NodeLoaderLibrary.sSharedCCNodeLoaderLibrary == null) {
        NodeLoaderLibrary.sSharedCCNodeLoaderLibrary = new NodeLoaderLibrary();
        NodeLoaderLibrary.sSharedCCNodeLoaderLibrary.registerDefaultCCNodeLoaders();
    }
    return NodeLoaderLibrary.sSharedCCNodeLoaderLibrary;
};

NodeLoaderLibrary.purgeSharedCCNodeLoaderLibrary = function(){
    NodeLoaderLibrary.sSharedCCNodeLoaderLibrary = null;
};

NodeLoaderLibrary.newDefaultCCNodeLoaderLibrary = function(){
    var ccNodeLoaderLibrary = NodeLoaderLibrary.library();
    ccNodeLoaderLibrary.registerDefaultCCNodeLoaders();
    return ccNodeLoaderLibrary;
};



