// Shared LoaderScene.preload instance; avoids the removed global cc.
let sharedLoaderScene: any = null
export let LoaderScene: any
import { Scene } from './uScene.js'
import { LayerColor } from '../layers/uLayer.js'
import { color } from '../platform/uTypes.js'
import { _loaderImage } from '../../components/Base64Images.js'
import { loader } from '../../components/uBoot.js'
import { visibleRect } from '../platform/uVisibleRect.js'
import { LabelTTF } from '../labelttf/uLabelTTF.js'
import { pAdd } from '../support/uPointExtension.js'
import { p } from '../cocoa/uGeometry.js'
import { Texture2D } from '../textures/uTexture2D.js'
import { Sprite } from '../sprites/uSprite.js'
import { contentScaleFactor } from '../platform/uMacro.js'
import { Node } from '../base-nodes/uNode.js'
import { isString } from '../../components/uBoot.js'
import { eventManager } from '../event-manager/uEventManager.js'
import { Director } from '../uDirector.js'
import { director } from '../../components/uBoot.js'
/**
 * <p>LoaderScene is a scene that you can load it when you loading files</p>
 * <p>LoaderScene can present thedownload progress </p>
 * @class * @extends Scene
 * @example
 * var lc = new LoaderScene();
 */
LoaderScene = Scene.extend({
    _interval : null,
    _label : null,
    _logo : null,
    _className:"LoaderScene",
    cb: null,
    target: null,
    /**
     * Contructor of LoaderScene
     * @returns {boolean}
     */
    init : function(){
        var self = this;

        //logo
        var logoWidth = 160;
        var logoHeight = 200;

        // bg
        var bgLayer = self._bgLayer = new LayerColor(color(32, 32, 32, 255));
        self.addChild(bgLayer, 0);

        //image move to CCSceneFile.js
        var fontSize = 24, lblHeight =  -logoHeight / 2 + 100;
        if(_loaderImage){
            //loading logo
            loader.loadImg(_loaderImage, {isCrossOrigin : false }, function(err: any, img: any){
                logoWidth = img.width;
                logoHeight = img.height;
                self._initStage(img, visibleRect.center);
            });
            fontSize = 14;
            lblHeight = -logoHeight / 2 - 10;
        }
        //loading percent
        var label = self._label = new LabelTTF("Loading... 0%", "Arial", fontSize);
        label.setPosition(pAdd(visibleRect.center, p(0, lblHeight)));
        label.setColor(color(180, 180, 180));
        bgLayer.addChild(this._label, 10);
        return true;
    },

    _initStage: function (img: any, centerPos: any) {
        var self = this;
        var texture2d = self._texture2d = new Texture2D();
        texture2d.initWithElement(img);
        texture2d.handleLoadedTexture();
        var logo = self._logo = new Sprite(texture2d);
        logo.setScale(contentScaleFactor());
        logo.x = centerPos.x;
        logo.y = centerPos.y;
        self._bgLayer.addChild(logo, 10);
    },
    /**
     * custom onEnter
     */
    onEnter: function () {
        var self = this;
        Node.prototype.onEnter.call(self);
        self.schedule(self._startLoading, 0.3);
    },
    /**
     * custom onExit
     */
    onExit: function () {
        Node.prototype.onExit.call(this);
        var tmpStr = "Loading... 0%";
        this._label.setString(tmpStr);
    },

    /**
     * init with resources
     * @param resources - * @param cb - * @param target - */
    initWithResources: function (resources: any, cb: any, target: any) {
        if(isString(resources))
            resources = [resources];
        this.resources = resources || [];
        this.cb = cb;
        this.target = target;
    },

    _startLoading: function () {
        var self = this;
        self.unschedule(self._startLoading);
        var res = self.resources;
        loader.load(res,
            function (result: any, count: any, loadedCount: any) {
                var percent = (loadedCount / count * 100) | 0;
                percent = Math.min(percent, 100);
                self._label.setString("Loading... " + percent + "%");
            }, function () {
                if (self.cb)
                    self.cb.call(self.target);
            });
    },

    _updateTransform: function(){
        this._renderCmd.setDirtyFlag(Node._dirtyFlags.transformDirty);
        this._bgLayer._renderCmd.setDirtyFlag(Node._dirtyFlags.transformDirty);
        this._label._renderCmd.setDirtyFlag(Node._dirtyFlags.transformDirty);
        this._logo && this._logo._renderCmd.setDirtyFlag(Node._dirtyFlags.transformDirty);
    }
});
/**
 * <p>LoaderScene.preload can present a loaderScene with download progress.</p>
 * <p>when all the resource are downloaded it will invoke call function</p>
 * @param resources
 * @param cb
 * @param target
 * @returns {LoaderScene|*}
 * @example
 * //Example
 * LoaderScene.preload(g_resources, function () {
        director.runScene(new HelloWorldScene());
    }, this);
 */
LoaderScene.preload = function(resources: any, cb: any, target: any){
    if(!sharedLoaderScene) {
        sharedLoaderScene = new LoaderScene();
        sharedLoaderScene.init();
        eventManager.addCustomListener(Director.EVENT_PROJECTION_CHANGED, function(){
            sharedLoaderScene._updateTransform();
        });
    }
    sharedLoaderScene.initWithResources(resources, cb, target);

    director.runScene(sharedLoaderScene);
    return sharedLoaderScene;
};