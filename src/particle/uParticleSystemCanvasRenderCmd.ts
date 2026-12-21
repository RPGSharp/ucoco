import '../core/base-nodes/uNodeCanvasRenderCmd.js'
import { ParticleSystem } from './uParticleSystem.js'
import { rect } from '../core/cocoa/uGeometry.js'
import { Node } from '../core/base-nodes/uNode.js'
import { pIn } from '../core/support/uPointExtension.js'
import { _renderContext } from '../components/uBoot.js'
import { degreesToRadians } from '../core/platform/uMacro.js'
import { _drawingUtil } from '../components/uBoot.js'
import { g_NumberOfDraws, incGNumberOfDraws } from '../core/uDirector.js'
import { Particle } from './uParticleSystem.js'
import { BLEND_SRC } from '../core/platform/uMacro.js'
import { BLEND_DST } from '../core/platform/uMacro.js'
/**
 * ParticleSystem's canvas render command
 */
(function () {
    ParticleSystem.CanvasRenderCmd = function (renderable: any) {
        this._rootCtor(renderable);
        this._needDraw = true;

        this._drawMode = ParticleSystem.TEXTURE_MODE;
        this._shapeType = ParticleSystem.BALL_SHAPE;

        this._pointRect = rect(0, 0, 0, 0);
        this._tintCache = null;
    };
    var proto = ParticleSystem.CanvasRenderCmd.prototype = Object.create(Node.CanvasRenderCmd.prototype);
    proto.constructor = ParticleSystem.CanvasRenderCmd;

    proto.getDrawMode = function () {
        return this._drawMode;
    };

    proto.setDrawMode = function (drawMode: any) {
        this._drawMode = drawMode;
    };

    proto.getShapeType = function () {
        return this._shapeType;
    };

    proto.setShapeType = function (shapeType: any) {
        this._shapeType = shapeType;
    };

    proto.setBatchNode = function (batchNode: any) {
        if (this._batchNode !== batchNode) {
            this._node._batchNode = batchNode;
        }
    };

    proto.updateQuadWithParticle = function (particle: any, newPosition: any) {
        //do nothing
    };

    proto.updateParticlePosition = function (particle: any, position: any) {
        pIn(particle.drawPos, position);
    };

    proto.rendering = function (ctx: any, scaleX: any, scaleY: any) {
        //TODO: need refactor rendering for performance
        var wrapper = ctx || _renderContext, context = wrapper.getContext(),
            node = this._node, pointRect = this._pointRect;

        wrapper.setTransform(this._worldTransform, scaleX, scaleY);
        wrapper.save();
        if (node.isBlendAdditive())
            context.globalCompositeOperation = 'lighter';
        else
            context.globalCompositeOperation = 'source-over';

        var i: any, particle: any, lpx: any, alpha: any;
        var particleCount = this._node.particleCount, particles = this._node._particles;
        if (node.drawMode !== ParticleSystem.SHAPE_MODE && node._texture) {
            // Delay drawing until the texture is fully loaded by the browser
            if (!node._texture._textureLoaded) {
                wrapper.restore();
                return;
            }
            var element = node._texture.getHtmlElementObj();
            if (!element.width || !element.height) {
                wrapper.restore();
                return;
            }

            var drawElement = element;
            for (i = 0; i < particleCount; i++) {
                particle = particles[i];
                lpx = (0 | (particle.size * 0.5));

                alpha = particle.color.a / 255;
                if (alpha === 0) continue;
                context.globalAlpha = alpha;

                context.save();
                context.translate((0 | particle.drawPos.x), -(0 | particle.drawPos.y));

                var size = Math.floor(particle.size / 4) * 4;
                var w = pointRect.width;
                var h = pointRect.height;

                context.scale(Math.max((1 / w) * size, 0.000001), Math.max((1 / h) * size, 0.000001));
                if (particle.rotation)
                    context.rotate(degreesToRadians(particle.rotation));

                drawElement = particle.isChangeColor ? this._changeTextureColor(node._texture, particle.color, this._pointRect) : element;
                context.drawImage(drawElement, -(0 | (w / 2)), -(0 | (h / 2)));
                context.restore();
            }
        } else {
            var drawTool = _drawingUtil;
            for (i = 0; i < particleCount; i++) {
                particle = particles[i];
                lpx = (0 | (particle.size * 0.5));
                alpha = particle.color.a / 255;
                if (alpha === 0) continue;
                context.globalAlpha = alpha;

                context.save();
                context.translate(0 | particle.drawPos.x, -(0 | particle.drawPos.y));
                if (node.shapeType === ParticleSystem.STAR_SHAPE) {
                    if (particle.rotation)
                        context.rotate(degreesToRadians(particle.rotation));
                    drawTool.drawStar(wrapper, lpx, particle.color);
                } else
                    drawTool.drawColorBall(wrapper, lpx, particle.color);
                context.restore();
            }
        }
        wrapper.restore();
        incGNumberOfDraws();
    };

    proto._changeTextureColor = function (texture: any, color: any, rect: any) {
        if (!this._tintCache) {
            this._tintCache = document.createElement("canvas");
        }
        var tintCache = this._tintCache;
        var textureContentSize = texture.getContentSize();
        tintCache.width = textureContentSize.width;
        tintCache.height = textureContentSize.height;
        return texture._generateColorTexture(color.r, color.g, color.b, rect, tintCache);
    };

    proto.initTexCoordsWithRect = function (pointRect: any) {
        this._pointRect = pointRect;
    };

    proto.setTotalParticles = function (tp: any) {
        //assert(tp <= this._allocatedParticles, "Particle: resizing particle array only supported for quads");
        this._node._totalParticles = (tp < 200) ? tp : 200;
    };

    proto.addParticle = function () {
        var node = this._node,
            particles = node._particles,
            particle: any;
        if (node.particleCount < particles.length) {
            particle = particles[node.particleCount];
        } else {
            particle = new Particle();
            particles.push(particle);
        }
        return particle;
    };

    proto._setupVBO = function () {
    };
    proto._allocMemory = function () {
        return true;
    };

    proto.postStep = function () {
    };

    proto._setBlendAdditive = function () {
        var locBlendFunc = this._node._blendFunc;
        locBlendFunc.src = BLEND_SRC;
        locBlendFunc.dst = BLEND_DST;
    };

    proto._initWithTotalParticles = function (totalParticles: any) {
    };
    proto._updateDeltaColor = function (selParticle: any, dt: any) {
        if (!this._node._dontTint) {
            var deltaColor = selParticle.deltaColor;
            selParticle.color.r += deltaColor.r * dt;
            selParticle.color.g += deltaColor.g * dt;
            selParticle.color.b += deltaColor.b * dt;
            selParticle.color.a += deltaColor.a * dt;
            selParticle.isChangeColor = deltaColor.r !== 0 || deltaColor.g !== 0 || deltaColor.b !== 0;
        }
    };
})();
