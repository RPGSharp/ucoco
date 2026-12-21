import * as planck from 'planck'
import { p } from '../core/cocoa/uGeometry.js'
export let PhysicsSprite: any
import { Sprite } from '../core/sprites/uSprite.js'
import { isString } from '../components/uBoot.js'
import { spriteFrameCache } from '../core/sprites/uSpriteFrameCache.js'
import { isObject } from '../components/uBoot.js'
import { Texture2D } from '../core/textures/uTexture2D.js'
import { SpriteFrame } from '../core/sprites/uSpriteFrame.js'
import { radiansToDegrees } from '../core/platform/uMacro.js'
import { degreesToRadians } from '../core/platform/uMacro.js'
import { renderer } from '../components/uBoot.js'
import { _renderType } from '../components/uBoot.js'
import { game } from '../components/uBoot.js'
import { defineGetterSetter } from '../core/platform/uClass.js'

/**
 * A CCSprite subclass bound to a planck physics body.
 *
 * planck uses metres internally while Cocos nodes use points, so _PTMRatio
 * (pixels per metre, default 32) is applied at the boundary.
 */
(function () {
    var physicsAPI: any = {
        _ignoreBodyRotation: false,
        _body: null,
        _PTMRatio: 32,
        _rotation: 1,

        ctor: function (fileName: any, rect: any) {
            Sprite.prototype.ctor.call(this);

            if (fileName === undefined) {
                PhysicsSprite.prototype.init.call(this);
            } else if (isString(fileName)) {
                if (fileName[0] === "#") {
                    var frameName = fileName.substr(1, fileName.length - 1);
                    var spriteFrame = spriteFrameCache.getSpriteFrame(frameName);
                    this.initWithSpriteFrame(spriteFrame);
                } else {
                    this.init(fileName, rect);
                }
            } else if (isObject(fileName)) {
                if (fileName instanceof Texture2D) {
                    this.initWithTexture(fileName, rect);
                } else if (fileName instanceof SpriteFrame) {
                    this.initWithSpriteFrame(fileName);
                }
            }

            renderer.pushRenderCommand(this._renderCmd);
        },

        visit: function () {
            renderer.pushRenderCommand(this._renderCmd);
            Sprite.prototype.visit.call(this);
        },

        setBody: function (body: any) {
            this._body = body;
        },

        getBody: function () {
            return this._body;
        },

        setPTMRatio: function (ratio: any) {
            this._PTMRatio = ratio;
        },

        getPTMRatio: function () {
            return this._PTMRatio;
        },

        _bodyPositionInPoints: function () {
            var pos = this._body.getPosition();
            return p(pos.x * this._PTMRatio, pos.y * this._PTMRatio);
        },

        getPosition: function () {
            return this._bodyPositionInPoints();
        },

        getPositionX: function () {
            return this._bodyPositionInPoints().x;
        },

        getPositionY: function () {
            return this._bodyPositionInPoints().y;
        },

        setPosition: function (newPosOrxValue: any, yValue: any) {
            if (!this._body) {
                Sprite.prototype.setPosition.call(this, newPosOrxValue, yValue);
                return;
            }
            var x = yValue === undefined ? newPosOrxValue.x : newPosOrxValue;
            var y = yValue === undefined ? newPosOrxValue.y : yValue;
            var ratio = this._PTMRatio;
            this._body.setPosition(planck.Vec2(x / ratio, y / ratio));
            this.setNodeDirty();
        },

        setPositionX: function (xValue: any) {
            this.setPosition(xValue, this.getPositionY());
        },

        setPositionY: function (yValue: any) {
            this.setPosition(this.getPositionX(), yValue);
        },

        _syncPosition: function () {
            var locPosition = this._position;
            var bodyPosition = this._bodyPositionInPoints();
            if (locPosition.x !== bodyPosition.x || locPosition.y !== bodyPosition.y) {
                Sprite.prototype.setPosition.call(this, bodyPosition.x, bodyPosition.y);
            }
        },

        getRotation: function () {
            return this._ignoreBodyRotation
                ? this._rotationX
                : -radiansToDegrees(this._body.getAngle());
        },

        setRotation: function (r: any) {
            if (this._ignoreBodyRotation) {
                Sprite.prototype.setRotation.call(this, r);
            } else {
                this._body.setTransform(
                    this._body.getPosition(),
                    -degreesToRadians(r),
                );
            }
            this.setNodeDirty();
        },

        _syncRotation: function () {
            var a = -radiansToDegrees(this._body.getAngle());
            if (this._rotationX !== a) {
                Sprite.prototype.setRotation.call(this, a);
            }
        },

        getNodeToParentTransform: function () {
            return this._renderCmd.getNodeToParentTransform();
        },

        isDirty: function () {
            return !!this._body && this._body.isAwake();
        },

        setDirty: function () {
        },

        setIgnoreBodyRotation: function (b: any) {
            this._ignoreBodyRotation = b;
        },

        _createRenderCmd: function () {
            if (_renderType === game.RENDER_TYPE_CANVAS)
                return new PhysicsSprite.CanvasRenderCmd(this);
            return new PhysicsSprite.WebGLRenderCmd(this);
        }
    };

    PhysicsSprite = Sprite.extend(physicsAPI);
    PhysicsSprite._className = "PhysicsSprite";
    var _p = PhysicsSprite.prototype;
    _p.body;
    defineGetterSetter(_p, "body", _p.getBody, _p.setBody);
    _p.dirty;
    defineGetterSetter(_p, "dirty", _p.isDirty, _p.setDirty);
    _p.PTMRatio;
    defineGetterSetter(_p, "PTMRatio", _p.getPTMRatio, _p.setPTMRatio);

    PhysicsSprite.create = function (fileName: any, rect: any) {
        return new PhysicsSprite(fileName, rect);
    };
    PhysicsSprite.createWithSpriteFrameName = PhysicsSprite.create;
    PhysicsSprite.createWithSpriteFrame = PhysicsSprite.create;
})();
