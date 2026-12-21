export let Particle: any
export let ParticleSystem: any
import { p } from '../core/cocoa/uGeometry.js'
import { Node } from '../core/base-nodes/uNode.js'
import { BLEND_SRC } from '../core/platform/uMacro.js'
import { BLEND_DST } from '../core/platform/uMacro.js'
import { color } from '../core/platform/uTypes.js'
import { isNumber } from '../components/uBoot.js'
import { isString } from '../components/uBoot.js'
import { isObject } from '../components/uBoot.js'
import { _renderType } from '../components/uBoot.js'
import { game } from '../components/uBoot.js'
import { log } from '../components/uDebugger.js'
import { rect } from '../core/cocoa/uGeometry.js'
import { SRC_ALPHA } from '../core/platform/uMacro.js'
import { ONE } from '../core/platform/uMacro.js'
import { loader } from '../components/uBoot.js'
import { _canvas } from '../components/uBoot.js'
import { path } from '../components/uBoot.js'
import { textureCache } from '../core/textures/uTextureCache.js'
import { unzipBase64AsArray } from '../compression/ZipUtils.js'
import { getImageFormatByData } from '../core/platform/uCommon.js'
import { FMT_TIFF } from '../core/platform/uCommon.js'
import { FMT_PNG } from '../core/platform/uCommon.js'
import { PNGReader } from './uPNGReader.js'
import { tiffReader } from './uTIFFReader.js'
import { randomMinus1To1 } from '../core/platform/uMacro.js'
import { clampf } from '../core/support/uPointExtension.js'
import { degreesToRadians } from '../core/platform/uMacro.js'
import { pMultIn } from '../core/support/uPointExtension.js'
import { radiansToDegrees } from '../core/platform/uMacro.js'
import { pToAngle } from '../core/support/uPointExtension.js'
import { pIn } from '../core/support/uPointExtension.js'
import { pZeroIn } from '../core/support/uPointExtension.js'
import { pNormalizeIn } from '../core/support/uPointExtension.js'
import { pAddIn } from '../core/support/uPointExtension.js'
import { pSubIn } from '../core/support/uPointExtension.js'
import { Texture2D } from '../core/textures/uTexture2D.js'
import { ONE_MINUS_SRC_ALPHA } from '../core/platform/uMacro.js'
import { defineGetterSetter } from '../core/platform/uClass.js'
// ideas taken from:
//   . The ocean spray in your face [Jeff Lander]
//      http://www.double.co.nz/dust/col0798.pdf
//   . Building an Advanced Particle System [John van der Burg]
//      http://www.gamasutra.com/features/20000623/vanderburg_01.htm
//   . LOVE game engine
//      http://love2d.org/
//
//
// Radius mode support, from 71 squared
//      http://particledesigner.71squared.com/
//
// IMPORTANT: Particle Designer is supported by cocos2d, but
// 'Radius Mode' in Particle Designer uses a fixed emit rate of 30 hz. Since that can't be guarateed in cocos2d,
//  cocos2d uses a another approach, but the results are almost identical.
//


// tCCPositionType
// possible types of particle positions


/**
 * Structure that contains the values of each particle
 * @Class
 * @Construct
 * @param {Point} [pos=p(0,0)] Position of particle
 * @param {Point} [startPos=p(0,0)]
 * @param {Color} [color= color(0, 0, 0, 255)]
 * @param {Color} [deltaColor=color(0, 0, 0, 255)]
 * @param {Size} [size=0]
 * @param {Size} [deltaSize=0]
 * @param {Number} [rotation=0]
 * @param {Number} [deltaRotation=0]
 * @param {Number} [timeToLive=0]
 * @param {Number} [atlasIndex=0]
 * @param {Particle.ModeA} [modeA=]
 * @param {Particle.ModeA} [modeB=]
 */
Particle = function (this: any, pos: any, startPos: any, color: any, deltaColor: any, size: any, deltaSize: any, rotation: any, deltaRotation: any, timeToLive: any, atlasIndex: any, modeA: any, modeB: any) {
    this.pos = pos ? pos : p(0, 0);
    this.startPos = startPos ? startPos : p(0, 0);
    this.color = color ? color : {r: 0, g: 0, b: 0, a: 255};
    this.deltaColor = deltaColor ? deltaColor : {r: 0, g: 0, b: 0, a: 255};
    this.size = size || 0;
    this.deltaSize = deltaSize || 0;
    this.rotation = rotation || 0;
    this.deltaRotation = deltaRotation || 0;
    this.timeToLive = timeToLive || 0;
    this.atlasIndex = atlasIndex || 0;
    this.modeA = modeA ? modeA : new Particle.ModeA();
    this.modeB = modeB ? modeB : new Particle.ModeB();
    this.isChangeColor = false;
    this.drawPos = p(0, 0);
};

/**
 * Mode A: gravity, direction, radial accel, tangential accel
 * @Class
 * @Construct
 * @param dir - direction of particle
 * @param radialAccel - * @param tangentialAccel - */
Particle.ModeA = function (dir: any, radialAccel: any, tangentialAccel: any) {
    this.dir = dir ? dir : p(0, 0);
    this.radialAccel = radialAccel || 0;
    this.tangentialAccel = tangentialAccel || 0;
};

/**
 * Mode B: radius mode
 * @Class
 * @Construct
 * @param angle - * @param degreesPerSecond - * @param radius - * @param deltaRadius - */
Particle.ModeB = function (angle: any, degreesPerSecond: any, radius: any, deltaRadius: any) {
    this.angle = angle || 0;
    this.degreesPerSecond = degreesPerSecond || 0;
    this.radius = radius || 0;
    this.deltaRadius = deltaRadius || 0;
};

/**
 * Array of Point instances used to optimize particle updates
 */
Particle.TemporaryPoints = [
    p(),
    p(),
    p(),
    p()
];

/**
 * <p>
 *     Particle System base class. <br/>
 *     Attributes of a Particle System:<br/>
 *     - emission rate of the particles<br/>
 *     - Gravity Mode (Mode A): <br/>
 *     - gravity <br/>
 *     - direction <br/>
 *     - speed +-  variance <br/>
 *     - tangential acceleration +- variance<br/>
 *     - radial acceleration +- variance<br/>
 *     - Radius Mode (Mode B):      <br/>
 *     - startRadius +- variance    <br/>
 *     - endRadius +- variance      <br/>
 *     - rotate +- variance         <br/>
 *     - Properties common to all modes: <br/>
 *     - life +- life variance      <br/>
 *     - start spin +- variance     <br/>
 *     - end spin +- variance       <br/>
 *     - start size +- variance     <br/>
 *     - end size +- variance       <br/>
 *     - start color +- variance    <br/>
 *     - end color +- variance      <br/>
 *     - life +- variance           <br/>
 *     - blending function          <br/>
 *     - texture                    <br/>
 *                                  <br/>
 *     cocos2d also supports particles generated by Particle Designer (http://particledesigner.71squared.com/).<br/>
 *     'Radius Mode' in Particle Designer uses a fixed emit rate of 30 hz. Since that can't be guarateed in cocos2d,  <br/>
 *     cocos2d uses a another approach, but the results are almost identical.<br/>
 *     cocos2d supports all the variables used by Particle Designer plus a bit more:  <br/>
 *     - spinning particles (supported when using ParticleSystem)       <br/>
 *     - tangential acceleration (Gravity mode)                               <br/>
 *     - radial acceleration (Gravity mode)                                   <br/>
 *     - radius direction (Radius mode) (Particle Designer supports outwards to inwards direction only) <br/>
 *     It is possible to customize any of the above mentioned properties in runtime. Example:   <br/>
 * </p>
 * @class * @extends Node
 *
 * @property opacityModifyRGB - - Indicate whether the alpha value modify color.
 * @property batchNode - - Weak reference to the sprite batch node.
 * @property active - - <@readonly> Indicate whether the particle system is activated.
 * @property shapeType - - ShapeType of ParticleSystem : ParticleSystem.BALL_SHAPE | ParticleSystem.STAR_SHAPE.
 * @property atlasIndex - - Index of system in batch node array.
 * @property particleCount - - Current quantity of particles that are being simulated.
 * @property duration - - How many seconds the emitter wil run. -1 means 'forever'
 * @property sourcePos - - Source position of the emitter.
 * @property posVar - - Variation of source position.
 * @property life - - Life of each particle setter.
 * @property lifeVar - - Variation of life.
 * @property angle - - Angle of each particle setter.
 * @property angleVar - - Variation of angle of each particle setter.
 * @property startSize - - Start size in pixels of each particle.
 * @property startSizeVar - - Variation of start size in pixels.
 * @property endSize - - End size in pixels of each particle.
 * @property endSizeVar - - Variation of end size in pixels.
 * @property startSpin - - Start angle of each particle.
 * @property startSpinVar - - Variation of start angle.
 * @property endSpin - - End angle of each particle.
 * @property endSpinVar - - Variation of end angle.
 * @property gravity - - Gravity of the emitter.
 * @property speed - - Speed of the emitter.
 * @property speedVar - - Variation of the speed.
 * @property tangentialAccel - - Tangential acceleration of each particle. Only available in 'Gravity' mode.
 * @property tangentialAccelVar - - Variation of the tangential acceleration.
 * @property tangentialAccel - - Radial acceleration of each particle. Only available in 'Gravity' mode.
 * @property tangentialAccelVar - - Variation of the radial acceleration.
 * @property rotationIsDir - - Indicate whether the rotation of each particle equals to its direction. Only available in 'Gravity' mode.
 * @property startRadius - - Starting radius of the particles. Only available in 'Radius' mode.
 * @property startRadiusVar - - Variation of the starting radius.
 * @property endRadius - - Ending radius of the particles. Only available in 'Radius' mode.
 * @property endRadiusVar - - Variation of the ending radius.
 * @property rotatePerS - - Number of degress to rotate a particle around the source pos per second. Only available in 'Radius' mode.
 * @property rotatePerSVar - - Variation of the degress to rotate a particle around the source pos per second.
 * @property startColor - - Start color of each particle.
 * @property startColorVar - - Variation of the start color.
 * @property endColor - - Ending color of each particle.
 * @property endColorVar - - Variation of the end color.
 * @property emissionRate - - Emission rate of the particles.
 * @property emitterMode - - Emitter modes: CCParticleSystem.MODE_GRAVITY: uses gravity, speed, radial and tangential acceleration; CCParticleSystem.MODE_RADIUS: uses radius movement + rotation.
 * @property positionType - - Particles movement type: ParticleSystem.TYPE_FREE | ParticleSystem.TYPE_GROUPED.
 * @property totalParticles - - Maximum particles of the system.
 * @property autoRemoveOnFinish - - Indicate whether the node will be auto-removed when it has no particles left.
 * @property texture - - Texture of Particle System.
 *
 * @example
 *  emitter.radialAccel = 15;
 *  emitter.startSpin = 0;
 */
ParticleSystem = Node.extend(/** @lends ParticleSystem# */{
    _className: "ParticleSystem",
    //***********variables*************
    _plistFile: "",
    //! time elapsed since the start of the system (in seconds)
    _elapsed: 0,
    _dontTint: false,

    // Different modes
    //! Mode A:Gravity + Tangential Accel + Radial Accel
    modeA: null,
    //! Mode B: circular movement (gravity, radial accel and tangential accel don't are not used in this mode)
    modeB: null,

    //private POINTZERO for ParticleSystem
    _pointZeroForParticle: p(0, 0),

    //! Array of particles
    _particles: null,

    // color modulate
    //  BOOL colorModulate;

    //! How many particles can be emitted per second
    _emitCounter: 0,
    //!  particle idx
    _particleIdx: 0,

    _batchNode: null,
    atlasIndex: 0,

    //true if scaled or rotated
    _transformSystemDirty: false,
    _allocatedParticles: 0,

    _isActive: false,
    particleCount: 0,
    duration: 0,
    _sourcePosition: null,
    _posVar: null,
    life: 0,
    lifeVar: 0,
    angle: 0,
    angleVar: 0,
    startSize: 0,
    startSizeVar: 0,
    endSize: 0,
    endSizeVar: 0,
    _startColor: null,
    _startColorVar: null,
    _endColor: null,
    _endColorVar: null,
    startSpin: 0,
    startSpinVar: 0,
    endSpin: 0,
    endSpinVar: 0,
    emissionRate: 0,
    _totalParticles: 0,
    _texture: null,
    _blendFunc: null,
    _opacityModifyRGB: false,
    positionType: null,
    autoRemoveOnFinish: false,
    emitterMode: 0,

    _textureLoaded: null,

    /**
     * <p> return the string found by key in dict. <br/>
     *    This plist files can be create manually or with Particle Designer:<br/>
     *    http://particledesigner.71squared.com/<br/>
     * </p>
     * Constructor of ParticleSystem
     * @param plistFile - */
    ctor: function (plistFile: any) {
        Node.prototype.ctor.call(this);
        this.emitterMode = ParticleSystem.MODE_GRAVITY;
        this.modeA = new ParticleSystem.ModeA();
        this.modeB = new ParticleSystem.ModeB();
        this._blendFunc = {src: BLEND_SRC, dst: BLEND_DST};

        this._particles = [];
        this._sourcePosition = p(0, 0);
        this._posVar = p(0, 0);

        this._startColor = color(255, 255, 255, 255);
        this._startColorVar = color(255, 255, 255, 255);
        this._endColor = color(255, 255, 255, 255);
        this._endColorVar = color(255, 255, 255, 255);

        this._plistFile = "";
        this._elapsed = 0;
        this._dontTint = false;
        this._pointZeroForParticle = p(0, 0);
        this._emitCounter = 0;
        this._particleIdx = 0;
        this._batchNode = null;
        this.atlasIndex = 0;

        this._transformSystemDirty = false;
        this._allocatedParticles = 0;
        this._isActive = false;
        this.particleCount = 0;
        this.duration = 0;
        this.life = 0;
        this.lifeVar = 0;
        this.angle = 0;
        this.angleVar = 0;
        this.startSize = 0;
        this.startSizeVar = 0;
        this.endSize = 0;
        this.endSizeVar = 0;

        this.startSpin = 0;
        this.startSpinVar = 0;
        this.endSpin = 0;
        this.endSpinVar = 0;
        this.emissionRate = 0;
        this._totalParticles = 0;
        this._texture = null;
        this._opacityModifyRGB = false;
        this.positionType = ParticleSystem.TYPE_FREE;
        this.autoRemoveOnFinish = false;

        this._textureLoaded = true;

        if (!plistFile || isNumber(plistFile)) {
            var ton = plistFile || 100;
            this.setDrawMode(ParticleSystem.TEXTURE_MODE);
            this.initWithTotalParticles(ton);
        } else if (isString(plistFile)) {
            this.initWithFile(plistFile);
        } else if (isObject(plistFile)) {
            this.initWithDictionary(plistFile, "");
        }
    },

    _createRenderCmd: function () {
        if (_renderType === game.RENDER_TYPE_CANVAS)
            return new ParticleSystem.CanvasRenderCmd(this);
        else
            return new ParticleSystem.WebGLRenderCmd(this);
    },

    /**
     * This is a hack function for performance, it's only available on Canvas mode. <br/>
     * It's very expensive to change color on Canvas mode, so if set it to true, particle system will ignore the changing color operation.
     * @param ignore - */
    ignoreColor: function (ignore: any) {
        this._dontTint = ignore;
    },

    /**
     * <p> initializes the texture with a rectangle measured Points<br/>
     * pointRect should be in Texture coordinates, not pixel coordinates
     * </p>
     * @param pointRect - */
    initTexCoordsWithRect: function (pointRect: any) {
        this._renderCmd.initTexCoordsWithRect(pointRect);
    },

    /**
     * return weak reference to the SpriteBatchNode that renders the Sprite
     * @returns {ParticleBatchNode}
     */
    getBatchNode: function () {
        return this._batchNode;
    },

    /**
     *  set weak reference to the SpriteBatchNode that renders the Sprite
     * @param batchNode - */
    setBatchNode: function (batchNode: any) {
        this._renderCmd.setBatchNode(batchNode);
    },

    /**
     * return index of system in batch node array
     * @returns {Number}
     */
    getAtlasIndex: function () {
        return this.atlasIndex;
    },

    /**
     * set index of system in batch node array
     * @param atlasIndex - */
    setAtlasIndex: function (atlasIndex: any) {
        this.atlasIndex = atlasIndex;
    },

    /**
     * Return DrawMode of ParticleSystem   (Canvas Mode only)
     * @returns {Number}
     */
    getDrawMode: function () {
        return this._renderCmd.getDrawMode();
    },

    /**
     * DrawMode of ParticleSystem setter   (Canvas Mode only)
     * @param drawMode - */
    setDrawMode: function (drawMode: any) {
        this._renderCmd.setDrawMode(drawMode);
    },

    /**
     * Return ShapeType of ParticleSystem  (Canvas Mode only)
     * @returns {Number}
     */
    getShapeType: function () {
        return this._renderCmd.getShapeType();
    },

    /**
     * ShapeType of ParticleSystem setter  (Canvas Mode only)
     * @param shapeType - */
    setShapeType: function (shapeType: any) {
        this._renderCmd.setShapeType(shapeType);
    },

    /**
     * Return ParticleSystem is active
     * @returns {Boolean}
     */
    isActive: function () {
        return this._isActive;
    },

    /**
     * Quantity of particles that are being simulated at the moment
     * @returns {Number}
     */
    getParticleCount: function () {
        return this.particleCount;
    },

    /**
     * Quantity of particles setter
     * @param particleCount - */
    setParticleCount: function (particleCount: any) {
        this.particleCount = particleCount;
    },

    /**
     * How many seconds the emitter wil run. -1 means 'forever'
     * @returns {Number}
     */
    getDuration: function () {
        return this.duration;
    },

    /**
     * set run seconds of the emitter
     * @param duration - */
    setDuration: function (duration: any) {
        this.duration = duration;
    },

    /**
     * Return sourcePosition of the emitter
     * @returns {Point | Object}
     */
    getSourcePosition: function () {
        return {x: this._sourcePosition.x, y: this._sourcePosition.y};
    },

    /**
     * sourcePosition of the emitter setter
     * @param sourcePosition
     */
    setSourcePosition: function (sourcePosition: any) {
        this._sourcePosition.x = sourcePosition.x;
        this._sourcePosition.y = sourcePosition.y;
    },

    /**
     * Return Position variance of the emitter
     * @returns {Point | Object}
     */
    getPosVar: function () {
        return {x: this._posVar.x, y: this._posVar.y};
    },

    /**
     * Position variance of the emitter setter
     * @param posVar - */
    setPosVar: function (posVar: any) {
        this._posVar.x = posVar.x;
        this._posVar.y = posVar.y;
    },

    /**
     * Return life of each particle
     * @returns {Number}
     */
    getLife: function () {
        return this.life;
    },

    /**
     * life of each particle setter
     * @param life - */
    setLife: function (life: any) {
        this.life = life;
    },

    /**
     * Return life variance of each particle
     * @returns {Number}
     */
    getLifeVar: function () {
        return this.lifeVar;
    },

    /**
     * life variance of each particle setter
     * @param lifeVar - */
    setLifeVar: function (lifeVar: any) {
        this.lifeVar = lifeVar;
    },

    /**
     * Return angle of each particle
     * @returns {Number}
     */
    getAngle: function () {
        return this.angle;
    },

    /**
     * angle of each particle setter
     * @param angle - */
    setAngle: function (angle: any) {
        this.angle = angle;
    },

    /**
     * Return angle variance of each particle
     * @returns {Number}
     */
    getAngleVar: function () {
        return this.angleVar;
    },

    /**
     * angle variance of each particle setter
     * @param angleVar
     */
    setAngleVar: function (angleVar: any) {
        this.angleVar = angleVar;
    },

    // mode A
    /**
     * Return Gravity of emitter
     * @returns {Point}
     */
    getGravity: function () {
        if (this.emitterMode !== ParticleSystem.MODE_GRAVITY)
            log("ParticleBatchNode.getGravity() : Particle Mode should be Gravity");
        var locGravity = this.modeA.gravity;
        return p(locGravity.x, locGravity.y);
    },

    /**
     * Gravity of emitter setter
     * @param gravity - */
    setGravity: function (gravity: any) {
        if (this.emitterMode !== ParticleSystem.MODE_GRAVITY)
            log("ParticleBatchNode.setGravity() : Particle Mode should be Gravity");
        this.modeA.gravity = gravity;
    },

    /**
     * Return Speed of each particle
     * @returns {Number}
     */
    getSpeed: function () {
        if (this.emitterMode !== ParticleSystem.MODE_GRAVITY)
            log("ParticleBatchNode.getSpeed() : Particle Mode should be Gravity");
        return this.modeA.speed;
    },

    /**
     * Speed of each particle setter
     * @param speed - */
    setSpeed: function (speed: any) {
        if (this.emitterMode !== ParticleSystem.MODE_GRAVITY)
            log("ParticleBatchNode.setSpeed() : Particle Mode should be Gravity");
        this.modeA.speed = speed;
    },

    /**
     * return speed variance of each particle. Only available in 'Gravity' mode.
     * @returns {Number}
     */
    getSpeedVar: function () {
        if (this.emitterMode !== ParticleSystem.MODE_GRAVITY)
            log("ParticleBatchNode.getSpeedVar() : Particle Mode should be Gravity");
        return this.modeA.speedVar;
    },

    /**
     * speed variance of each particle setter. Only available in 'Gravity' mode.
     * @param speedVar - */
    setSpeedVar: function (speedVar: any) {
        if (this.emitterMode !== ParticleSystem.MODE_GRAVITY)
            log("ParticleBatchNode.setSpeedVar() : Particle Mode should be Gravity");
        this.modeA.speedVar = speedVar;
    },

    /**
     * Return tangential acceleration of each particle. Only available in 'Gravity' mode.
     * @returns {Number}
     */
    getTangentialAccel: function () {
        if (this.emitterMode !== ParticleSystem.MODE_GRAVITY)
            log("ParticleBatchNode.getTangentialAccel() : Particle Mode should be Gravity");
        return this.modeA.tangentialAccel;
    },

    /**
     * Tangential acceleration of each particle setter. Only available in 'Gravity' mode.
     * @param tangentialAccel - */
    setTangentialAccel: function (tangentialAccel: any) {
        if (this.emitterMode !== ParticleSystem.MODE_GRAVITY)
            log("ParticleBatchNode.setTangentialAccel() : Particle Mode should be Gravity");
        this.modeA.tangentialAccel = tangentialAccel;
    },

    /**
     * Return tangential acceleration variance of each particle. Only available in 'Gravity' mode.
     * @returns {Number}
     */
    getTangentialAccelVar: function () {
        if (this.emitterMode !== ParticleSystem.MODE_GRAVITY)
            log("ParticleBatchNode.getTangentialAccelVar() : Particle Mode should be Gravity");
        return this.modeA.tangentialAccelVar;
    },

    /**
     * tangential acceleration variance of each particle setter. Only available in 'Gravity' mode.
     * @param tangentialAccelVar - */
    setTangentialAccelVar: function (tangentialAccelVar: any) {
        if (this.emitterMode !== ParticleSystem.MODE_GRAVITY)
            log("ParticleBatchNode.setTangentialAccelVar() : Particle Mode should be Gravity");
        this.modeA.tangentialAccelVar = tangentialAccelVar;
    },

    /**
     * Return radial acceleration of each particle. Only available in 'Gravity' mode.
     * @returns {Number}
     */
    getRadialAccel: function () {
        if (this.emitterMode !== ParticleSystem.MODE_GRAVITY)
            log("ParticleBatchNode.getRadialAccel() : Particle Mode should be Gravity");
        return this.modeA.radialAccel;
    },

    /**
     * radial acceleration of each particle setter. Only available in 'Gravity' mode.
     * @param radialAccel - */
    setRadialAccel: function (radialAccel: any) {
        if (this.emitterMode !== ParticleSystem.MODE_GRAVITY)
            log("ParticleBatchNode.setRadialAccel() : Particle Mode should be Gravity");
        this.modeA.radialAccel = radialAccel;
    },

    /**
     * Return radial acceleration variance of each particle. Only available in 'Gravity' mode.
     * @returns {Number}
     */
    getRadialAccelVar: function () {
        if (this.emitterMode !== ParticleSystem.MODE_GRAVITY)
            log("ParticleBatchNode.getRadialAccelVar() : Particle Mode should be Gravity");
        return this.modeA.radialAccelVar;
    },

    /**
     * radial acceleration variance of each particle setter. Only available in 'Gravity' mode.
     * @param radialAccelVar - */
    setRadialAccelVar: function (radialAccelVar: any) {
        if (this.emitterMode !== ParticleSystem.MODE_GRAVITY)
            log("ParticleBatchNode.setRadialAccelVar() : Particle Mode should be Gravity");
        this.modeA.radialAccelVar = radialAccelVar;
    },

    /**
     * get the rotation of each particle to its direction Only available in 'Gravity' mode.
     * @returns {boolean}
     */
    getRotationIsDir: function () {
        if (this.emitterMode !== ParticleSystem.MODE_GRAVITY)
            log("ParticleBatchNode.getRotationIsDir() : Particle Mode should be Gravity");
        return this.modeA.rotationIsDir;
    },

    /**
     * set the rotation of each particle to its direction Only available in 'Gravity' mode.
     * @param t - */
    setRotationIsDir: function (t: any) {
        if (this.emitterMode !== ParticleSystem.MODE_GRAVITY)
            log("ParticleBatchNode.setRotationIsDir() : Particle Mode should be Gravity");
        this.modeA.rotationIsDir = t;
    },

    // mode B
    /**
     * Return starting radius of the particles. Only available in 'Radius' mode.
     * @returns {Number}
     */
    getStartRadius: function () {
        if (this.emitterMode !== ParticleSystem.MODE_RADIUS)
            log("ParticleBatchNode.getStartRadius() : Particle Mode should be Radius");
        return this.modeB.startRadius;
    },

    /**
     * starting radius of the particles setter. Only available in 'Radius' mode.
     * @param startRadius - */
    setStartRadius: function (startRadius: any) {
        if (this.emitterMode !== ParticleSystem.MODE_RADIUS)
            log("ParticleBatchNode.setStartRadius() : Particle Mode should be Radius");
        this.modeB.startRadius = startRadius;
    },

    /**
     * Return starting radius variance of the particles. Only available in 'Radius' mode.
     * @returns {Number}
     */
    getStartRadiusVar: function () {
        if (this.emitterMode !== ParticleSystem.MODE_RADIUS)
            log("ParticleBatchNode.getStartRadiusVar() : Particle Mode should be Radius");
        return this.modeB.startRadiusVar;
    },

    /**
     * starting radius variance of the particles setter. Only available in 'Radius' mode.
     * @param startRadiusVar - */
    setStartRadiusVar: function (startRadiusVar: any) {
        if (this.emitterMode !== ParticleSystem.MODE_RADIUS)
            log("ParticleBatchNode.setStartRadiusVar() : Particle Mode should be Radius");
        this.modeB.startRadiusVar = startRadiusVar;
    },

    /**
     * Return ending radius of the particles. Only available in 'Radius' mode.
     * @returns {Number}
     */
    getEndRadius: function () {
        if (this.emitterMode !== ParticleSystem.MODE_RADIUS)
            log("ParticleBatchNode.getEndRadius() : Particle Mode should be Radius");
        return this.modeB.endRadius;
    },

    /**
     * ending radius of the particles setter. Only available in 'Radius' mode.
     * @param endRadius - */
    setEndRadius: function (endRadius: any) {
        if (this.emitterMode !== ParticleSystem.MODE_RADIUS)
            log("ParticleBatchNode.setEndRadius() : Particle Mode should be Radius");
        this.modeB.endRadius = endRadius;
    },

    /**
     * Return ending radius variance of the particles. Only available in 'Radius' mode.
     * @returns {Number}
     */
    getEndRadiusVar: function () {
        if (this.emitterMode !== ParticleSystem.MODE_RADIUS)
            log("ParticleBatchNode.getEndRadiusVar() : Particle Mode should be Radius");
        return this.modeB.endRadiusVar;
    },

    /**
     * ending radius variance of the particles setter. Only available in 'Radius' mode.
     * @param endRadiusVar
     */
    setEndRadiusVar: function (endRadiusVar: any) {
        if (this.emitterMode !== ParticleSystem.MODE_RADIUS)
            log("ParticleBatchNode.setEndRadiusVar() : Particle Mode should be Radius");
        this.modeB.endRadiusVar = endRadiusVar;
    },

    /**
     * get Number of degress to rotate a particle around the source pos per second. Only available in 'Radius' mode.
     * @returns {Number}
     */
    getRotatePerSecond: function () {
        if (this.emitterMode !== ParticleSystem.MODE_RADIUS)
            log("ParticleBatchNode.getRotatePerSecond() : Particle Mode should be Radius");
        return this.modeB.rotatePerSecond;
    },

    /**
     * set Number of degress to rotate a particle around the source pos per second. Only available in 'Radius' mode.
     * @param degrees - */
    setRotatePerSecond: function (degrees: any) {
        if (this.emitterMode !== ParticleSystem.MODE_RADIUS)
            log("ParticleBatchNode.setRotatePerSecond() : Particle Mode should be Radius");
        this.modeB.rotatePerSecond = degrees;
    },

    /**
     * Return Variance in degrees for rotatePerSecond. Only available in 'Radius' mode.
     * @returns {Number}
     */
    getRotatePerSecondVar: function () {
        if (this.emitterMode !== ParticleSystem.MODE_RADIUS)
            log("ParticleBatchNode.getRotatePerSecondVar() : Particle Mode should be Radius");
        return this.modeB.rotatePerSecondVar;
    },

    /**
     * Variance in degrees for rotatePerSecond setter. Only available in 'Radius' mode.
     * @param degrees
     */
    setRotatePerSecondVar: function (degrees: any) {
        if (this.emitterMode !== ParticleSystem.MODE_RADIUS)
            log("ParticleBatchNode.setRotatePerSecondVar() : Particle Mode should be Radius");
        this.modeB.rotatePerSecondVar = degrees;
    },
    //////////////////////////////////////////////////////////////////////////

    //don't use a transform matrix, this is faster
    setScale: function (scale: any, scaleY: any) {
        this._transformSystemDirty = true;
        Node.prototype.setScale.call(this, scale, scaleY);
    },

    setRotation: function (newRotation: any) {
        this._transformSystemDirty = true;
        Node.prototype.setRotation.call(this, newRotation);
    },

    setScaleX: function (newScaleX: any) {
        this._transformSystemDirty = true;
        Node.prototype.setScaleX.call(this, newScaleX);
    },

    setScaleY: function (newScaleY: any) {
        this._transformSystemDirty = true;
        Node.prototype.setScaleY.call(this, newScaleY);
    },

    /**
     * get start size in pixels of each particle
     * @returns {Number}
     */
    getStartSize: function () {
        return this.startSize;
    },

    /**
     * set start size in pixels of each particle
     * @param startSize - */
    setStartSize: function (startSize: any) {
        this.startSize = startSize;
    },

    /**
     * get size variance in pixels of each particle
     * @returns {Number}
     */
    getStartSizeVar: function () {
        return this.startSizeVar;
    },

    /**
     * set size variance in pixels of each particle
     * @param startSizeVar - */
    setStartSizeVar: function (startSizeVar: any) {
        this.startSizeVar = startSizeVar;
    },

    /**
     * get end size in pixels of each particle
     * @returns {Number}
     */
    getEndSize: function () {
        return this.endSize;
    },

    /**
     * set end size in pixels of each particle
     * @param endSize
     */
    setEndSize: function (endSize: any) {
        this.endSize = endSize;
    },

    /**
     * get end size variance in pixels of each particle
     * @returns {Number}
     */
    getEndSizeVar: function () {
        return this.endSizeVar;
    },

    /**
     * set end size variance in pixels of each particle
     * @param endSizeVar - */
    setEndSizeVar: function (endSizeVar: any) {
        this.endSizeVar = endSizeVar;
    },

    /**
     * set start color of each particle
     * @returns {Color}
     */
    getStartColor: function () {
        return color(this._startColor.r, this._startColor.g, this._startColor.b, this._startColor.a);
    },

    /**
     * get start color of each particle
     * @param startColor - */
    setStartColor: function (startColor: any) {
        this._startColor.r = startColor.r;
        this._startColor.g = startColor.g;
        this._startColor.b = startColor.b;
        this._startColor.a = startColor.a;
    },

    /**
     * get start color variance of each particle
     * @returns {Color}
     */
    getStartColorVar: function () {
        return color(this._startColorVar.r, this._startColorVar.g, this._startColorVar.b, this._startColorVar.a);
    },

    /**
     * set start color variance of each particle
     * @param startColorVar - */
    setStartColorVar: function (startColorVar: any) {
        this._startColorVar.r = startColorVar.r;
        this._startColorVar.g = startColorVar.g;
        this._startColorVar.b = startColorVar.b;
        this._startColorVar.a = startColorVar.a;
    },

    /**
     * get end color and end color variation of each particle
     * @returns {Color}
     */
    getEndColor: function () {
        return color(this._endColor.r, this._endColor.g, this._endColor.b, this._endColor.a);
    },

    /**
     * set end color and end color variation of each particle
     * @param endColor - */
    setEndColor: function (endColor: any) {
        this._endColor.r = endColor.r;
        this._endColor.g = endColor.g;
        this._endColor.b = endColor.b;
        this._endColor.a = endColor.a;
    },

    /**
     * get end color variance of each particle
     * @returns {Color}
     */
    getEndColorVar: function () {
        return color(this._endColorVar.r, this._endColorVar.g, this._endColorVar.b, this._endColorVar.a);
    },

    /**
     * set end color variance of each particle
     * @param endColorVar - */
    setEndColorVar: function (endColorVar: any) {
        this._endColorVar.r = endColorVar.r;
        this._endColorVar.g = endColorVar.g;
        this._endColorVar.b = endColorVar.b;
        this._endColorVar.a = endColorVar.a;
    },

    /**
     * get initial angle of each particle
     * @returns {Number}
     */
    getStartSpin: function () {
        return this.startSpin;
    },

    /**
     * set initial angle of each particle
     * @param startSpin - */
    setStartSpin: function (startSpin: any) {
        this.startSpin = startSpin;
    },

    /**
     * get initial angle variance of each particle
     * @returns {Number}
     */
    getStartSpinVar: function () {
        return this.startSpinVar;
    },

    /**
     * set initial angle variance of each particle
     * @param startSpinVar - */
    setStartSpinVar: function (startSpinVar: any) {
        this.startSpinVar = startSpinVar;
    },

    /**
     * get end angle of each particle
     * @returns {Number}
     */
    getEndSpin: function () {
        return this.endSpin;
    },

    /**
     * set end angle of each particle
     * @param endSpin - */
    setEndSpin: function (endSpin: any) {
        this.endSpin = endSpin;
    },

    /**
     * get end angle variance of each particle
     * @returns {Number}
     */
    getEndSpinVar: function () {
        return this.endSpinVar;
    },

    /**
     * set end angle variance of each particle
     * @param endSpinVar - */
    setEndSpinVar: function (endSpinVar: any) {
        this.endSpinVar = endSpinVar;
    },

    /**
     * get emission rate of the particles
     * @returns {Number}
     */
    getEmissionRate: function () {
        return this.emissionRate;
    },

    /**
     * set emission rate of the particles
     * @param emissionRate - */
    setEmissionRate: function (emissionRate: any) {
        this.emissionRate = emissionRate;
    },

    /**
     * get maximum particles of the system
     * @returns {Number}
     */
    getTotalParticles: function () {
        return this._totalParticles;
    },

    /**
     * set maximum particles of the system
     * @param tp - totalParticles
     */
    setTotalParticles: function (tp: any) {
        this._renderCmd.setTotalParticles(tp);
    },

    /**
     * get Texture of Particle System
     * @returns {Texture2D}
     */
    getTexture: function () {
        return this._texture;
    },

    /**
     * set Texture of Particle System
     * @param texture - */
    setTexture: function (this: any, texture: any) {
        if (!texture)
            return;

        if (texture.isLoaded()) {
            this.setTextureWithRect(texture, rect(0, 0, texture.width, texture.height));
        } else {
            this._textureLoaded = false;
            texture.addEventListener("load", function (this: any, sender: any) {
                this._textureLoaded = true;
                this.setTextureWithRect(sender, rect(0, 0, sender.width, sender.height));
            }, this);
        }
    },

    /** conforms to CocosNodeTexture protocol */
    /**
     * get BlendFunc of Particle System
     * @returns {BlendFunc}
     */
    getBlendFunc: function () {
        return this._blendFunc;
    },

    /**
     * set BlendFunc of Particle System
     * @param src - * @param dst - */
    setBlendFunc: function (src: any, dst: any) {
        if (dst === undefined) {
            if (this._blendFunc !== src) {
                this._blendFunc = src;
                this._updateBlendFunc();
            }
        } else {
            if (this._blendFunc.src !== src || this._blendFunc.dst !== dst) {
                this._blendFunc = {src: src, dst: dst};
                this._updateBlendFunc();
            }
        }
    },

    /**
     * does the alpha value modify color getter
     * @returns {Boolean}
     */
    isOpacityModifyRGB: function () {
        return this._opacityModifyRGB;
    },

    /**
     * does the alpha value modify color setter
     * @param newValue
     */
    setOpacityModifyRGB: function (newValue: any) {
        this._opacityModifyRGB = newValue;
    },

    /**
     * <p>whether or not the particles are using blend additive.<br/>
     *     If enabled, the following blending function will be used.<br/>
     * </p>
     * @returns {Boolean}
     * @example
     *    source blend function = GL_SRC_ALPHA;
     *    dest blend function = GL_ONE;
     */
    isBlendAdditive: function () {
        return (( this._blendFunc.src === SRC_ALPHA && this._blendFunc.dst === ONE) || (this._blendFunc.src === ONE && this._blendFunc.dst === ONE));
    },

    /**
     * <p>whether or not the particles are using blend additive.<br/>
     *     If enabled, the following blending function will be used.<br/>
     * </p>
     * @param isBlendAdditive - */
    setBlendAdditive: function (isBlendAdditive: any) {
        var locBlendFunc = this._blendFunc;
        if (isBlendAdditive) {
            locBlendFunc.src = SRC_ALPHA;
            locBlendFunc.dst = ONE;
        } else {
            this._renderCmd._setBlendAdditive();
        }
    },

    /**
     * get particles movement type: Free or Grouped
     * @returns {Number}
     */
    getPositionType: function () {
        return this.positionType;
    },

    /**
     * set particles movement type: Free or Grouped
     * @param positionType - */
    setPositionType: function (positionType: any) {
        this.positionType = positionType;
    },

    /**
     *  <p> return whether or not the node will be auto-removed when it has no particles left.<br/>
     *      By default it is false.<br/>
     *  </p>
     * @returns {Boolean}
     */
    isAutoRemoveOnFinish: function () {
        return this.autoRemoveOnFinish;
    },

    /**
     *  <p> set whether or not the node will be auto-removed when it has no particles left.<br/>
     *      By default it is false.<br/>
     *  </p>
     * @param isAutoRemoveOnFinish - */
    setAutoRemoveOnFinish: function (isAutoRemoveOnFinish: any) {
        this.autoRemoveOnFinish = isAutoRemoveOnFinish;
    },

    /**
     * return kind of emitter modes
     * @returns {Number}
     */
    getEmitterMode: function () {
        return this.emitterMode;
    },

    /**
     * <p>Switch between different kind of emitter modes:<br/>
     *  - CCParticleSystem.MODE_GRAVITY: uses gravity, speed, radial and tangential acceleration<br/>
     *  - CCParticleSystem.MODE_RADIUS: uses radius movement + rotation <br/>
     *  </p>
     * @param emitterMode - */
    setEmitterMode: function (emitterMode: any) {
        this.emitterMode = emitterMode;
    },

    /**
     * initializes a ParticleSystem
     */
    init: function () {
        return this.initWithTotalParticles(150);
    },

    /**
     * <p>
     *     initializes a CCParticleSystem from a plist file. <br/>
     *      This plist files can be creted manually or with Particle Designer:<br/>
     *      http://particledesigner.71squared.com/
     * </p>
     * @param plistFile - * @returns {boolean}
     */
    initWithFile: function (plistFile: any) {
        this._plistFile = plistFile;
        var dict = loader.getRes(plistFile);
        if (!dict) {
            log("ParticleSystem.initWithFile(): Particles: file not found");
            return false;
        }

        // XXX compute path from a path, should define a function somewhere to do it
        return this.initWithDictionary(dict, "");
    },

    /**
     * return bounding box of particle system in world space
     * @returns {Rect}
     */
    getBoundingBoxToWorld: function () {
        return rect(0, 0, _canvas.width, _canvas.height);
    },

    /**
     * initializes a particle system from a NSDictionary and the path from where to load the png
     * @param dictionary - * @param dirname - * @returns {Boolean}
     */
    initWithDictionary: function (dictionary: any, dirname: any) {
        var ret = false;
        var buffer: any = null;
        var image: any = null;
        var locValueForKey = this._valueForKey;

        var maxParticles = parseInt(locValueForKey("maxParticles", dictionary));
        // self, not super
        if (this.initWithTotalParticles(maxParticles)) {
            // angle
            this.angle = parseFloat(locValueForKey("angle", dictionary));
            this.angleVar = parseFloat(locValueForKey("angleVariance", dictionary));

            // duration
            this.duration = parseFloat(locValueForKey("duration", dictionary));

            // blend function
            this._blendFunc.src = parseInt(locValueForKey("blendFuncSource", dictionary));
            this._blendFunc.dst = parseInt(locValueForKey("blendFuncDestination", dictionary));

            // color
            var locStartColor = this._startColor;
            locStartColor.r = parseFloat(locValueForKey("startColorRed", dictionary)) * 255;
            locStartColor.g = parseFloat(locValueForKey("startColorGreen", dictionary)) * 255;
            locStartColor.b = parseFloat(locValueForKey("startColorBlue", dictionary)) * 255;
            locStartColor.a = parseFloat(locValueForKey("startColorAlpha", dictionary)) * 255;

            var locStartColorVar = this._startColorVar;
            locStartColorVar.r = parseFloat(locValueForKey("startColorVarianceRed", dictionary)) * 255;
            locStartColorVar.g = parseFloat(locValueForKey("startColorVarianceGreen", dictionary)) * 255;
            locStartColorVar.b = parseFloat(locValueForKey("startColorVarianceBlue", dictionary)) * 255;
            locStartColorVar.a = parseFloat(locValueForKey("startColorVarianceAlpha", dictionary)) * 255;

            var locEndColor = this._endColor;
            locEndColor.r = parseFloat(locValueForKey("finishColorRed", dictionary)) * 255;
            locEndColor.g = parseFloat(locValueForKey("finishColorGreen", dictionary)) * 255;
            locEndColor.b = parseFloat(locValueForKey("finishColorBlue", dictionary)) * 255;
            locEndColor.a = parseFloat(locValueForKey("finishColorAlpha", dictionary)) * 255;

            var locEndColorVar = this._endColorVar;
            locEndColorVar.r = parseFloat(locValueForKey("finishColorVarianceRed", dictionary)) * 255;
            locEndColorVar.g = parseFloat(locValueForKey("finishColorVarianceGreen", dictionary)) * 255;
            locEndColorVar.b = parseFloat(locValueForKey("finishColorVarianceBlue", dictionary)) * 255;
            locEndColorVar.a = parseFloat(locValueForKey("finishColorVarianceAlpha", dictionary)) * 255;

            // particle size
            this.startSize = parseFloat(locValueForKey("startParticleSize", dictionary));
            this.startSizeVar = parseFloat(locValueForKey("startParticleSizeVariance", dictionary));
            this.endSize = parseFloat(locValueForKey("finishParticleSize", dictionary));
            this.endSizeVar = parseFloat(locValueForKey("finishParticleSizeVariance", dictionary));

            // position
            this.setPosition(parseFloat(locValueForKey("sourcePositionx", dictionary)),
                parseFloat(locValueForKey("sourcePositiony", dictionary)));
            this._posVar.x = parseFloat(locValueForKey("sourcePositionVariancex", dictionary));
            this._posVar.y = parseFloat(locValueForKey("sourcePositionVariancey", dictionary));

            // Spinning
            this.startSpin = parseFloat(locValueForKey("rotationStart", dictionary));
            this.startSpinVar = parseFloat(locValueForKey("rotationStartVariance", dictionary));
            this.endSpin = parseFloat(locValueForKey("rotationEnd", dictionary));
            this.endSpinVar = parseFloat(locValueForKey("rotationEndVariance", dictionary));

            this.emitterMode = parseInt(locValueForKey("emitterType", dictionary));

            // Mode A: Gravity + tangential accel + radial accel
            if (this.emitterMode === ParticleSystem.MODE_GRAVITY) {
                var locModeA = this.modeA;
                // gravity
                locModeA.gravity.x = parseFloat(locValueForKey("gravityx", dictionary));
                locModeA.gravity.y = parseFloat(locValueForKey("gravityy", dictionary));

                // speed
                locModeA.speed = parseFloat(locValueForKey("speed", dictionary));
                locModeA.speedVar = parseFloat(locValueForKey("speedVariance", dictionary));

                // radial acceleration
                var pszTmp = locValueForKey("radialAcceleration", dictionary);
                locModeA.radialAccel = (pszTmp) ? parseFloat(pszTmp) : 0;

                pszTmp = locValueForKey("radialAccelVariance", dictionary);
                locModeA.radialAccelVar = (pszTmp) ? parseFloat(pszTmp) : 0;

                // tangential acceleration
                pszTmp = locValueForKey("tangentialAcceleration", dictionary);
                locModeA.tangentialAccel = (pszTmp) ? parseFloat(pszTmp) : 0;

                pszTmp = locValueForKey("tangentialAccelVariance", dictionary);
                locModeA.tangentialAccelVar = (pszTmp) ? parseFloat(pszTmp) : 0;

                // rotation is dir
                var locRotationIsDir = locValueForKey("rotationIsDir", dictionary);
                if (locRotationIsDir !== null) {
                    locRotationIsDir = locRotationIsDir.toString().toLowerCase();
                    locModeA.rotationIsDir = (locRotationIsDir === "true" || locRotationIsDir === "1");
                }
                else {
                    locModeA.rotationIsDir = false;
                }
            } else if (this.emitterMode === ParticleSystem.MODE_RADIUS) {
                // or Mode B: radius movement
                var locModeB = this.modeB;
                locModeB.startRadius = parseFloat(locValueForKey("maxRadius", dictionary));
                locModeB.startRadiusVar = parseFloat(locValueForKey("maxRadiusVariance", dictionary));
                locModeB.endRadius = parseFloat(locValueForKey("minRadius", dictionary));
                locModeB.endRadiusVar = 0;
                locModeB.rotatePerSecond = parseFloat(locValueForKey("rotatePerSecond", dictionary));
                locModeB.rotatePerSecondVar = parseFloat(locValueForKey("rotatePerSecondVariance", dictionary));
            } else {
                log("ParticleSystem.initWithDictionary(): Invalid emitterType in config file");
                return false;
            }

            // life span
            this.life = parseFloat(locValueForKey("particleLifespan", dictionary));
            this.lifeVar = parseFloat(locValueForKey("particleLifespanVariance", dictionary));

            // emission Rate
            this.emissionRate = this._totalParticles / this.life;

            //don't get the internal texture if a batchNode is used
            if (!this._batchNode) {
                // Set a compatible default for the alpha transfer
                this._opacityModifyRGB = false;

                // texture
                // Try to get the texture from the cache
                var textureName = locValueForKey("textureFileName", dictionary);
                var imgPath = path.changeBasename(this._plistFile, textureName);
                var tex = textureCache.getTextureForKey(imgPath);

                if (tex) {
                    this.setTexture(tex);
                } else {
                    var textureData = locValueForKey("textureImageData", dictionary);

                    if (!textureData || textureData.length === 0) {
                        tex = textureCache.addImage(imgPath);
                        if (!tex)
                            return false;
                        this.setTexture(tex);
                    } else {
                        buffer = unzipBase64AsArray(textureData, 1);
                        if (!buffer) {
                            log("ParticleSystem: error decoding or ungzipping textureImageData");
                            return false;
                        }

                        var imageFormat = getImageFormatByData(buffer);

                        if (imageFormat !== FMT_TIFF && imageFormat !== FMT_PNG) {
                            log("ParticleSystem: unknown image format with Data");
                            return false;
                        }

                        var canvasObj = document.createElement("canvas");
                        if (imageFormat === FMT_PNG) {
                            var myPngObj = new PNGReader(buffer);
                            myPngObj.render(canvasObj);
                        } else {
                            var myTIFFObj = tiffReader;
                            myTIFFObj.parseTIFF(buffer, canvasObj);
                        }

                        textureCache.cacheImage(imgPath, canvasObj);

                        var addTexture = textureCache.getTextureForKey(imgPath);
                        if (!addTexture)
                            log("ParticleSystem.initWithDictionary() : error loading the texture");
                        this.setTexture(addTexture);
                    }
                }
            }
            ret = true;
        }
        return ret;
    },

    /**
     * Initializes a system with a fixed number of particles
     * @param numberOfParticles - * @returns {Boolean}
     */
    initWithTotalParticles: function (numberOfParticles: any) {
        this._totalParticles = numberOfParticles;

        var i: any, locParticles = this._particles;
        locParticles.length = 0;
        for (i = 0; i < numberOfParticles; i++) {
            locParticles[i] = new Particle();
        }

        if (!locParticles) {
            log("Particle system: not enough memory");
            return false;
        }
        this._allocatedParticles = numberOfParticles;

        if (this._batchNode)
            for (i = 0; i < this._totalParticles; i++)
                locParticles[i].atlasIndex = i;

        // default, active
        this._isActive = true;

        // default blend function
        this._blendFunc.src = BLEND_SRC;
        this._blendFunc.dst = BLEND_DST;

        // default movement type;
        this.positionType = ParticleSystem.TYPE_FREE;

        // by default be in mode A:
        this.emitterMode = ParticleSystem.MODE_GRAVITY;

        // default: modulate
        // XXX: not used
        //  colorModulate = YES;
        this.autoRemoveOnFinish = false;

        //for batchNode
        this._transformSystemDirty = false;

        // udpate after action in run!
        this.scheduleUpdateWithPriority(1);
        this._renderCmd._initWithTotalParticles(numberOfParticles);
        return true;
    },

    /**
     * Unschedules the "update" method.
     * @function
     * @see scheduleUpdate();
     */
    destroyParticleSystem: function () {
        this.unscheduleUpdate();
    },

    /**
     * Add a particle to the emitter
     * @returns {Boolean}
     */
    addParticle: function () {
        if (this.isFull())
            return false;

        var particle = this._renderCmd.addParticle();
        this.initParticle(particle);
        ++this.particleCount;
        return true;
    },

    /**
     * Initializes a particle
     * @param particle - */
    initParticle: function (particle: any) {
        var locRandomMinus11 = randomMinus1To1;
        // timeToLive
        // no negative life. prevent division by 0
        particle.timeToLive = this.life + this.lifeVar * locRandomMinus11();
        particle.timeToLive = Math.max(0, particle.timeToLive);

        // position
        particle.pos.x = this._sourcePosition.x + this._posVar.x * locRandomMinus11();
        particle.pos.y = this._sourcePosition.y + this._posVar.y * locRandomMinus11();

        // Color
        var start: any, end: any;
        var locStartColor = this._startColor, locStartColorVar = this._startColorVar;
        var locEndColor = this._endColor, locEndColorVar = this._endColorVar;
        start = {
            r: clampf(locStartColor.r + locStartColorVar.r * locRandomMinus11(), 0, 255),
            g: clampf(locStartColor.g + locStartColorVar.g * locRandomMinus11(), 0, 255),
            b: clampf(locStartColor.b + locStartColorVar.b * locRandomMinus11(), 0, 255),
            a: clampf(locStartColor.a + locStartColorVar.a * locRandomMinus11(), 0, 255)
        };
        end = {
            r: clampf(locEndColor.r + locEndColorVar.r * locRandomMinus11(), 0, 255),
            g: clampf(locEndColor.g + locEndColorVar.g * locRandomMinus11(), 0, 255),
            b: clampf(locEndColor.b + locEndColorVar.b * locRandomMinus11(), 0, 255),
            a: clampf(locEndColor.a + locEndColorVar.a * locRandomMinus11(), 0, 255)
        };

        particle.color = start;
        var locParticleDeltaColor = particle.deltaColor, locParticleTimeToLive = particle.timeToLive;
        locParticleDeltaColor.r = (end.r - start.r) / locParticleTimeToLive;
        locParticleDeltaColor.g = (end.g - start.g) / locParticleTimeToLive;
        locParticleDeltaColor.b = (end.b - start.b) / locParticleTimeToLive;
        locParticleDeltaColor.a = (end.a - start.a) / locParticleTimeToLive;

        // size
        var startS = this.startSize + this.startSizeVar * locRandomMinus11();
        startS = Math.max(0, startS); // No negative value

        particle.size = startS;
        if (this.endSize === ParticleSystem.START_SIZE_EQUAL_TO_END_SIZE) {
            particle.deltaSize = 0;
        } else {
            var endS = this.endSize + this.endSizeVar * locRandomMinus11();
            endS = Math.max(0, endS); // No negative values
            particle.deltaSize = (endS - startS) / locParticleTimeToLive;
        }

        // rotation
        var startA = this.startSpin + this.startSpinVar * locRandomMinus11();
        var endA = this.endSpin + this.endSpinVar * locRandomMinus11();
        particle.rotation = startA;
        particle.deltaRotation = (endA - startA) / locParticleTimeToLive;

        // position
        if (this.positionType === ParticleSystem.TYPE_FREE)
            particle.startPos = this.convertToWorldSpace(this._pointZeroForParticle);
        else if (this.positionType === ParticleSystem.TYPE_RELATIVE) {
            particle.startPos.x = this._position.x;
            particle.startPos.y = this._position.y;
        }

        // direction
        var a = degreesToRadians(this.angle + this.angleVar * locRandomMinus11());

        // Mode Gravity: A
        if (this.emitterMode === ParticleSystem.MODE_GRAVITY) {
            var locModeA = this.modeA, locParticleModeA = particle.modeA;
            var s = locModeA.speed + locModeA.speedVar * locRandomMinus11();

            // direction
            locParticleModeA.dir.x = Math.cos(a);
            locParticleModeA.dir.y = Math.sin(a);
            pMultIn(locParticleModeA.dir, s);

            // radial accel
            locParticleModeA.radialAccel = locModeA.radialAccel + locModeA.radialAccelVar * locRandomMinus11();

            // tangential accel
            locParticleModeA.tangentialAccel = locModeA.tangentialAccel + locModeA.tangentialAccelVar * locRandomMinus11();

            // rotation is dir
            if (locModeA.rotationIsDir)
                particle.rotation = -radiansToDegrees(pToAngle(locParticleModeA.dir));
        } else {
            // Mode Radius: B
            var locModeB = this.modeB, locParitlceModeB = particle.modeB;

            // Set the default diameter of the particle from the source position
            var startRadius = locModeB.startRadius + locModeB.startRadiusVar * locRandomMinus11();
            var endRadius = locModeB.endRadius + locModeB.endRadiusVar * locRandomMinus11();

            locParitlceModeB.radius = startRadius;
            locParitlceModeB.deltaRadius = (locModeB.endRadius === ParticleSystem.START_RADIUS_EQUAL_TO_END_RADIUS) ? 0 : (endRadius - startRadius) / locParticleTimeToLive;

            locParitlceModeB.angle = a;
            locParitlceModeB.degreesPerSecond = degreesToRadians(locModeB.rotatePerSecond + locModeB.rotatePerSecondVar * locRandomMinus11());
        }
    },

    /**
     * stop emitting particles. Running particles will continue to run until they die
     */
    stopSystem: function () {
        this._isActive = false;
        this._elapsed = this.duration;
        this._emitCounter = 0;
    },

    /**
     * Kill all living particles.
     */
    resetSystem: function () {
        this._isActive = true;
        this._elapsed = 0;
        var locParticles = this._particles;
        for (this._particleIdx = 0; this._particleIdx < this.particleCount; ++this._particleIdx)
            locParticles[this._particleIdx].timeToLive = 0;
    },

    /**
     * whether or not the system is full
     * @returns {Boolean}
     */
    isFull: function () {
        return (this.particleCount >= this._totalParticles);
    },

    /**
     * should be overridden by subclasses
     * @param particle - * @param newPosition - */
    updateQuadWithParticle: function (particle: any, newPosition: any) {
        this._renderCmd.updateQuadWithParticle(particle, newPosition);
    },

    /**
     * should be overridden by subclasses
     */
    postStep: function () {
        this._renderCmd.postStep();
    },

    /**
     * update emitter's status
     * @override
     * @param dt - delta time
     */
    update:function (dt: any) {
        if (this._isActive && this.emissionRate) {
            var rate = 1.0 / this.emissionRate;
            //issue #1201, prevent bursts of particles, due to too high emitCounter
            if (this.particleCount < this._totalParticles)
                this._emitCounter += dt;

            while ((this.particleCount < this._totalParticles) && (this._emitCounter > rate)) {
                this.addParticle();
                this._emitCounter -= rate;
            }

            this._elapsed += dt;
            if (this.duration !== -1 && this.duration < this._elapsed)
                this.stopSystem();
        }
        this._particleIdx = 0;

        var currentPosition = Particle.TemporaryPoints[0];
        if (this.positionType === ParticleSystem.TYPE_FREE) {
            pIn(currentPosition, this.convertToWorldSpace(this._pointZeroForParticle));
        } else if (this.positionType === ParticleSystem.TYPE_RELATIVE) {
            currentPosition.x = this._position.x;
            currentPosition.y = this._position.y;
        }

        if (this._visible) {
            // Used to reduce memory allocation / creation within the loop
            var tpa = Particle.TemporaryPoints[1],
                tpb = Particle.TemporaryPoints[2],
                tpc = Particle.TemporaryPoints[3];

            var locParticles = this._particles;
            while (this._particleIdx < this.particleCount) {

                // Reset the working particles
                pZeroIn(tpa);
                pZeroIn(tpb);
                pZeroIn(tpc);

                var selParticle = locParticles[this._particleIdx];

                // life
                selParticle.timeToLive -= dt;

                if (selParticle.timeToLive > 0) {
                    // Mode A: gravity, direction, tangential accel & radial accel
                    if (this.emitterMode === ParticleSystem.MODE_GRAVITY) {

                        var tmp = tpc, radial = tpa, tangential = tpb;

                        // radial acceleration
                        if (selParticle.pos.x || selParticle.pos.y) {
                            pIn(radial, selParticle.pos);
                            pNormalizeIn(radial);
                        } else {
                            pZeroIn(radial);
                        }

                        pIn(tangential, radial);
                        pMultIn(radial, selParticle.modeA.radialAccel);

                        // tangential acceleration
                        var newy = tangential.x;
                        tangential.x = -tangential.y;
                        tangential.y = newy;

                        pMultIn(tangential, selParticle.modeA.tangentialAccel);

                        pIn(tmp, radial);
                        pAddIn(tmp, tangential);
                        pAddIn(tmp, this.modeA.gravity);
                        pMultIn(tmp, dt);
                        pAddIn(selParticle.modeA.dir, tmp);


                        pIn(tmp, selParticle.modeA.dir);
                        pMultIn(tmp, dt);
                        pAddIn(selParticle.pos, tmp);
                    } else {
                        // Mode B: radius movement
                        var selModeB = selParticle.modeB;
                        // Update the angle and radius of the particle.
                        selModeB.angle += selModeB.degreesPerSecond * dt;
                        selModeB.radius += selModeB.deltaRadius * dt;

                        selParticle.pos.x = -Math.cos(selModeB.angle) * selModeB.radius;
                        selParticle.pos.y = -Math.sin(selModeB.angle) * selModeB.radius;
                    }

                    // color
                    this._renderCmd._updateDeltaColor(selParticle, dt);

                    // size
                    selParticle.size += (selParticle.deltaSize * dt);
                    selParticle.size = Math.max(0, selParticle.size);

                    // angle
                    selParticle.rotation += (selParticle.deltaRotation * dt);

                    //
                    // update values in quad
                    //
                    var newPos = tpa;
                    if (this.positionType === ParticleSystem.TYPE_FREE || this.positionType === ParticleSystem.TYPE_RELATIVE) {
                        var diff = tpb;
                        pIn(diff, currentPosition);
                        pSubIn(diff, selParticle.startPos);

                        pIn(newPos, selParticle.pos);
                        pSubIn(newPos, diff);
                    } else {
                        pIn(newPos, selParticle.pos);
                    }

                    // translate newPos to correct position, since matrix transform isn't performed in batchnode
                    // don't update the particle with the new position information, it will interfere with the radius and tangential calculations
                    if (this._batchNode) {
                        newPos.x += this._position.x;
                        newPos.y += this._position.y;
                    }
                    this._renderCmd.updateParticlePosition(selParticle, newPos);

                    // update particle counter
                    ++this._particleIdx;
                } else {
                    // life < 0
                    var currentIndex = selParticle.atlasIndex;
                    if (this._particleIdx !== this.particleCount - 1) {
                        var deadParticle = locParticles[this._particleIdx];
                        locParticles[this._particleIdx] = locParticles[this.particleCount - 1];
                        locParticles[this.particleCount - 1] = deadParticle;
                    }
                    if (this._batchNode) {
                        //disable the switched particle
                        this._batchNode.disableParticle(this.atlasIndex + currentIndex);
                        //switch indexes
                        locParticles[this.particleCount - 1].atlasIndex = currentIndex;
                    }

                    --this.particleCount;
                    if (this.particleCount === 0 && this.autoRemoveOnFinish) {
                        this.unscheduleUpdate();
                        this._parent.removeChild(this, true);
                        return;
                    }
                }
            }
            this._transformSystemDirty = false;
        }

        if (!this._batchNode)
            this.postStep();
    },

    /**
     * update emitter's status (dt = 0)
     */
    updateWithNoTime: function () {
        this.update(0);
    },

    //
    // return the string found by key in dict.
    // @param {string} key
    // @param {object} dict
    // @return {String} "" if not found; return the string if found.
    // @private
    //
    _valueForKey: function (key: any, dict: any) {
        if (dict) {
            var pString = dict[key];
            return pString != null ? pString : "";
        }
        return "";
    },

    _updateBlendFunc: function () {
        if (this._batchNode) {
            log("Can't change blending functions when the particle is being batched");
            return;
        }

        var locTexture = this._texture;
        if (locTexture && locTexture instanceof Texture2D) {
            this._opacityModifyRGB = false;
            var locBlendFunc = this._blendFunc;
            if (locBlendFunc.src === BLEND_SRC && locBlendFunc.dst === BLEND_DST) {
                if (locTexture.hasPremultipliedAlpha()) {
                    this._opacityModifyRGB = true;
                } else {
                    locBlendFunc.src = SRC_ALPHA;
                    locBlendFunc.dst = ONE_MINUS_SRC_ALPHA;
                }
            }
        }
    },

    /**
     * to copy object with deep copy.
     * returns a clone of action.
     *
     * @returns {ParticleSystem}
     */
    clone: function () {
        var retParticle = new ParticleSystem();

        // self, not super
        if (retParticle.initWithTotalParticles(this.getTotalParticles())) {
            // angle
            retParticle.setAngle(this.getAngle());
            retParticle.setAngleVar(this.getAngleVar());

            // duration
            retParticle.setDuration(this.getDuration());

            // blend function
            var blend = this.getBlendFunc();
            retParticle.setBlendFunc(blend.src, blend.dst);

            // color
            retParticle.setStartColor(this.getStartColor());

            retParticle.setStartColorVar(this.getStartColorVar());

            retParticle.setEndColor(this.getEndColor());

            retParticle.setEndColorVar(this.getEndColorVar());

            // this size
            retParticle.setStartSize(this.getStartSize());
            retParticle.setStartSizeVar(this.getStartSizeVar());
            retParticle.setEndSize(this.getEndSize());
            retParticle.setEndSizeVar(this.getEndSizeVar());

            // position
            retParticle.setPosition(p(this.x, this.y));
            retParticle.setPosVar(p(this.getPosVar().x, this.getPosVar().y));

            retParticle.setPositionType(this.getPositionType());

            // Spinning
            retParticle.setStartSpin(this.getStartSpin() || 0);
            retParticle.setStartSpinVar(this.getStartSpinVar() || 0);
            retParticle.setEndSpin(this.getEndSpin() || 0);
            retParticle.setEndSpinVar(this.getEndSpinVar() || 0);

            retParticle.setEmitterMode(this.getEmitterMode());

            // Mode A: Gravity + tangential accel + radial accel
            if (this.getEmitterMode() === ParticleSystem.MODE_GRAVITY) {
                // gravity
                var gra = this.getGravity();
                retParticle.setGravity(p(gra.x, gra.y));

                // speed
                retParticle.setSpeed(this.getSpeed());
                retParticle.setSpeedVar(this.getSpeedVar());

                // radial acceleration
                retParticle.setRadialAccel(this.getRadialAccel());
                retParticle.setRadialAccelVar(this.getRadialAccelVar());

                // tangential acceleration
                retParticle.setTangentialAccel(this.getTangentialAccel());
                retParticle.setTangentialAccelVar(this.getTangentialAccelVar());

            } else if (this.getEmitterMode() === ParticleSystem.MODE_RADIUS) {
                // or Mode B: radius movement
                retParticle.setStartRadius(this.getStartRadius());
                retParticle.setStartRadiusVar(this.getStartRadiusVar());
                retParticle.setEndRadius(this.getEndRadius());
                retParticle.setEndRadiusVar(this.getEndRadiusVar());

                retParticle.setRotatePerSecond(this.getRotatePerSecond());
                retParticle.setRotatePerSecondVar(this.getRotatePerSecondVar());
            }

            // life span
            retParticle.setLife(this.getLife());
            retParticle.setLifeVar(this.getLifeVar());

            // emission Rate
            retParticle.setEmissionRate(this.getEmissionRate());

            //don't get the internal texture if a batchNode is used
            if (!this.getBatchNode()) {
                // Set a compatible default for the alpha transfer
                retParticle.setOpacityModifyRGB(this.isOpacityModifyRGB());
                // texture
                var texture = this.getTexture();
                if (texture) {
                    var size = texture.getContentSize();
                    retParticle.setTextureWithRect(texture, rect(0, 0, size.width, size.height));
                }
            }
        }
        return retParticle;
    },

    /**
     * <p> Sets a new CCSpriteFrame as particle.</br>
     * WARNING: this method is experimental. Use setTextureWithRect instead.
     * </p>
     * @param spriteFrame - */
    setDisplayFrame: function (spriteFrame: any) {
        if (!spriteFrame)
            return;

        var locOffset = spriteFrame.getOffsetInPixels();
        if (locOffset.x !== 0 || locOffset.y !== 0)
            log("ParticleSystem.setDisplayFrame(): QuadParticle only supports SpriteFrames with no offsets");

        // update texture before updating texture rect
        var texture = spriteFrame.getTexture(), locTexture = this._texture;
        if (locTexture !== texture)
            this.setTexture(texture);
    },

    /**
     *  Sets a new texture with a rect. The rect is in Points.
     * @param texture - * @param rect - */
    setTextureWithRect: function (texture: any, rect: any) {
        var locTexture = this._texture;
        if (locTexture !== texture) {
            this._texture = texture;
            this._updateBlendFunc();
        }
        this.initTexCoordsWithRect(rect);
    },

    /**
     * listen the event that coming to foreground on Android  (An empty function for native)
     * @param obj - */
    listenBackToForeground: function (obj: any) {
        //do nothing
    }
});

var _p = ParticleSystem.prototype;

// Extended properties
/** @expose */
_p.opacityModifyRGB;
defineGetterSetter(_p, "opacityModifyRGB", _p.isOpacityModifyRGB, _p.setOpacityModifyRGB);
/** @expose */
_p.batchNode;
defineGetterSetter(_p, "batchNode", _p.getBatchNode, _p.setBatchNode);
/** @expose */
_p.drawMode;
defineGetterSetter(_p, "drawMode", _p.getDrawMode, _p.setDrawMode);
/** @expose */
_p.shapeType;
defineGetterSetter(_p, "shapeType", _p.getShapeType, _p.setShapeType);
/** @expose */
_p.active;
defineGetterSetter(_p, "active", _p.isActive);
/** @expose */
_p.sourcePos;
defineGetterSetter(_p, "sourcePos", _p.getSourcePosition, _p.setSourcePosition);
/** @expose */
_p.posVar;
defineGetterSetter(_p, "posVar", _p.getPosVar, _p.setPosVar);
/** @expose */
_p.gravity;
defineGetterSetter(_p, "gravity", _p.getGravity, _p.setGravity);
/** @expose */
_p.speed;
defineGetterSetter(_p, "speed", _p.getSpeed, _p.setSpeed);
/** @expose */
_p.speedVar;
defineGetterSetter(_p, "speedVar", _p.getSpeedVar, _p.setSpeedVar);
/** @expose */
_p.tangentialAccel;
defineGetterSetter(_p, "tangentialAccel", _p.getTangentialAccel, _p.setTangentialAccel);
/** @expose */
_p.tangentialAccelVar;
defineGetterSetter(_p, "tangentialAccelVar", _p.getTangentialAccelVar, _p.setTangentialAccelVar);
/** @expose */
_p.radialAccel;
defineGetterSetter(_p, "radialAccel", _p.getRadialAccel, _p.setRadialAccel);
/** @expose */
_p.radialAccelVar;
defineGetterSetter(_p, "radialAccelVar", _p.getRadialAccelVar, _p.setRadialAccelVar);
/** @expose */
_p.rotationIsDir;
defineGetterSetter(_p, "rotationIsDir", _p.getRotationIsDir, _p.setRotationIsDir);
/** @expose */
_p.startRadius;
defineGetterSetter(_p, "startRadius", _p.getStartRadius, _p.setStartRadius);
/** @expose */
_p.startRadiusVar;
defineGetterSetter(_p, "startRadiusVar", _p.getStartRadiusVar, _p.setStartRadiusVar);
/** @expose */
_p.endRadius;
defineGetterSetter(_p, "endRadius", _p.getEndRadius, _p.setEndRadius);
/** @expose */
_p.endRadiusVar;
defineGetterSetter(_p, "endRadiusVar", _p.getEndRadiusVar, _p.setEndRadiusVar);
/** @expose */
_p.rotatePerS;
defineGetterSetter(_p, "rotatePerS", _p.getRotatePerSecond, _p.setRotatePerSecond);
/** @expose */
_p.rotatePerSVar;
defineGetterSetter(_p, "rotatePerSVar", _p.getRotatePerSecondVar, _p.setRotatePerSecondVar);
/** @expose */
_p.startColor;
defineGetterSetter(_p, "startColor", _p.getStartColor, _p.setStartColor);
/** @expose */
_p.startColorVar;
defineGetterSetter(_p, "startColorVar", _p.getStartColorVar, _p.setStartColorVar);
/** @expose */
_p.endColor;
defineGetterSetter(_p, "endColor", _p.getEndColor, _p.setEndColor);
/** @expose */
_p.endColorVar;
defineGetterSetter(_p, "endColorVar", _p.getEndColorVar, _p.setEndColorVar);
/** @expose */
_p.totalParticles;
defineGetterSetter(_p, "totalParticles", _p.getTotalParticles, _p.setTotalParticles);
/** @expose */
_p.texture;
defineGetterSetter(_p, "texture", _p.getTexture, _p.setTexture);


/**
 * <p> return the string found by key in dict. <br/>
 *    This plist files can be create manually or with Particle Designer:<br/>
 *    http://particledesigner.71squared.com/<br/>
 * </p>
 * @deprecated since v3.0 please use new ParticleSystem(plistFile) instead.
 * @param plistFile - * @returns {ParticleSystem}
 */
ParticleSystem.create = function (plistFile: any) {
    return new ParticleSystem(plistFile);
};

/**
 * <p> return the string found by key in dict. <br/>
 *    This plist files can be create manually or with Particle Designer:<br/>
 *    http://particledesigner.71squared.com/<br/>
 * </p>
 * @deprecated since v3.0 please use new ParticleSystem(plistFile) instead.
 * @function
 * @param plistFile - * @returns {ParticleSystem}
 */
ParticleSystem.createWithTotalParticles = ParticleSystem.create;

// Different modes
/**
 * Mode A:Gravity + Tangential Accel + Radial Accel
 * @Class
 * @Construct
 * @param {Point} [gravity=] Gravity value.
 * @param {Number} [speed=0] speed of each particle.
 * @param {Number} [speedVar=0] speed variance of each particle.
 * @param {Number} [tangentialAccel=0] tangential acceleration of each particle.
 * @param {Number} [tangentialAccelVar=0] tangential acceleration variance of each particle.
 * @param {Number} [radialAccel=0] radial acceleration of each particle.
 * @param {Number} [radialAccelVar=0] radial acceleration variance of each particle.
 * @param {boolean} [rotationIsDir=false]
 */
ParticleSystem.ModeA = function (gravity: any, speed: any, speedVar: any, tangentialAccel: any, tangentialAccelVar: any, radialAccel: any, radialAccelVar: any, rotationIsDir: any) {
    /** Gravity value. Only available in 'Gravity' mode. */
    this.gravity = gravity ? gravity : p(0, 0);
    /** speed of each particle. Only available in 'Gravity' mode.  */
    this.speed = speed || 0;
    /** speed variance of each particle. Only available in 'Gravity' mode. */
    this.speedVar = speedVar || 0;
    /** tangential acceleration of each particle. Only available in 'Gravity' mode. */
    this.tangentialAccel = tangentialAccel || 0;
    /** tangential acceleration variance of each particle. Only available in 'Gravity' mode. */
    this.tangentialAccelVar = tangentialAccelVar || 0;
    /** radial acceleration of each particle. Only available in 'Gravity' mode. */
    this.radialAccel = radialAccel || 0;
    /** radial acceleration variance of each particle. Only available in 'Gravity' mode. */
    this.radialAccelVar = radialAccelVar || 0;
    /** set the rotation of each particle to its direction Only available in 'Gravity' mode. */
    this.rotationIsDir = rotationIsDir || false;
};

/**
 * Mode B: circular movement (gravity, radial accel and tangential accel don't are not used in this mode)
 * @Class
 * @Construct
 * @param {Number} [startRadius=0] The starting radius of the particles.
 * @param {Number} [startRadiusVar=0] The starting radius variance of the particles.
 * @param {Number} [endRadius=0] The ending radius of the particles.
 * @param {Number} [endRadiusVar=0] The ending radius variance of the particles.
 * @param {Number} [rotatePerSecond=0] Number of degrees to rotate a particle around the source pos per second.
 * @param {Number} [rotatePerSecondVar=0] Variance in degrees for rotatePerSecond.
 */
ParticleSystem.ModeB = function (startRadius: any, startRadiusVar: any, endRadius: any, endRadiusVar: any, rotatePerSecond: any, rotatePerSecondVar: any) {
    /** The starting radius of the particles. Only available in 'Radius' mode. */
    this.startRadius = startRadius || 0;
    /** The starting radius variance of the particles. Only available in 'Radius' mode. */
    this.startRadiusVar = startRadiusVar || 0;
    /** The ending radius of the particles. Only available in 'Radius' mode. */
    this.endRadius = endRadius || 0;
    /** The ending radius variance of the particles. Only available in 'Radius' mode. */
    this.endRadiusVar = endRadiusVar || 0;
    /** Number of degress to rotate a particle around the source pos per second. Only available in 'Radius' mode. */
    this.rotatePerSecond = rotatePerSecond || 0;
    /** Variance in degrees for rotatePerSecond. Only available in 'Radius' mode. */
    this.rotatePerSecondVar = rotatePerSecondVar || 0;
};

/**
 * Shape Mode of Particle Draw
 * @constant
 * @type Number
 */
ParticleSystem.SHAPE_MODE = 0;

/**
 * Texture Mode of Particle Draw
 * @constant
 * @type Number
 */
ParticleSystem.TEXTURE_MODE = 1;

/**
 * Star Shape for ShapeMode of Particle
 * @constant
 * @type Number
 */
ParticleSystem.STAR_SHAPE = 0;

/**
 * Ball Shape for ShapeMode of Particle
 * @constant
 * @type Number
 */
ParticleSystem.BALL_SHAPE = 1;

/**
 * The Particle emitter lives forever
 * @constant
 * @type Number
 */
ParticleSystem.DURATION_INFINITY = -1;

/**
 * The starting size of the particle is equal to the ending size
 * @constant
 * @type Number
 */
ParticleSystem.START_SIZE_EQUAL_TO_END_SIZE = -1;

/**
 * The starting radius of the particle is equal to the ending radius
 * @constant
 * @type Number
 */
ParticleSystem.START_RADIUS_EQUAL_TO_END_RADIUS = -1;

/**
 * Gravity mode (A mode)
 * @constant
 * @type Number
 */
ParticleSystem.MODE_GRAVITY = 0;

/**
 * Radius mode (B mode)
 * @constant
 * @type Number
 */
ParticleSystem.MODE_RADIUS = 1;

/**
 * Living particles are attached to the world and are unaffected by emitter repositioning.
 * @constant
 * @type Number
 */
ParticleSystem.TYPE_FREE = 0;

/**
 * Living particles are attached to the world but will follow the emitter repositioning.<br/>
 * Use case: Attach an emitter to an sprite, and you want that the emitter follows the sprite.
 * @constant
 * @type Number
 */
ParticleSystem.TYPE_RELATIVE = 1;

/**
 * Living particles are attached to the emitter and are translated along with it.
 * @constant
 * @type Number
 */
ParticleSystem.TYPE_GROUPED = 2;
