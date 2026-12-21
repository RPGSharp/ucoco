// Core domain barrel for the ucoco namespace; getter descriptors preserve lazy binding.

import { EventHelper } from './event-manager/uEventHelper.js'
import { _convertResponseBodyToText } from './utils/BinaryLoader.js'
import { Class, clone, defineGetterSetter, inject } from './platform/uClass.js'
import { FMT_JPG, FMT_PNG, FMT_RAWDATA, FMT_TIFF, FMT_UNKNOWN, FMT_WEBP, KEY, _tmp, associateWithNative, getImageFormatByData } from './platform/uCommon.js'
import { Point, Rect, Size, _rectEqualToZero, p, pointEqualToPoint, rect, rectContainsPoint, rectContainsRect, rectEqualToRect, rectGetMaxX, rectGetMaxY, rectGetMidX, rectGetMidY, rectGetMinX, rectGetMinY, rectIntersection, rectIntersectsRect, rectOverlapsRect, rectUnion, size, sizeEqualToSize } from './cocoa/uGeometry.js'
import { PlistParser, SAXParser, plistParser, saxParser } from './platform/uSAXParser.js'
import { _binaryLoader, _csbLoader, _fontLoader, _imgLoader, _jsLoader, _jsonLoader, _plistLoader, _serverImgLoader, _txtLoader } from './platform/uLoaders.js'
import { COCOSNODE_RENDER_SUBPIXEL, DEFAULT_ENGINE, DIRECTOR_FPS_INTERVAL, DIRECTOR_STATS_POSITION, DRAWNODE_TOTAL_VERTICES, ENABLE_GL_STATE_CACHE, ENABLE_STACKABLE_ACTIONS, ENGINE_VERSION, FIX_ARTIFACTS_BY_STRECHING_TEXEL, LABELATLAS_DEBUG_DRAW, LABELBMFONT_DEBUG_DRAW, OPTIMIZE_BLEND_FUNC_FOR_PREMULTIPLIED_ALPHA, RETINA_DISPLAY_FILENAME_SUFFIX, SPRITEBATCHNODE_DEBUG_DRAW, SPRITEBATCHNODE_RENDER_SUBPIXEL, SPRITE_DEBUG_DRAW, TEXTURE_ATLAS_USE_TRIANGLE_STRIP, TEXTURE_ATLAS_USE_VAO, TEXTURE_NPOT_SUPPORT, USE_LA88_LABELS } from './platform/uConfig.js'
import { $, $new } from './platform/MiniFramework.js'
import { ATTRIBUTE_NAME_COLOR, ATTRIBUTE_NAME_MVMAT, ATTRIBUTE_NAME_POSITION, ATTRIBUTE_NAME_TEX_COORD, BATCH_VERTEX_COUNT, BLEND_DST, BLEND_SRC, CLAMP_TO_EDGE, CONCURRENCY_HTTP_REQUEST_COUNT, CURRENT_ITEM, DEG, DISABLE_TAG, DST_ALPHA, DST_COLOR, FLT_EPSILON, FLT_MAX, FLT_MIN, GL_ALL, INVALID_INDEX, ITEM_SIZE, LINEAR, MIRRORED_REPEAT, NORMAL_TAG, ONE, ONE_MINUS_CONSTANT_ALPHA, ONE_MINUS_CONSTANT_COLOR, ONE_MINUS_DST_ALPHA, ONE_MINUS_DST_COLOR, ONE_MINUS_SRC_ALPHA, ONE_MINUS_SRC_COLOR, ORIENTATION_AUTO, ORIENTATION_LANDSCAPE, ORIENTATION_PORTRAIT, PI, RAD, REPEAT, REPEAT_FOREVER, SELECTED_TAG, SHADER_POSITION_COLOR, SHADER_POSITION_LENGTHTEXTURECOLOR, SHADER_POSITION_TEXTURE, SHADER_POSITION_TEXTUREA8COLOR, SHADER_POSITION_TEXTURECOLOR, SHADER_POSITION_TEXTURECOLORALPHATEST, SHADER_POSITION_TEXTURE_UCOLOR, SHADER_POSITION_UCOLOR, SHADER_SPRITE_POSITION_COLOR, SHADER_SPRITE_POSITION_TEXTURECOLOR, SHADER_SPRITE_POSITION_TEXTURECOLORALPHATEST, SHADER_SPRITE_POSITION_TEXTURECOLOR_GRAY, SRC_ALPHA, SRC_ALPHA_SATURATE, SRC_COLOR, UINT_MAX, UNIFORM_ALPHA_TEST_VALUE_S, UNIFORM_COSTIME, UNIFORM_COSTIME_S, UNIFORM_MAX, UNIFORM_MVMATRIX, UNIFORM_MVMATRIX_S, UNIFORM_MVPMATRIX, UNIFORM_MVPMATRIX_S, UNIFORM_PMATRIX, UNIFORM_PMATRIX_S, UNIFORM_RANDOM01, UNIFORM_RANDOM01_S, UNIFORM_SAMPLER, UNIFORM_SAMPLER_S, UNIFORM_SINTIME, UNIFORM_SINTIME_S, UNIFORM_TIME, UNIFORM_TIME_S, VERTEX_ATTRIB_COLOR, VERTEX_ATTRIB_FLAG_COLOR, VERTEX_ATTRIB_FLAG_NONE, VERTEX_ATTRIB_FLAG_POSITION, VERTEX_ATTRIB_FLAG_POS_COLOR_TEX, VERTEX_ATTRIB_FLAG_TEX_COORDS, VERTEX_ATTRIB_MAX, VERTEX_ATTRIB_POSITION, VERTEX_ATTRIB_TEX_COORDS, ZERO, ZOOM_ACTION_TAG, _pointPixelsToPointsOut, _sizePixelsToPointsOut, arrayAppendObjectsToIndex, arrayRemoveArray, arrayRemoveObject, arrayVerifyType, checkGLErrorDebug, contentScaleFactor, copyArray, degreesToRadians, disableDefaultGLStates, enableDefaultGLStates, incrementGLDraws, lerp, nodeDrawSetup, pointPixelsToPoints, pointPointsToPixels, radiansToDegrees, radiansToDegress, rand, random0To1, randomMinus1To1, rectPixelsToPoints, rectPointsToPixels, sizePixelsToPoints, sizePointsToPixels, swap } from './platform/uMacro.js'
import { Acceleration, BlendFunc, Color, FontDefinition, Quad2, Quad3, TEXT_ALIGNMENT_CENTER, TEXT_ALIGNMENT_LEFT, TEXT_ALIGNMENT_RIGHT, Tex2F, V2F_C4B_T2F, V2F_C4B_T2F_Triangle, V3F_C4B_T2F, V3F_C4B_T2F_Quad, V3F_C4B_T2F_QuadCopy, V3F_C4B_T2F_QuadZero, V3F_C4B_T2F_QuadsCopy, VERTICAL_TEXT_ALIGNMENT_BOTTOM, VERTICAL_TEXT_ALIGNMENT_CENTER, VERTICAL_TEXT_ALIGNMENT_TOP, Vertex2F, Vertex3F, _Dictionary, _WebGLColor, blendFuncDisable, color, colorEqual, colorToHex, hexToColor, tex2, vertex2, vertex3 } from './platform/uTypes.js'
import { ContainerStrategy, ContentStrategy, DENSITYDPI_DEVICE, DENSITYDPI_HIGH, DENSITYDPI_LOW, DENSITYDPI_MEDIUM, EGLView, ResolutionPolicy, Touches, TouchesIntergerDict } from './platform/uEGLView.js'
import { screen } from './platform/uScreen.js'
import { visibleRect } from './platform/uVisibleRect.js'
import { UIInterfaceOrientationLandscapeLeft, UIInterfaceOrientationLandscapeRight, UIInterfaceOrientationPortrait, UIInterfaceOrientationPortraitUpsideDown, inputManager } from './platform/uInputManager.js'
import './platform/uInputExtension.js'
import { AffineTransform, _pointApplyAffineTransform, _rectApplyAffineTransformIn, affineTransformConcat, affineTransformConcatIn, affineTransformEqualToTransform, affineTransformIdentity, affineTransformInvert, affineTransformInvertOut, affineTransformMake, affineTransformMakeIdentity, affineTransformRotate, affineTransformScale, affineTransformTranslate, pointApplyAffineTransform, rectApplyAffineTransform, sizeApplyAffineTransform } from './cocoa/uAffineTransform.js'
import { POINT_EPSILON, clampf, pAdd, pAddIn, pAngle, pAngleSigned, pClamp, pCompMult, pCompOp, pCross, pDistance, pDistanceSQ, pDot, pForAngle, pFromSize, pFuzzyEqual, pIn, pIntersectPoint, pLength, pLengthSQ, pLerp, pLineIntersect, pMidpoint, pMult, pMultIn, pNeg, pNormalize, pNormalizeIn, pPerp, pProject, pRPerp, pRotate, pRotateByAngle, pSameAs, pSegmentIntersect, pSub, pSubIn, pToAngle, pUnrotate, pZeroIn } from './support/uPointExtension.js'
import { vertexLineIntersect, vertexLineToPolygon, vertexListIsClockwise } from './support/uVertex.js'
import { CGAffineToGL, GLToCGAffine } from './support/TransformUtils.js'
import { Touch } from './event-manager/uTouch.js'
import { Event, EventCustom, EventFocus, EventMouse, EventTouch } from './event-manager/uEvent.js'
import { EventListener, _EventListenerCustom, _EventListenerFocus, _EventListenerMouse, _EventListenerTouchAllAtOnce, _EventListenerTouchOneByOne } from './event-manager/uEventListener.js'
import { _EventListenerVector, eventManager } from './event-manager/uEventManager.js'
import { EventAcceleration, EventKeyboard, _EventListenerAcceleration, _EventListenerKeyboard } from './event-manager/uEventExtension.js'
import './renderer/GlobalVertexBuffer.js'
import { CanvasContextWrapper, rendererCanvas } from './renderer/RendererCanvas.js'
import { rendererWebGL } from './renderer/RendererWebGL.js'
import { DirtyRegion, Region } from './renderer/DirtyRegion.js'
import './base-nodes/BaseNodesPropertyDefine.js'
import { NODE_TAG_INVALID, Node, s_globalOrderOfArrival } from './base-nodes/uNode.js'
import { CustomRenderCmd } from './base-nodes/uNodeCanvasRenderCmd.js'
import './base-nodes/uNodeWebGLRenderCmd.js'
import { AtlasNode } from './base-nodes/uAtlasNode.js'
import './base-nodes/uAtlasNodeCanvasRenderCmd.js'
import './base-nodes/uAtlasNodeWebGLRenderCmd.js'
import './textures/TexturesWebGL.js'
import './textures/TexturesPropertyDefine.js'
import { ALIGN_BOTTOM, ALIGN_BOTTOM_LEFT, ALIGN_BOTTOM_RIGHT, ALIGN_CENTER, ALIGN_LEFT, ALIGN_RIGHT, ALIGN_TOP, ALIGN_TOP_LEFT, ALIGN_TOP_RIGHT, PVRHaveAlphaPremultiplied_, Texture2D } from './textures/uTexture2D.js'
import { textureCache } from './textures/uTextureCache.js'
import { TextureAtlas } from './textures/uTextureAtlas.js'
import { Scene } from './scenes/uScene.js'
import { LoaderScene } from './scenes/uLoaderScene.js'
import { Layer, LayerColor, LayerGradient, LayerMultiplex } from './layers/uLayer.js'
import './layers/uLayerCanvasRenderCmd.js'
import './layers/uLayerWebGLRenderCmd.js'
import './sprites/SpritesPropertyDefine.js'
import { Sprite } from './sprites/uSprite.js'
import './sprites/uSpriteCanvasRenderCmd.js'
import './sprites/uSpriteWebGLRenderCmd.js'
import { SpriteBatchNode } from './sprites/uSpriteBatchNode.js'
import { BakeSprite } from './sprites/uBakeSprite.js'
import { Animation, AnimationFrame } from './sprites/uAnimation.js'
import { animationCache } from './sprites/uAnimationCache.js'
import { SpriteFrame } from './sprites/uSpriteFrame.js'
import { spriteFrameCache } from './sprites/uSpriteFrameCache.js'
import { configuration } from './uConfiguration.js'
import { Director, DisplayLinkDirector, defaultFPS, g_NumberOfDraws } from './uDirector.js'
import './uDirectorCanvas.js'
import { DirectorDelegate } from './uDirectorWebGL.js'
import { Scheduler } from './uScheduler.js'
import { DrawingPrimitiveCanvas, PI2 } from './uDrawingPrimitivesCanvas.js'
import { DrawingPrimitiveWebGL } from './uDrawingPrimitivesWebGL.js'
import './labelttf/LabelTTFPropertyDefine.js'
import { LabelTTF } from './labelttf/uLabelTTF.js'
import './labelttf/uLabelTTFCanvasRenderCmd.js'
import './labelttf/uLabelTTFWebGLRenderCmd.js'
import { ActionManager, HashElement } from './uActionManager.js'
import { profiler } from './utils/uProfiler.js'
import { ACTION_TAG_INVALID, Action, FiniteTimeAction, Follow, Speed, action, follow, speed } from '../actions/uAction.js'
import { ActionInterval, Animate, BezierBy, BezierTo, Blink, DelayTime, FadeIn, FadeOut, FadeTo, JumpBy, JumpTo, MoveBy, MoveTo, Repeat, RepeatForever, ReverseTime, RotateBy, RotateTo, ScaleBy, ScaleTo, Sequence, SkewBy, SkewTo, Spawn, TargetedAction, TintBy, TintTo, actionInterval, animate, bezierAt, bezierBy, bezierTo, blink, delayTime, fadeIn, fadeOut, fadeTo, jumpBy, jumpTo, moveBy, moveTo, repeat, repeatForever, reverseTime, rotateBy, rotateTo, scaleBy, scaleTo, sequence, skewBy, skewTo, spawn, targetedAction, tintBy, tintTo } from '../actions/uActionInterval.js'
import { ActionInstant, CallFunc, FlipX, FlipY, Hide, Place, RemoveSelf, Show, ToggleVisibility, callFunc, flipX, flipY, hide, place, removeSelf, show, toggleVisibility } from '../actions/uActionInstant.js'
import { ActionEase, EaseBackIn, EaseBackInOut, EaseBackOut, EaseBezierAction, EaseBounce, EaseBounceIn, EaseBounceInOut, EaseBounceOut, EaseCircleActionIn, EaseCircleActionInOut, EaseCircleActionOut, EaseCubicActionIn, EaseCubicActionInOut, EaseCubicActionOut, EaseElastic, EaseElasticIn, EaseElasticInOut, EaseElasticOut, EaseExponentialIn, EaseExponentialInOut, EaseExponentialOut, EaseIn, EaseInOut, EaseOut, EaseQuadraticActionIn, EaseQuadraticActionInOut, EaseQuadraticActionOut, EaseQuarticActionIn, EaseQuarticActionInOut, EaseQuarticActionOut, EaseQuinticActionIn, EaseQuinticActionInOut, EaseQuinticActionOut, EaseRateAction, EaseSineIn, EaseSineInOut, EaseSineOut, _bounceTime, _easeBackInObj, _easeBackInOutObj, _easeBackOutObj, _easeBounceInObj, _easeBounceInOutObj, _easeBounceOutObj, _easeCircleActionIn, _easeCircleActionInOut, _easeCircleActionOut, _easeCubicActionIn, _easeCubicActionInOut, _easeCubicActionOut, _easeElasticInObj, _easeElasticOutObj, _easeExponentialInObj, _easeExponentialInOutObj, _easeExponentialOutObj, _easeQuadraticActionIn, _easeQuadraticActionInOut, _easeQuadraticActionOut, _easeQuarticActionIn, _easeQuarticActionInOut, _easeQuarticActionOut, _easeQuinticActionIn, _easeQuinticActionInOut, _easeQuinticActionOut, _easeSineInObj, _easeSineInOutObj, _easeSineOutObj, actionEase, easeBackIn, easeBackInOut, easeBackOut, easeBezierAction, easeBounceIn, easeBounceInOut, easeBounceOut, easeCircleActionIn, easeCircleActionInOut, easeCircleActionOut, easeCubicActionIn, easeCubicActionInOut, easeCubicActionOut, easeElasticIn, easeElasticInOut, easeElasticOut, easeExponentialIn, easeExponentialInOut, easeExponentialOut, easeIn, easeInOut, easeOut, easeQuadraticActionIn, easeQuadraticActionInOut, easeQuadraticActionOut, easeQuarticActionIn, easeQuarticActionInOut, easeQuarticActionOut, easeQuinticActionIn, easeQuinticActionInOut, easeQuinticActionOut, easeRateAction, easeSineIn, easeSineInOut, easeSineOut } from '../actions/uActionEase.js'
import { CardinalSplineBy, CardinalSplineTo, CatmullRomBy, CatmullRomTo, cardinalSplineAt, cardinalSplineBy, cardinalSplineTo, catmullRomBy, catmullRomTo, cloneControlPoints, copyControlPoints, getControlPointAt, reverseControlPoints, reverseControlPointsInline } from '../actions/uActionCatmullRom.js'
import { ActionTween, ActionTweenDelegate, actionTween } from '../actions/uActionTween.js'
import { math } from '../kazmath/Utility.js'
import '../kazmath/Vec2.js'
import { kmVec3 } from '../kazmath/Vec3.js'
import { kmVec4 } from '../kazmath/Vec4.js'
import '../kazmath/Ray2.js'
import { kmMat3 } from '../kazmath/Mat3.js'
import { getMat4MultiplyValue, kmMat4, kmMat4Assign, kmMat4Identity, kmMat4Inverse, kmMat4LookAt, kmMat4Multiply, kmMat4OrthographicProjection, kmMat4PerspectiveProjection, kmMat4RotationAxisAngle, kmMat4Translation } from '../kazmath/Mat4.js'
import { kmPlane } from '../kazmath/Plane.js'
import { kmQuaternion } from '../kazmath/Quaternion.js'
import '../kazmath/Aabb.js'
import { km_mat4_stack, km_mat4_stack_pop, km_mat4_stack_push, km_mat4_stack_release } from '../kazmath/gl/Mat4Stack.js'
import { KM_GL_MODELVIEW, KM_GL_PROJECTION, KM_GL_TEXTURE, current_stack, initialized, kmGLFreeAll, kmGLGetMatrix, kmGLLoadIdentity, kmGLLoadMatrix, kmGLMatrixMode, kmGLMultMatrix, kmGLPopMatrix, kmGLPushMatrix, kmGLPushMatrixWitMat4, kmGLRotatef, kmGLScalef, kmGLTranslatef, lazyInitialize, modelview_matrix_stack, projection_matrix_stack, texture_matrix_stack } from '../kazmath/gl/Matrix.js'
import { SHADEREX_SWITCHMASK_FRAG, SHADER_POSITION_COLOR_FRAG, SHADER_POSITION_COLOR_LENGTH_TEXTURE_FRAG, SHADER_POSITION_COLOR_LENGTH_TEXTURE_VERT, SHADER_POSITION_COLOR_VERT, SHADER_POSITION_TEXTURE_A8COLOR_FRAG, SHADER_POSITION_TEXTURE_A8COLOR_VERT, SHADER_POSITION_TEXTURE_COLOR_ALPHATEST_FRAG, SHADER_POSITION_TEXTURE_COLOR_FRAG, SHADER_POSITION_TEXTURE_COLOR_VERT, SHADER_POSITION_TEXTURE_FRAG, SHADER_POSITION_TEXTURE_UCOLOR_FRAG, SHADER_POSITION_TEXTURE_UCOLOR_VERT, SHADER_POSITION_TEXTURE_VERT, SHADER_POSITION_UCOLOR_FRAG, SHADER_POSITION_UCOLOR_VERT, SHADER_SPRITE_POSITION_COLOR_VERT, SHADER_SPRITE_POSITION_TEXTURE_COLOR_GRAY_FRAG, SHADER_SPRITE_POSITION_TEXTURE_COLOR_VERT } from '../shaders/uShaders.js'
import { shaderCache } from '../shaders/uShaderCache.js'
import { GLProgram, setProgram } from '../shaders/uGLProgram.js'
import { GLProgramState, UniformValue } from '../shaders/uGLProgramState.js'
import { MAX_ACTIVETEXTURE, _GLServerState, _blendingDest, _blendingSource, _currentBoundTexture, _currentProjectionMatrix, _currentShaderProgram, _uVAO, glBindTexture2D, glBindTexture2DN, glBindVAO, glBlendFunc, glBlendFuncForParticle, glBlendResetToCache, glDeleteProgram, glDeleteTexture, glDeleteTextureN, glEnable, glInvalidateStateCache, glUseProgram, setBlending, setProjectionMatrixDirty } from '../shaders/uGLStateCache.js'
import { Grid3D, GridBase, TiledGrid3D } from '../effects/uGrid.js'
import { Grabber } from '../effects/uGrabber.js'
import { IMAGE_FORMAT_JPEG, IMAGE_FORMAT_PNG, IMAGE_FORMAT_RAWDATA, NextPOT, RenderTexture } from '../render-texture/uRenderTexture.js'
import '../render-texture/uRenderTextureCanvasRenderCmd.js'
import '../render-texture/uRenderTextureWebGLRenderCmd.js'
import { Grid3DAction, GridAction, ReuseGrid, StopGrid, TiledGrid3DAction, grid3DAction, gridAction, reuseGrid, stopGrid, tiledGrid3DAction } from '../actions3d/uActionGrid.js'
import { FlipX3D, FlipY3D, Lens3D, Liquid, Ripple3D, Shaky3D, Twirl, Waves, Waves3D, flipX3D, flipY3D, lens3D, liquid, ripple3D, shaky3D, twirl, waves, waves3D } from '../actions3d/uActionGrid3D.js'
import { FadeOutBLTiles, FadeOutDownTiles, FadeOutTRTiles, FadeOutUpTiles, JumpTiles3D, ShakyTiles3D, ShatteredTiles3D, ShuffleTiles, SplitCols, SplitRows, Tile, TurnOffTiles, WavesTiles3D, fadeOutBLTiles, fadeOutDownTiles, fadeOutTRTiles, fadeOutUpTiles, jumpTiles3D, shakyTiles3D, shatteredTiles3D, shuffleTiles, splitCols, splitRows, turnOffTiles, wavesTiles3D } from '../actions3d/uActionTiledGrid.js'
import { PageTurn3D, pageTurn3D } from '../actions3d/uActionPageTurn3D.js'
import { Audio, audioEngine } from '../audio/uAudio.js'
import { DrawNode, _DrawNodeElement } from '../shape-nodes/uDrawNode.js'
import '../shape-nodes/uDrawNodeCanvasRenderCmd.js'
import '../shape-nodes/uDrawNodeWebGLRenderCmd.js'
import { ClippingNode } from '../clipping-nodes/uClippingNode.js'
import '../clipping-nodes/uClippingNodeCanvasRenderCmd.js'
import { stencilBits } from '../clipping-nodes/uClippingNodeWebGLRenderCmd.js'
import { Codec, StringToArray, unzip, unzipAsArray, unzipBase64, unzipBase64AsArray } from '../compression/ZipUtils.js'
import { uint8ArrayToUint32Array } from '../compression/Base64.js'
import '../kazmath/Vec3SIMD.js'
import { getMat4MultiplyValueSIMD, kmMat4AssignSIMD, kmMat4InverseSIMD, kmMat4LookAtSIMD, kmMat4MultiplySIMD } from '../kazmath/Mat4SIMD.js'
import '../kazmath/SIMDPolyfill.js'
import { FntFrameCache, LabelBMFont } from '../labels/uLabelBMFont.js'
import '../labels/uLabelBMFontCanvasRenderCmd.js'
import '../labels/uLabelBMFontWebGLRenderCmd.js'
import { LabelAtlas } from '../labels/uLabelAtlas.js'
import '../labels/uLabelAtlasCanvasRenderCmd.js'
import '../labels/uLabelAtlasWebGLRenderCmd.js'
import { MenuItem, MenuItemAtlasFont, MenuItemFont, MenuItemImage, MenuItemLabel, MenuItemSprite, MenuItemToggle, _globalFontName, _globalFontNameRelease, _globalFontSize } from '../menus/uMenuItem.js'
import { DEFAULT_PADDING, MENU_HANDLER_PRIORITY, MENU_STATE_TRACKING_TOUCH, MENU_STATE_WAITING, Menu } from '../menus/uMenu.js'
import { MotionStreak } from '../motion-streak/uMotionStreak.js'
import '../motion-streak/uMotionStreakWebGLRenderCmd.js'
import { NodeGrid } from '../node-grid/uNodeGrid.js'
import '../node-grid/uNodeGridWebGLRenderCmd.js'
import { ParallaxNode, PointObject } from '../parallax/uParallaxNode.js'
import '../parallax/uParallaxNodeRenderCmd.js'
import { PNGReader } from '../particle/uPNGReader.js'
import { tiffReader } from '../particle/uTIFFReader.js'
import { Particle, ParticleSystem } from '../particle/uParticleSystem.js'
import '../particle/uParticleSystemCanvasRenderCmd.js'
import '../particle/uParticleSystemWebGLRenderCmd.js'
import { ParticleExplosion, ParticleFire, ParticleFireworks, ParticleFlower, ParticleGalaxy, ParticleMeteor, ParticleRain, ParticleSmoke, ParticleSnow, ParticleSpiral, ParticleSun } from '../particle/uParticleExamples.js'
import { PARTICLE_DEFAULT_CAPACITY, ParticleBatchNode } from '../particle/uParticleBatchNode.js'
import '../particle/uParticleBatchNodeCanvasRenderCmd.js'
import '../particle/uParticleBatchNodeWebGLRenderCmd.js'
import { ProgressTimer } from '../progress-timer/uProgressTimer.js'
import { ProgressFromTo, ProgressTo, progressFromTo, progressTo } from '../progress-timer/uActionProgressTimer.js'
import '../progress-timer/uProgressTimerCanvasRenderCmd.js'
import '../progress-timer/uProgressTimerWebGLRenderCmd.js'
import { IMEDelegate, IMEDispatcher, IMEKeyboardNotificationInfo, imeDispatcher } from '../text-input/uIMEDispatcher.js'
import { TextFieldDelegate, TextFieldTTF } from '../text-input/uTextFieldTTF.js'
import '../compression/Gzip.js'
import { BinaryStreamReader, ImageTGA, TGA_ERROR_COMPRESSED_FILE, TGA_ERROR_FILE_OPEN, TGA_ERROR_INDEXED_COLOR, TGA_ERROR_MEMORY, TGA_ERROR_READING_FILE, TGA_OK, __getSubArray, __setDataToArray, tgaDestroy, tgaFlipImage, tgaLoadHeader, tgaLoadImageData, tgaLoadRLEImageData, tgaRGBtogreyscale } from '../tilemap/uTGAlib.js'
import { TMXTiledMap, TMX_ORIENTATION_HEX, TMX_ORIENTATION_ISO, TMX_ORIENTATION_ORTHO } from '../tilemap/uTMXTiledMap.js'
import { TMXLayerInfo, TMXMapInfo, TMXTilesetInfo, TMX_PROPERTY_LAYER, TMX_PROPERTY_MAP, TMX_PROPERTY_NONE, TMX_PROPERTY_OBJECT, TMX_PROPERTY_OBJECTGROUP, TMX_PROPERTY_TILE, TMX_TILE_DIAGONAL_FLAG, TMX_TILE_FLIPPED_ALL, TMX_TILE_FLIPPED_MASK, TMX_TILE_HORIZONTAL_FLAG, TMX_TILE_VERTICAL_FLAG } from '../tilemap/uTMXXMLParser.js'
import { TMXObjectGroup } from '../tilemap/uTMXObjectGroup.js'
import { TMXLayer } from '../tilemap/uTMXLayer.js'
import '../tilemap/uTMXLayerCanvasRenderCmd.js'
import '../tilemap/uTMXLayerWebGLRenderCmd.js'
import { ADJUST_FACTOR, SCENE_FADE, TRANSITION_ORIENTATION_DOWN_OVER, TRANSITION_ORIENTATION_LEFT_OVER, TRANSITION_ORIENTATION_RIGHT_OVER, TRANSITION_ORIENTATION_UP_OVER, TransitionCrossFade, TransitionFade, TransitionFadeBL, TransitionFadeDown, TransitionFadeTR, TransitionFadeUp, TransitionJumpZoom, TransitionMoveInB, TransitionMoveInL, TransitionMoveInR, TransitionMoveInT, TransitionRotoZoom, TransitionScene, TransitionSceneOriented, TransitionShrinkGrow, TransitionSlideInB, TransitionSlideInL, TransitionSlideInR, TransitionSlideInT, TransitionSplitCols, TransitionSplitRows, TransitionTurnOffTiles } from '../transitions/uTransition.js'
import { SCENE_RADIAL, TransitionProgress, TransitionProgressHorizontal, TransitionProgressInOut, TransitionProgressOutIn, TransitionProgressRadialCCW, TransitionProgressRadialCW, TransitionProgressVertical } from '../transitions/uTransitionProgress.js'
import { TransitionPageTurn } from '../transitions/uTransitionPageTurn.js'
import { io } from 'socket.io-client'

export { $, $new, ACTION_TAG_INVALID, ADJUST_FACTOR, ALIGN_BOTTOM, ALIGN_BOTTOM_LEFT, ALIGN_BOTTOM_RIGHT, ALIGN_CENTER, ALIGN_LEFT, ALIGN_RIGHT, ALIGN_TOP, ALIGN_TOP_LEFT }
export { ALIGN_TOP_RIGHT, ATTRIBUTE_NAME_COLOR, ATTRIBUTE_NAME_MVMAT, ATTRIBUTE_NAME_POSITION, ATTRIBUTE_NAME_TEX_COORD, Acceleration, Action, ActionEase, ActionInstant, ActionInterval, ActionManager, ActionTween }
export { ActionTweenDelegate, AffineTransform, Animate, Animation, AnimationFrame, AtlasNode, Audio, BATCH_VERTEX_COUNT, BLEND_DST, BLEND_SRC, BakeSprite, BezierBy }
export { BezierTo, BinaryStreamReader, BlendFunc, Blink, CGAffineToGL, CLAMP_TO_EDGE, COCOSNODE_RENDER_SUBPIXEL, CONCURRENCY_HTTP_REQUEST_COUNT, CURRENT_ITEM, CallFunc, CanvasContextWrapper, CardinalSplineBy }
export { CardinalSplineTo, CatmullRomBy, CatmullRomTo, Class, ClippingNode, Codec, Color, ContainerStrategy, ContentStrategy, CustomRenderCmd, DEFAULT_ENGINE, DEFAULT_PADDING }
export { DEG, DENSITYDPI_DEVICE, DENSITYDPI_HIGH, DENSITYDPI_LOW, DENSITYDPI_MEDIUM, DIRECTOR_FPS_INTERVAL, DIRECTOR_STATS_POSITION, DISABLE_TAG, DRAWNODE_TOTAL_VERTICES, DST_ALPHA, DST_COLOR, DelayTime }
export { Director, DirectorDelegate, DirtyRegion, DisplayLinkDirector, DrawNode, DrawingPrimitiveCanvas, DrawingPrimitiveWebGL, EGLView, ENABLE_GL_STATE_CACHE, ENABLE_STACKABLE_ACTIONS, ENGINE_VERSION, EaseBackIn }
export { EaseBackInOut, EaseBackOut, EaseBezierAction, EaseBounce, EaseBounceIn, EaseBounceInOut, EaseBounceOut, EaseCircleActionIn, EaseCircleActionInOut, EaseCircleActionOut, EaseCubicActionIn, EaseCubicActionInOut }
export { EaseCubicActionOut, EaseElastic, EaseElasticIn, EaseElasticInOut, EaseElasticOut, EaseExponentialIn, EaseExponentialInOut, EaseExponentialOut, EaseIn, EaseInOut, EaseOut, EaseQuadraticActionIn }
export { EaseQuadraticActionInOut, EaseQuadraticActionOut, EaseQuarticActionIn, EaseQuarticActionInOut, EaseQuarticActionOut, EaseQuinticActionIn, EaseQuinticActionInOut, EaseQuinticActionOut, EaseRateAction, EaseSineIn, EaseSineInOut, EaseSineOut }
export { Event, EventAcceleration, EventCustom, EventFocus, EventHelper, EventKeyboard, EventListener, EventMouse, EventTouch, FIX_ARTIFACTS_BY_STRECHING_TEXEL, FLT_EPSILON, FLT_MAX }
export { FLT_MIN, FMT_JPG, FMT_PNG, FMT_RAWDATA, FMT_TIFF, FMT_UNKNOWN, FMT_WEBP, FadeIn, FadeOut, FadeOutBLTiles, FadeOutDownTiles, FadeOutTRTiles }
export { FadeOutUpTiles, FadeTo, FiniteTimeAction, FlipX, FlipX3D, FlipY, FlipY3D, FntFrameCache, Follow, FontDefinition, GLProgram, GLProgramState }
export { GLToCGAffine, GL_ALL, Grabber, Grid3D, Grid3DAction, GridAction, GridBase, HashElement, Hide, IMAGE_FORMAT_JPEG, IMAGE_FORMAT_PNG, IMAGE_FORMAT_RAWDATA }
export { IMEDelegate, IMEDispatcher, IMEKeyboardNotificationInfo, INVALID_INDEX, ITEM_SIZE, ImageTGA, JumpBy, JumpTiles3D, JumpTo, KEY, KM_GL_MODELVIEW, KM_GL_PROJECTION }
export { KM_GL_TEXTURE, LABELATLAS_DEBUG_DRAW, LABELBMFONT_DEBUG_DRAW, LINEAR, LabelAtlas, LabelBMFont, LabelTTF, Layer, LayerColor, LayerGradient, LayerMultiplex, Lens3D }
export { Liquid, LoaderScene, MAX_ACTIVETEXTURE, MENU_HANDLER_PRIORITY, MENU_STATE_TRACKING_TOUCH, MENU_STATE_WAITING, MIRRORED_REPEAT, Menu, MenuItem, MenuItemAtlasFont, MenuItemFont, MenuItemImage }
export { MenuItemLabel, MenuItemSprite, MenuItemToggle, MotionStreak, MoveBy, MoveTo, NODE_TAG_INVALID, NORMAL_TAG, NextPOT, Node, NodeGrid, ONE }
export { ONE_MINUS_CONSTANT_ALPHA, ONE_MINUS_CONSTANT_COLOR, ONE_MINUS_DST_ALPHA, ONE_MINUS_DST_COLOR, ONE_MINUS_SRC_ALPHA, ONE_MINUS_SRC_COLOR, OPTIMIZE_BLEND_FUNC_FOR_PREMULTIPLIED_ALPHA, ORIENTATION_AUTO, ORIENTATION_LANDSCAPE, ORIENTATION_PORTRAIT, PARTICLE_DEFAULT_CAPACITY, PI }
export { PI2, PNGReader, POINT_EPSILON, PVRHaveAlphaPremultiplied_, PageTurn3D, ParallaxNode, Particle, ParticleBatchNode, ParticleExplosion, ParticleFire, ParticleFireworks, ParticleFlower }
export { ParticleGalaxy, ParticleMeteor, ParticleRain, ParticleSmoke, ParticleSnow, ParticleSpiral, ParticleSun, ParticleSystem, Place, PlistParser, Point, PointObject }
export { ProgressFromTo, ProgressTimer, ProgressTo, Quad2, Quad3, RAD, REPEAT, REPEAT_FOREVER, RETINA_DISPLAY_FILENAME_SUFFIX, Rect, Region, RemoveSelf }
export { RenderTexture, Repeat, RepeatForever, ResolutionPolicy, ReuseGrid, ReverseTime, Ripple3D, RotateBy, RotateTo, SAXParser, SCENE_FADE, SCENE_RADIAL }
export { SELECTED_TAG, SHADEREX_SWITCHMASK_FRAG, SHADER_POSITION_COLOR, SHADER_POSITION_COLOR_FRAG, SHADER_POSITION_COLOR_LENGTH_TEXTURE_FRAG, SHADER_POSITION_COLOR_LENGTH_TEXTURE_VERT, SHADER_POSITION_COLOR_VERT, SHADER_POSITION_LENGTHTEXTURECOLOR, SHADER_POSITION_TEXTURE, SHADER_POSITION_TEXTUREA8COLOR, SHADER_POSITION_TEXTURECOLOR, SHADER_POSITION_TEXTURECOLORALPHATEST }
export { SHADER_POSITION_TEXTURE_A8COLOR_FRAG, SHADER_POSITION_TEXTURE_A8COLOR_VERT, SHADER_POSITION_TEXTURE_COLOR_ALPHATEST_FRAG, SHADER_POSITION_TEXTURE_COLOR_FRAG, SHADER_POSITION_TEXTURE_COLOR_VERT, SHADER_POSITION_TEXTURE_FRAG, SHADER_POSITION_TEXTURE_UCOLOR, SHADER_POSITION_TEXTURE_UCOLOR_FRAG, SHADER_POSITION_TEXTURE_UCOLOR_VERT, SHADER_POSITION_TEXTURE_VERT, SHADER_POSITION_UCOLOR, SHADER_POSITION_UCOLOR_FRAG }
export { SHADER_POSITION_UCOLOR_VERT, SHADER_SPRITE_POSITION_COLOR, SHADER_SPRITE_POSITION_COLOR_VERT, SHADER_SPRITE_POSITION_TEXTURECOLOR, SHADER_SPRITE_POSITION_TEXTURECOLORALPHATEST, SHADER_SPRITE_POSITION_TEXTURECOLOR_GRAY, SHADER_SPRITE_POSITION_TEXTURE_COLOR_GRAY_FRAG, SHADER_SPRITE_POSITION_TEXTURE_COLOR_VERT, SPRITEBATCHNODE_DEBUG_DRAW, SPRITEBATCHNODE_RENDER_SUBPIXEL, SPRITE_DEBUG_DRAW, SRC_ALPHA }
export { SRC_ALPHA_SATURATE, SRC_COLOR, ScaleBy, ScaleTo, Scene, Scheduler, Sequence, Shaky3D, ShakyTiles3D, ShatteredTiles3D, Show, ShuffleTiles }
export { Size, SkewBy, SkewTo, Spawn, Speed, SplitCols, SplitRows, Sprite, SpriteBatchNode, SpriteFrame, StopGrid, StringToArray }
export { TEXTURE_ATLAS_USE_TRIANGLE_STRIP, TEXTURE_ATLAS_USE_VAO, TEXTURE_NPOT_SUPPORT, TEXT_ALIGNMENT_CENTER, TEXT_ALIGNMENT_LEFT, TEXT_ALIGNMENT_RIGHT, TGA_ERROR_COMPRESSED_FILE, TGA_ERROR_FILE_OPEN, TGA_ERROR_INDEXED_COLOR, TGA_ERROR_MEMORY, TGA_ERROR_READING_FILE, TGA_OK }
export { TMXLayer, TMXLayerInfo, TMXMapInfo, TMXObjectGroup, TMXTiledMap, TMXTilesetInfo, TMX_ORIENTATION_HEX, TMX_ORIENTATION_ISO, TMX_ORIENTATION_ORTHO, TMX_PROPERTY_LAYER, TMX_PROPERTY_MAP, TMX_PROPERTY_NONE }
export { TMX_PROPERTY_OBJECT, TMX_PROPERTY_OBJECTGROUP, TMX_PROPERTY_TILE, TMX_TILE_DIAGONAL_FLAG, TMX_TILE_FLIPPED_ALL, TMX_TILE_FLIPPED_MASK, TMX_TILE_HORIZONTAL_FLAG, TMX_TILE_VERTICAL_FLAG, TRANSITION_ORIENTATION_DOWN_OVER, TRANSITION_ORIENTATION_LEFT_OVER, TRANSITION_ORIENTATION_RIGHT_OVER, TRANSITION_ORIENTATION_UP_OVER }
export { TargetedAction, Tex2F, TextFieldDelegate, TextFieldTTF, Texture2D, TextureAtlas, Tile, TiledGrid3D, TiledGrid3DAction, TintBy, TintTo, ToggleVisibility }
export { Touch, Touches, TouchesIntergerDict, TransitionCrossFade, TransitionFade, TransitionFadeBL, TransitionFadeDown, TransitionFadeTR, TransitionFadeUp, TransitionJumpZoom, TransitionMoveInB, TransitionMoveInL }
export { TransitionMoveInR, TransitionMoveInT, TransitionPageTurn, TransitionProgress, TransitionProgressHorizontal, TransitionProgressInOut, TransitionProgressOutIn, TransitionProgressRadialCCW, TransitionProgressRadialCW, TransitionProgressVertical, TransitionRotoZoom, TransitionScene }
export { TransitionSceneOriented, TransitionShrinkGrow, TransitionSlideInB, TransitionSlideInL, TransitionSlideInR, TransitionSlideInT, TransitionSplitCols, TransitionSplitRows, TransitionTurnOffTiles, TurnOffTiles, Twirl, UIInterfaceOrientationLandscapeLeft }
export { UIInterfaceOrientationLandscapeRight, UIInterfaceOrientationPortrait, UIInterfaceOrientationPortraitUpsideDown, UINT_MAX, UNIFORM_ALPHA_TEST_VALUE_S, UNIFORM_COSTIME, UNIFORM_COSTIME_S, UNIFORM_MAX, UNIFORM_MVMATRIX, UNIFORM_MVMATRIX_S, UNIFORM_MVPMATRIX, UNIFORM_MVPMATRIX_S }
export { UNIFORM_PMATRIX, UNIFORM_PMATRIX_S, UNIFORM_RANDOM01, UNIFORM_RANDOM01_S, UNIFORM_SAMPLER, UNIFORM_SAMPLER_S, UNIFORM_SINTIME, UNIFORM_SINTIME_S, UNIFORM_TIME, UNIFORM_TIME_S, USE_LA88_LABELS, UniformValue }
export { V2F_C4B_T2F, V2F_C4B_T2F_Triangle, V3F_C4B_T2F, V3F_C4B_T2F_Quad, V3F_C4B_T2F_QuadCopy, V3F_C4B_T2F_QuadZero, V3F_C4B_T2F_QuadsCopy, VERTEX_ATTRIB_COLOR, VERTEX_ATTRIB_FLAG_COLOR, VERTEX_ATTRIB_FLAG_NONE, VERTEX_ATTRIB_FLAG_POSITION, VERTEX_ATTRIB_FLAG_POS_COLOR_TEX }
export { VERTEX_ATTRIB_FLAG_TEX_COORDS, VERTEX_ATTRIB_MAX, VERTEX_ATTRIB_POSITION, VERTEX_ATTRIB_TEX_COORDS, VERTICAL_TEXT_ALIGNMENT_BOTTOM, VERTICAL_TEXT_ALIGNMENT_CENTER, VERTICAL_TEXT_ALIGNMENT_TOP, Vertex2F, Vertex3F, Waves, Waves3D, WavesTiles3D }
export { ZERO, ZOOM_ACTION_TAG, _Dictionary, _DrawNodeElement, _EventListenerAcceleration, _EventListenerCustom, _EventListenerFocus, _EventListenerKeyboard, _EventListenerMouse, _EventListenerTouchAllAtOnce, _EventListenerTouchOneByOne, _EventListenerVector }
export { _GLServerState, _WebGLColor, __getSubArray, __setDataToArray, _binaryLoader, _blendingDest, _blendingSource, _bounceTime, _convertResponseBodyToText, _csbLoader, _currentBoundTexture, _currentProjectionMatrix }
export { _currentShaderProgram, _easeBackInObj, _easeBackInOutObj, _easeBackOutObj, _easeBounceInObj, _easeBounceInOutObj, _easeBounceOutObj, _easeCircleActionIn, _easeCircleActionInOut, _easeCircleActionOut, _easeCubicActionIn, _easeCubicActionInOut }
export { _easeCubicActionOut, _easeElasticInObj, _easeElasticOutObj, _easeExponentialInObj, _easeExponentialInOutObj, _easeExponentialOutObj, _easeQuadraticActionIn, _easeQuadraticActionInOut, _easeQuadraticActionOut, _easeQuarticActionIn, _easeQuarticActionInOut, _easeQuarticActionOut }
export { _easeQuinticActionIn, _easeQuinticActionInOut, _easeQuinticActionOut, _easeSineInObj, _easeSineInOutObj, _easeSineOutObj, _fontLoader, _globalFontName, _globalFontNameRelease, _globalFontSize, _imgLoader, _jsLoader }
export { _jsonLoader, _plistLoader, _pointApplyAffineTransform, _pointPixelsToPointsOut, _rectApplyAffineTransformIn, _rectEqualToZero, _serverImgLoader, _sizePixelsToPointsOut, _tmp, _txtLoader, _uVAO, action }
export { actionEase, actionInterval, actionTween, affineTransformConcat, affineTransformConcatIn, affineTransformEqualToTransform, affineTransformIdentity, affineTransformInvert, affineTransformInvertOut, affineTransformMake, affineTransformMakeIdentity, affineTransformRotate }
export { affineTransformScale, affineTransformTranslate, animate, animationCache, arrayAppendObjectsToIndex, arrayRemoveArray, arrayRemoveObject, arrayVerifyType, associateWithNative, audioEngine, bezierAt, bezierBy }
export { bezierTo, blendFuncDisable, blink, callFunc, cardinalSplineAt, cardinalSplineBy, cardinalSplineTo, catmullRomBy, catmullRomTo, checkGLErrorDebug, clampf, clone }
export { cloneControlPoints, color, colorEqual, colorToHex, configuration, contentScaleFactor, copyArray, copyControlPoints, current_stack, defaultFPS, defineGetterSetter, degreesToRadians }
export { delayTime, disableDefaultGLStates, easeBackIn, easeBackInOut, easeBackOut, easeBezierAction, easeBounceIn, easeBounceInOut, easeBounceOut, easeCircleActionIn, easeCircleActionInOut, easeCircleActionOut }
export { easeCubicActionIn, easeCubicActionInOut, easeCubicActionOut, easeElasticIn, easeElasticInOut, easeElasticOut, easeExponentialIn, easeExponentialInOut, easeExponentialOut, easeIn, easeInOut, easeOut }
export { easeQuadraticActionIn, easeQuadraticActionInOut, easeQuadraticActionOut, easeQuarticActionIn, easeQuarticActionInOut, easeQuarticActionOut, easeQuinticActionIn, easeQuinticActionInOut, easeQuinticActionOut, easeRateAction, easeSineIn, easeSineInOut }
export { easeSineOut, enableDefaultGLStates, eventManager, fadeIn, fadeOut, fadeOutBLTiles, fadeOutDownTiles, fadeOutTRTiles, fadeOutUpTiles, fadeTo, flipX, flipX3D }
export { flipY, flipY3D, follow, g_NumberOfDraws, getControlPointAt, getImageFormatByData, getMat4MultiplyValue, getMat4MultiplyValueSIMD, glBindTexture2D, glBindTexture2DN, glBindVAO, glBlendFunc }
export { glBlendFuncForParticle, glBlendResetToCache, glDeleteProgram, glDeleteTexture, glDeleteTextureN, glEnable, glInvalidateStateCache, glUseProgram, grid3DAction, gridAction, hexToColor, hide }
export { imeDispatcher, incrementGLDraws, initialized, inject, inputManager, io, jumpBy, jumpTiles3D, jumpTo, kmGLFreeAll, kmGLGetMatrix, kmGLLoadIdentity }
export { kmGLLoadMatrix, kmGLMatrixMode, kmGLMultMatrix, kmGLPopMatrix, kmGLPushMatrix, kmGLPushMatrixWitMat4, kmGLRotatef, kmGLScalef, kmGLTranslatef, kmMat3, kmMat4, kmMat4Assign }
export { kmMat4AssignSIMD, kmMat4Identity, kmMat4Inverse, kmMat4InverseSIMD, kmMat4LookAt, kmMat4LookAtSIMD, kmMat4Multiply, kmMat4MultiplySIMD, kmMat4OrthographicProjection, kmMat4PerspectiveProjection, kmMat4RotationAxisAngle, kmMat4Translation }
export { kmPlane, kmQuaternion, kmVec3, kmVec4, km_mat4_stack, km_mat4_stack_pop, km_mat4_stack_push, km_mat4_stack_release, lazyInitialize, lens3D, lerp, liquid }
export { math, modelview_matrix_stack, moveBy, moveTo, nodeDrawSetup, p, pAdd, pAddIn, pAngle, pAngleSigned, pClamp, pCompMult }
export { pCompOp, pCross, pDistance, pDistanceSQ, pDot, pForAngle, pFromSize, pFuzzyEqual, pIn, pIntersectPoint, pLength, pLengthSQ }
export { pLerp, pLineIntersect, pMidpoint, pMult, pMultIn, pNeg, pNormalize, pNormalizeIn, pPerp, pProject, pRPerp, pRotate }
export { pRotateByAngle, pSameAs, pSegmentIntersect, pSub, pSubIn, pToAngle, pUnrotate, pZeroIn, pageTurn3D, place, plistParser, pointApplyAffineTransform }
export { pointEqualToPoint, pointPixelsToPoints, pointPointsToPixels, profiler, progressFromTo, progressTo, projection_matrix_stack, radiansToDegrees, radiansToDegress, rand, random0To1, randomMinus1To1 }
export { rect, rectApplyAffineTransform, rectContainsPoint, rectContainsRect, rectEqualToRect, rectGetMaxX, rectGetMaxY, rectGetMidX, rectGetMidY, rectGetMinX, rectGetMinY, rectIntersection }
export { rectIntersectsRect, rectOverlapsRect, rectPixelsToPoints, rectPointsToPixels, rectUnion, removeSelf, rendererCanvas, rendererWebGL, repeat, repeatForever, reuseGrid, reverseControlPoints }
export { reverseControlPointsInline, reverseTime, ripple3D, rotateBy, rotateTo, s_globalOrderOfArrival, saxParser, scaleBy, scaleTo, screen, sequence, setBlending }
export { setProgram, setProjectionMatrixDirty, shaderCache, shaky3D, shakyTiles3D, shatteredTiles3D, show, shuffleTiles, size, sizeApplyAffineTransform, sizeEqualToSize, sizePixelsToPoints }
export { sizePointsToPixels, skewBy, skewTo, spawn, speed, splitCols, splitRows, spriteFrameCache, stencilBits, stopGrid, swap, targetedAction }
export { tex2, textureCache, texture_matrix_stack, tgaDestroy, tgaFlipImage, tgaLoadHeader, tgaLoadImageData, tgaLoadRLEImageData, tgaRGBtogreyscale, tiffReader, tiledGrid3DAction, tintBy }
export { tintTo, toggleVisibility, turnOffTiles, twirl, uint8ArrayToUint32Array, unzip, unzipAsArray, unzipBase64, unzipBase64AsArray, vertex2, vertex3, vertexLineIntersect }
export { vertexLineToPolygon, vertexListIsClockwise, visibleRect, waves, waves3D, wavesTiles3D }

export default {
  get ["$"]() { return $ },
  get ["$new"]() { return $new },
  get ["ACTION_TAG_INVALID"]() { return ACTION_TAG_INVALID },
  get ["ADJUST_FACTOR"]() { return ADJUST_FACTOR },
  get ["ALIGN_BOTTOM"]() { return ALIGN_BOTTOM },
  get ["ALIGN_BOTTOM_LEFT"]() { return ALIGN_BOTTOM_LEFT },
  get ["ALIGN_BOTTOM_RIGHT"]() { return ALIGN_BOTTOM_RIGHT },
  get ["ALIGN_CENTER"]() { return ALIGN_CENTER },
  get ["ALIGN_LEFT"]() { return ALIGN_LEFT },
  get ["ALIGN_RIGHT"]() { return ALIGN_RIGHT },
  get ["ALIGN_TOP"]() { return ALIGN_TOP },
  get ["ALIGN_TOP_LEFT"]() { return ALIGN_TOP_LEFT },
  get ["ALIGN_TOP_RIGHT"]() { return ALIGN_TOP_RIGHT },
  get ["ATTRIBUTE_NAME_COLOR"]() { return ATTRIBUTE_NAME_COLOR },
  get ["ATTRIBUTE_NAME_MVMAT"]() { return ATTRIBUTE_NAME_MVMAT },
  get ["ATTRIBUTE_NAME_POSITION"]() { return ATTRIBUTE_NAME_POSITION },
  get ["ATTRIBUTE_NAME_TEX_COORD"]() { return ATTRIBUTE_NAME_TEX_COORD },
  get ["Acceleration"]() { return Acceleration },
  get ["Action"]() { return Action },
  get ["ActionEase"]() { return ActionEase },
  get ["ActionInstant"]() { return ActionInstant },
  get ["ActionInterval"]() { return ActionInterval },
  get ["ActionManager"]() { return ActionManager },
  get ["ActionTween"]() { return ActionTween },
  get ["ActionTweenDelegate"]() { return ActionTweenDelegate },
  get ["AffineTransform"]() { return AffineTransform },
  get ["Animate"]() { return Animate },
  get ["Animation"]() { return Animation },
  get ["AnimationFrame"]() { return AnimationFrame },
  get ["AtlasNode"]() { return AtlasNode },
  get ["Audio"]() { return Audio },
  get ["BATCH_VERTEX_COUNT"]() { return BATCH_VERTEX_COUNT },
  get ["BLEND_DST"]() { return BLEND_DST },
  get ["BLEND_SRC"]() { return BLEND_SRC },
  get ["BakeSprite"]() { return BakeSprite },
  get ["BezierBy"]() { return BezierBy },
  get ["BezierTo"]() { return BezierTo },
  get ["BinaryStreamReader"]() { return BinaryStreamReader },
  get ["BlendFunc"]() { return BlendFunc },
  get ["Blink"]() { return Blink },
  get ["CGAffineToGL"]() { return CGAffineToGL },
  get ["CLAMP_TO_EDGE"]() { return CLAMP_TO_EDGE },
  get ["COCOSNODE_RENDER_SUBPIXEL"]() { return COCOSNODE_RENDER_SUBPIXEL },
  get ["CONCURRENCY_HTTP_REQUEST_COUNT"]() { return CONCURRENCY_HTTP_REQUEST_COUNT },
  get ["CURRENT_ITEM"]() { return CURRENT_ITEM },
  get ["CallFunc"]() { return CallFunc },
  get ["CanvasContextWrapper"]() { return CanvasContextWrapper },
  get ["CardinalSplineBy"]() { return CardinalSplineBy },
  get ["CardinalSplineTo"]() { return CardinalSplineTo },
  get ["CatmullRomBy"]() { return CatmullRomBy },
  get ["CatmullRomTo"]() { return CatmullRomTo },
  get ["Class"]() { return Class },
  get ["ClippingNode"]() { return ClippingNode },
  get ["Codec"]() { return Codec },
  get ["Color"]() { return Color },
  get ["ContainerStrategy"]() { return ContainerStrategy },
  get ["ContentStrategy"]() { return ContentStrategy },
  get ["CustomRenderCmd"]() { return CustomRenderCmd },
  get ["DEFAULT_ENGINE"]() { return DEFAULT_ENGINE },
  get ["DEFAULT_PADDING"]() { return DEFAULT_PADDING },
  get ["DEG"]() { return DEG },
  get ["DENSITYDPI_DEVICE"]() { return DENSITYDPI_DEVICE },
  get ["DENSITYDPI_HIGH"]() { return DENSITYDPI_HIGH },
  get ["DENSITYDPI_LOW"]() { return DENSITYDPI_LOW },
  get ["DENSITYDPI_MEDIUM"]() { return DENSITYDPI_MEDIUM },
  get ["DIRECTOR_FPS_INTERVAL"]() { return DIRECTOR_FPS_INTERVAL },
  get ["DIRECTOR_STATS_POSITION"]() { return DIRECTOR_STATS_POSITION },
  get ["DISABLE_TAG"]() { return DISABLE_TAG },
  get ["DRAWNODE_TOTAL_VERTICES"]() { return DRAWNODE_TOTAL_VERTICES },
  get ["DST_ALPHA"]() { return DST_ALPHA },
  get ["DST_COLOR"]() { return DST_COLOR },
  get ["DelayTime"]() { return DelayTime },
  get ["Director"]() { return Director },
  get ["DirectorDelegate"]() { return DirectorDelegate },
  get ["DirtyRegion"]() { return DirtyRegion },
  get ["DisplayLinkDirector"]() { return DisplayLinkDirector },
  get ["DrawNode"]() { return DrawNode },
  get ["DrawingPrimitiveCanvas"]() { return DrawingPrimitiveCanvas },
  get ["DrawingPrimitiveWebGL"]() { return DrawingPrimitiveWebGL },
  get ["EGLView"]() { return EGLView },
  get ["ENABLE_GL_STATE_CACHE"]() { return ENABLE_GL_STATE_CACHE },
  get ["ENABLE_STACKABLE_ACTIONS"]() { return ENABLE_STACKABLE_ACTIONS },
  get ["ENGINE_VERSION"]() { return ENGINE_VERSION },
  get ["EaseBackIn"]() { return EaseBackIn },
  get ["EaseBackInOut"]() { return EaseBackInOut },
  get ["EaseBackOut"]() { return EaseBackOut },
  get ["EaseBezierAction"]() { return EaseBezierAction },
  get ["EaseBounce"]() { return EaseBounce },
  get ["EaseBounceIn"]() { return EaseBounceIn },
  get ["EaseBounceInOut"]() { return EaseBounceInOut },
  get ["EaseBounceOut"]() { return EaseBounceOut },
  get ["EaseCircleActionIn"]() { return EaseCircleActionIn },
  get ["EaseCircleActionInOut"]() { return EaseCircleActionInOut },
  get ["EaseCircleActionOut"]() { return EaseCircleActionOut },
  get ["EaseCubicActionIn"]() { return EaseCubicActionIn },
  get ["EaseCubicActionInOut"]() { return EaseCubicActionInOut },
  get ["EaseCubicActionOut"]() { return EaseCubicActionOut },
  get ["EaseElastic"]() { return EaseElastic },
  get ["EaseElasticIn"]() { return EaseElasticIn },
  get ["EaseElasticInOut"]() { return EaseElasticInOut },
  get ["EaseElasticOut"]() { return EaseElasticOut },
  get ["EaseExponentialIn"]() { return EaseExponentialIn },
  get ["EaseExponentialInOut"]() { return EaseExponentialInOut },
  get ["EaseExponentialOut"]() { return EaseExponentialOut },
  get ["EaseIn"]() { return EaseIn },
  get ["EaseInOut"]() { return EaseInOut },
  get ["EaseOut"]() { return EaseOut },
  get ["EaseQuadraticActionIn"]() { return EaseQuadraticActionIn },
  get ["EaseQuadraticActionInOut"]() { return EaseQuadraticActionInOut },
  get ["EaseQuadraticActionOut"]() { return EaseQuadraticActionOut },
  get ["EaseQuarticActionIn"]() { return EaseQuarticActionIn },
  get ["EaseQuarticActionInOut"]() { return EaseQuarticActionInOut },
  get ["EaseQuarticActionOut"]() { return EaseQuarticActionOut },
  get ["EaseQuinticActionIn"]() { return EaseQuinticActionIn },
  get ["EaseQuinticActionInOut"]() { return EaseQuinticActionInOut },
  get ["EaseQuinticActionOut"]() { return EaseQuinticActionOut },
  get ["EaseRateAction"]() { return EaseRateAction },
  get ["EaseSineIn"]() { return EaseSineIn },
  get ["EaseSineInOut"]() { return EaseSineInOut },
  get ["EaseSineOut"]() { return EaseSineOut },
  get ["Event"]() { return Event },
  get ["EventAcceleration"]() { return EventAcceleration },
  get ["EventCustom"]() { return EventCustom },
  get ["EventFocus"]() { return EventFocus },
  get ["EventHelper"]() { return EventHelper },
  get ["EventKeyboard"]() { return EventKeyboard },
  get ["EventListener"]() { return EventListener },
  get ["EventMouse"]() { return EventMouse },
  get ["EventTouch"]() { return EventTouch },
  get ["FIX_ARTIFACTS_BY_STRECHING_TEXEL"]() { return FIX_ARTIFACTS_BY_STRECHING_TEXEL },
  get ["FLT_EPSILON"]() { return FLT_EPSILON },
  get ["FLT_MAX"]() { return FLT_MAX },
  get ["FLT_MIN"]() { return FLT_MIN },
  get ["FMT_JPG"]() { return FMT_JPG },
  get ["FMT_PNG"]() { return FMT_PNG },
  get ["FMT_RAWDATA"]() { return FMT_RAWDATA },
  get ["FMT_TIFF"]() { return FMT_TIFF },
  get ["FMT_UNKNOWN"]() { return FMT_UNKNOWN },
  get ["FMT_WEBP"]() { return FMT_WEBP },
  get ["FadeIn"]() { return FadeIn },
  get ["FadeOut"]() { return FadeOut },
  get ["FadeOutBLTiles"]() { return FadeOutBLTiles },
  get ["FadeOutDownTiles"]() { return FadeOutDownTiles },
  get ["FadeOutTRTiles"]() { return FadeOutTRTiles },
  get ["FadeOutUpTiles"]() { return FadeOutUpTiles },
  get ["FadeTo"]() { return FadeTo },
  get ["FiniteTimeAction"]() { return FiniteTimeAction },
  get ["FlipX"]() { return FlipX },
  get ["FlipX3D"]() { return FlipX3D },
  get ["FlipY"]() { return FlipY },
  get ["FlipY3D"]() { return FlipY3D },
  get ["FntFrameCache"]() { return FntFrameCache },
  get ["Follow"]() { return Follow },
  get ["FontDefinition"]() { return FontDefinition },
  get ["GLProgram"]() { return GLProgram },
  get ["GLProgramState"]() { return GLProgramState },
  get ["GLToCGAffine"]() { return GLToCGAffine },
  get ["GL_ALL"]() { return GL_ALL },
  get ["Grabber"]() { return Grabber },
  get ["Grid3D"]() { return Grid3D },
  get ["Grid3DAction"]() { return Grid3DAction },
  get ["GridAction"]() { return GridAction },
  get ["GridBase"]() { return GridBase },
  get ["HashElement"]() { return HashElement },
  get ["Hide"]() { return Hide },
  get ["IMAGE_FORMAT_JPEG"]() { return IMAGE_FORMAT_JPEG },
  get ["IMAGE_FORMAT_PNG"]() { return IMAGE_FORMAT_PNG },
  get ["IMAGE_FORMAT_RAWDATA"]() { return IMAGE_FORMAT_RAWDATA },
  get ["IMEDelegate"]() { return IMEDelegate },
  get ["IMEDispatcher"]() { return IMEDispatcher },
  get ["IMEKeyboardNotificationInfo"]() { return IMEKeyboardNotificationInfo },
  get ["INVALID_INDEX"]() { return INVALID_INDEX },
  get ["ITEM_SIZE"]() { return ITEM_SIZE },
  get ["ImageTGA"]() { return ImageTGA },
  get ["JumpBy"]() { return JumpBy },
  get ["JumpTiles3D"]() { return JumpTiles3D },
  get ["JumpTo"]() { return JumpTo },
  get ["KEY"]() { return KEY },
  get ["KM_GL_MODELVIEW"]() { return KM_GL_MODELVIEW },
  get ["KM_GL_PROJECTION"]() { return KM_GL_PROJECTION },
  get ["KM_GL_TEXTURE"]() { return KM_GL_TEXTURE },
  get ["LABELATLAS_DEBUG_DRAW"]() { return LABELATLAS_DEBUG_DRAW },
  get ["LABELBMFONT_DEBUG_DRAW"]() { return LABELBMFONT_DEBUG_DRAW },
  get ["LINEAR"]() { return LINEAR },
  get ["LabelAtlas"]() { return LabelAtlas },
  get ["LabelBMFont"]() { return LabelBMFont },
  get ["LabelTTF"]() { return LabelTTF },
  get ["Layer"]() { return Layer },
  get ["LayerColor"]() { return LayerColor },
  get ["LayerGradient"]() { return LayerGradient },
  get ["LayerMultiplex"]() { return LayerMultiplex },
  get ["Lens3D"]() { return Lens3D },
  get ["Liquid"]() { return Liquid },
  get ["LoaderScene"]() { return LoaderScene },
  get ["MAX_ACTIVETEXTURE"]() { return MAX_ACTIVETEXTURE },
  get ["MENU_HANDLER_PRIORITY"]() { return MENU_HANDLER_PRIORITY },
  get ["MENU_STATE_TRACKING_TOUCH"]() { return MENU_STATE_TRACKING_TOUCH },
  get ["MENU_STATE_WAITING"]() { return MENU_STATE_WAITING },
  get ["MIRRORED_REPEAT"]() { return MIRRORED_REPEAT },
  get ["Menu"]() { return Menu },
  get ["MenuItem"]() { return MenuItem },
  get ["MenuItemAtlasFont"]() { return MenuItemAtlasFont },
  get ["MenuItemFont"]() { return MenuItemFont },
  get ["MenuItemImage"]() { return MenuItemImage },
  get ["MenuItemLabel"]() { return MenuItemLabel },
  get ["MenuItemSprite"]() { return MenuItemSprite },
  get ["MenuItemToggle"]() { return MenuItemToggle },
  get ["MotionStreak"]() { return MotionStreak },
  get ["MoveBy"]() { return MoveBy },
  get ["MoveTo"]() { return MoveTo },
  get ["NODE_TAG_INVALID"]() { return NODE_TAG_INVALID },
  get ["NORMAL_TAG"]() { return NORMAL_TAG },
  get ["NextPOT"]() { return NextPOT },
  get ["Node"]() { return Node },
  get ["NodeGrid"]() { return NodeGrid },
  get ["ONE"]() { return ONE },
  get ["ONE_MINUS_CONSTANT_ALPHA"]() { return ONE_MINUS_CONSTANT_ALPHA },
  get ["ONE_MINUS_CONSTANT_COLOR"]() { return ONE_MINUS_CONSTANT_COLOR },
  get ["ONE_MINUS_DST_ALPHA"]() { return ONE_MINUS_DST_ALPHA },
  get ["ONE_MINUS_DST_COLOR"]() { return ONE_MINUS_DST_COLOR },
  get ["ONE_MINUS_SRC_ALPHA"]() { return ONE_MINUS_SRC_ALPHA },
  get ["ONE_MINUS_SRC_COLOR"]() { return ONE_MINUS_SRC_COLOR },
  get ["OPTIMIZE_BLEND_FUNC_FOR_PREMULTIPLIED_ALPHA"]() { return OPTIMIZE_BLEND_FUNC_FOR_PREMULTIPLIED_ALPHA },
  get ["ORIENTATION_AUTO"]() { return ORIENTATION_AUTO },
  get ["ORIENTATION_LANDSCAPE"]() { return ORIENTATION_LANDSCAPE },
  get ["ORIENTATION_PORTRAIT"]() { return ORIENTATION_PORTRAIT },
  get ["PARTICLE_DEFAULT_CAPACITY"]() { return PARTICLE_DEFAULT_CAPACITY },
  get ["PI"]() { return PI },
  get ["PI2"]() { return PI2 },
  get ["PNGReader"]() { return PNGReader },
  get ["POINT_EPSILON"]() { return POINT_EPSILON },
  get ["PVRHaveAlphaPremultiplied_"]() { return PVRHaveAlphaPremultiplied_ },
  get ["PageTurn3D"]() { return PageTurn3D },
  get ["ParallaxNode"]() { return ParallaxNode },
  get ["Particle"]() { return Particle },
  get ["ParticleBatchNode"]() { return ParticleBatchNode },
  get ["ParticleExplosion"]() { return ParticleExplosion },
  get ["ParticleFire"]() { return ParticleFire },
  get ["ParticleFireworks"]() { return ParticleFireworks },
  get ["ParticleFlower"]() { return ParticleFlower },
  get ["ParticleGalaxy"]() { return ParticleGalaxy },
  get ["ParticleMeteor"]() { return ParticleMeteor },
  get ["ParticleRain"]() { return ParticleRain },
  get ["ParticleSmoke"]() { return ParticleSmoke },
  get ["ParticleSnow"]() { return ParticleSnow },
  get ["ParticleSpiral"]() { return ParticleSpiral },
  get ["ParticleSun"]() { return ParticleSun },
  get ["ParticleSystem"]() { return ParticleSystem },
  get ["Place"]() { return Place },
  get ["PlistParser"]() { return PlistParser },
  get ["Point"]() { return Point },
  get ["PointObject"]() { return PointObject },
  get ["ProgressFromTo"]() { return ProgressFromTo },
  get ["ProgressTimer"]() { return ProgressTimer },
  get ["ProgressTo"]() { return ProgressTo },
  get ["Quad2"]() { return Quad2 },
  get ["Quad3"]() { return Quad3 },
  get ["RAD"]() { return RAD },
  get ["REPEAT"]() { return REPEAT },
  get ["REPEAT_FOREVER"]() { return REPEAT_FOREVER },
  get ["RETINA_DISPLAY_FILENAME_SUFFIX"]() { return RETINA_DISPLAY_FILENAME_SUFFIX },
  get ["Rect"]() { return Rect },
  get ["Region"]() { return Region },
  get ["RemoveSelf"]() { return RemoveSelf },
  get ["RenderTexture"]() { return RenderTexture },
  get ["Repeat"]() { return Repeat },
  get ["RepeatForever"]() { return RepeatForever },
  get ["ResolutionPolicy"]() { return ResolutionPolicy },
  get ["ReuseGrid"]() { return ReuseGrid },
  get ["ReverseTime"]() { return ReverseTime },
  get ["Ripple3D"]() { return Ripple3D },
  get ["RotateBy"]() { return RotateBy },
  get ["RotateTo"]() { return RotateTo },
  get ["SAXParser"]() { return SAXParser },
  get ["SCENE_FADE"]() { return SCENE_FADE },
  get ["SCENE_RADIAL"]() { return SCENE_RADIAL },
  get ["SELECTED_TAG"]() { return SELECTED_TAG },
  get ["SHADEREX_SWITCHMASK_FRAG"]() { return SHADEREX_SWITCHMASK_FRAG },
  get ["SHADER_POSITION_COLOR"]() { return SHADER_POSITION_COLOR },
  get ["SHADER_POSITION_COLOR_FRAG"]() { return SHADER_POSITION_COLOR_FRAG },
  get ["SHADER_POSITION_COLOR_LENGTH_TEXTURE_FRAG"]() { return SHADER_POSITION_COLOR_LENGTH_TEXTURE_FRAG },
  get ["SHADER_POSITION_COLOR_LENGTH_TEXTURE_VERT"]() { return SHADER_POSITION_COLOR_LENGTH_TEXTURE_VERT },
  get ["SHADER_POSITION_COLOR_VERT"]() { return SHADER_POSITION_COLOR_VERT },
  get ["SHADER_POSITION_LENGTHTEXTURECOLOR"]() { return SHADER_POSITION_LENGTHTEXTURECOLOR },
  get ["SHADER_POSITION_TEXTURE"]() { return SHADER_POSITION_TEXTURE },
  get ["SHADER_POSITION_TEXTUREA8COLOR"]() { return SHADER_POSITION_TEXTUREA8COLOR },
  get ["SHADER_POSITION_TEXTURECOLOR"]() { return SHADER_POSITION_TEXTURECOLOR },
  get ["SHADER_POSITION_TEXTURECOLORALPHATEST"]() { return SHADER_POSITION_TEXTURECOLORALPHATEST },
  get ["SHADER_POSITION_TEXTURE_A8COLOR_FRAG"]() { return SHADER_POSITION_TEXTURE_A8COLOR_FRAG },
  get ["SHADER_POSITION_TEXTURE_A8COLOR_VERT"]() { return SHADER_POSITION_TEXTURE_A8COLOR_VERT },
  get ["SHADER_POSITION_TEXTURE_COLOR_ALPHATEST_FRAG"]() { return SHADER_POSITION_TEXTURE_COLOR_ALPHATEST_FRAG },
  get ["SHADER_POSITION_TEXTURE_COLOR_FRAG"]() { return SHADER_POSITION_TEXTURE_COLOR_FRAG },
  get ["SHADER_POSITION_TEXTURE_COLOR_VERT"]() { return SHADER_POSITION_TEXTURE_COLOR_VERT },
  get ["SHADER_POSITION_TEXTURE_FRAG"]() { return SHADER_POSITION_TEXTURE_FRAG },
  get ["SHADER_POSITION_TEXTURE_UCOLOR"]() { return SHADER_POSITION_TEXTURE_UCOLOR },
  get ["SHADER_POSITION_TEXTURE_UCOLOR_FRAG"]() { return SHADER_POSITION_TEXTURE_UCOLOR_FRAG },
  get ["SHADER_POSITION_TEXTURE_UCOLOR_VERT"]() { return SHADER_POSITION_TEXTURE_UCOLOR_VERT },
  get ["SHADER_POSITION_TEXTURE_VERT"]() { return SHADER_POSITION_TEXTURE_VERT },
  get ["SHADER_POSITION_UCOLOR"]() { return SHADER_POSITION_UCOLOR },
  get ["SHADER_POSITION_UCOLOR_FRAG"]() { return SHADER_POSITION_UCOLOR_FRAG },
  get ["SHADER_POSITION_UCOLOR_VERT"]() { return SHADER_POSITION_UCOLOR_VERT },
  get ["SHADER_SPRITE_POSITION_COLOR"]() { return SHADER_SPRITE_POSITION_COLOR },
  get ["SHADER_SPRITE_POSITION_COLOR_VERT"]() { return SHADER_SPRITE_POSITION_COLOR_VERT },
  get ["SHADER_SPRITE_POSITION_TEXTURECOLOR"]() { return SHADER_SPRITE_POSITION_TEXTURECOLOR },
  get ["SHADER_SPRITE_POSITION_TEXTURECOLORALPHATEST"]() { return SHADER_SPRITE_POSITION_TEXTURECOLORALPHATEST },
  get ["SHADER_SPRITE_POSITION_TEXTURECOLOR_GRAY"]() { return SHADER_SPRITE_POSITION_TEXTURECOLOR_GRAY },
  get ["SHADER_SPRITE_POSITION_TEXTURE_COLOR_GRAY_FRAG"]() { return SHADER_SPRITE_POSITION_TEXTURE_COLOR_GRAY_FRAG },
  get ["SHADER_SPRITE_POSITION_TEXTURE_COLOR_VERT"]() { return SHADER_SPRITE_POSITION_TEXTURE_COLOR_VERT },
  get ["SPRITEBATCHNODE_DEBUG_DRAW"]() { return SPRITEBATCHNODE_DEBUG_DRAW },
  get ["SPRITEBATCHNODE_RENDER_SUBPIXEL"]() { return SPRITEBATCHNODE_RENDER_SUBPIXEL },
  get ["SPRITE_DEBUG_DRAW"]() { return SPRITE_DEBUG_DRAW },
  get ["SRC_ALPHA"]() { return SRC_ALPHA },
  get ["SRC_ALPHA_SATURATE"]() { return SRC_ALPHA_SATURATE },
  get ["SRC_COLOR"]() { return SRC_COLOR },
  get ["ScaleBy"]() { return ScaleBy },
  get ["ScaleTo"]() { return ScaleTo },
  get ["Scene"]() { return Scene },
  get ["Scheduler"]() { return Scheduler },
  get ["Sequence"]() { return Sequence },
  get ["Shaky3D"]() { return Shaky3D },
  get ["ShakyTiles3D"]() { return ShakyTiles3D },
  get ["ShatteredTiles3D"]() { return ShatteredTiles3D },
  get ["Show"]() { return Show },
  get ["ShuffleTiles"]() { return ShuffleTiles },
  get ["Size"]() { return Size },
  get ["SkewBy"]() { return SkewBy },
  get ["SkewTo"]() { return SkewTo },
  get ["Spawn"]() { return Spawn },
  get ["Speed"]() { return Speed },
  get ["SplitCols"]() { return SplitCols },
  get ["SplitRows"]() { return SplitRows },
  get ["Sprite"]() { return Sprite },
  get ["SpriteBatchNode"]() { return SpriteBatchNode },
  get ["SpriteFrame"]() { return SpriteFrame },
  get ["StopGrid"]() { return StopGrid },
  get ["StringToArray"]() { return StringToArray },
  get ["TEXTURE_ATLAS_USE_TRIANGLE_STRIP"]() { return TEXTURE_ATLAS_USE_TRIANGLE_STRIP },
  get ["TEXTURE_ATLAS_USE_VAO"]() { return TEXTURE_ATLAS_USE_VAO },
  get ["TEXTURE_NPOT_SUPPORT"]() { return TEXTURE_NPOT_SUPPORT },
  get ["TEXT_ALIGNMENT_CENTER"]() { return TEXT_ALIGNMENT_CENTER },
  get ["TEXT_ALIGNMENT_LEFT"]() { return TEXT_ALIGNMENT_LEFT },
  get ["TEXT_ALIGNMENT_RIGHT"]() { return TEXT_ALIGNMENT_RIGHT },
  get ["TGA_ERROR_COMPRESSED_FILE"]() { return TGA_ERROR_COMPRESSED_FILE },
  get ["TGA_ERROR_FILE_OPEN"]() { return TGA_ERROR_FILE_OPEN },
  get ["TGA_ERROR_INDEXED_COLOR"]() { return TGA_ERROR_INDEXED_COLOR },
  get ["TGA_ERROR_MEMORY"]() { return TGA_ERROR_MEMORY },
  get ["TGA_ERROR_READING_FILE"]() { return TGA_ERROR_READING_FILE },
  get ["TGA_OK"]() { return TGA_OK },
  get ["TMXLayer"]() { return TMXLayer },
  get ["TMXLayerInfo"]() { return TMXLayerInfo },
  get ["TMXMapInfo"]() { return TMXMapInfo },
  get ["TMXObjectGroup"]() { return TMXObjectGroup },
  get ["TMXTiledMap"]() { return TMXTiledMap },
  get ["TMXTilesetInfo"]() { return TMXTilesetInfo },
  get ["TMX_ORIENTATION_HEX"]() { return TMX_ORIENTATION_HEX },
  get ["TMX_ORIENTATION_ISO"]() { return TMX_ORIENTATION_ISO },
  get ["TMX_ORIENTATION_ORTHO"]() { return TMX_ORIENTATION_ORTHO },
  get ["TMX_PROPERTY_LAYER"]() { return TMX_PROPERTY_LAYER },
  get ["TMX_PROPERTY_MAP"]() { return TMX_PROPERTY_MAP },
  get ["TMX_PROPERTY_NONE"]() { return TMX_PROPERTY_NONE },
  get ["TMX_PROPERTY_OBJECT"]() { return TMX_PROPERTY_OBJECT },
  get ["TMX_PROPERTY_OBJECTGROUP"]() { return TMX_PROPERTY_OBJECTGROUP },
  get ["TMX_PROPERTY_TILE"]() { return TMX_PROPERTY_TILE },
  get ["TMX_TILE_DIAGONAL_FLAG"]() { return TMX_TILE_DIAGONAL_FLAG },
  get ["TMX_TILE_FLIPPED_ALL"]() { return TMX_TILE_FLIPPED_ALL },
  get ["TMX_TILE_FLIPPED_MASK"]() { return TMX_TILE_FLIPPED_MASK },
  get ["TMX_TILE_HORIZONTAL_FLAG"]() { return TMX_TILE_HORIZONTAL_FLAG },
  get ["TMX_TILE_VERTICAL_FLAG"]() { return TMX_TILE_VERTICAL_FLAG },
  get ["TRANSITION_ORIENTATION_DOWN_OVER"]() { return TRANSITION_ORIENTATION_DOWN_OVER },
  get ["TRANSITION_ORIENTATION_LEFT_OVER"]() { return TRANSITION_ORIENTATION_LEFT_OVER },
  get ["TRANSITION_ORIENTATION_RIGHT_OVER"]() { return TRANSITION_ORIENTATION_RIGHT_OVER },
  get ["TRANSITION_ORIENTATION_UP_OVER"]() { return TRANSITION_ORIENTATION_UP_OVER },
  get ["TargetedAction"]() { return TargetedAction },
  get ["Tex2F"]() { return Tex2F },
  get ["TextFieldDelegate"]() { return TextFieldDelegate },
  get ["TextFieldTTF"]() { return TextFieldTTF },
  get ["Texture2D"]() { return Texture2D },
  get ["TextureAtlas"]() { return TextureAtlas },
  get ["Tile"]() { return Tile },
  get ["TiledGrid3D"]() { return TiledGrid3D },
  get ["TiledGrid3DAction"]() { return TiledGrid3DAction },
  get ["TintBy"]() { return TintBy },
  get ["TintTo"]() { return TintTo },
  get ["ToggleVisibility"]() { return ToggleVisibility },
  get ["Touch"]() { return Touch },
  get ["Touches"]() { return Touches },
  get ["TouchesIntergerDict"]() { return TouchesIntergerDict },
  get ["TransitionCrossFade"]() { return TransitionCrossFade },
  get ["TransitionFade"]() { return TransitionFade },
  get ["TransitionFadeBL"]() { return TransitionFadeBL },
  get ["TransitionFadeDown"]() { return TransitionFadeDown },
  get ["TransitionFadeTR"]() { return TransitionFadeTR },
  get ["TransitionFadeUp"]() { return TransitionFadeUp },
  get ["TransitionJumpZoom"]() { return TransitionJumpZoom },
  get ["TransitionMoveInB"]() { return TransitionMoveInB },
  get ["TransitionMoveInL"]() { return TransitionMoveInL },
  get ["TransitionMoveInR"]() { return TransitionMoveInR },
  get ["TransitionMoveInT"]() { return TransitionMoveInT },
  get ["TransitionPageTurn"]() { return TransitionPageTurn },
  get ["TransitionProgress"]() { return TransitionProgress },
  get ["TransitionProgressHorizontal"]() { return TransitionProgressHorizontal },
  get ["TransitionProgressInOut"]() { return TransitionProgressInOut },
  get ["TransitionProgressOutIn"]() { return TransitionProgressOutIn },
  get ["TransitionProgressRadialCCW"]() { return TransitionProgressRadialCCW },
  get ["TransitionProgressRadialCW"]() { return TransitionProgressRadialCW },
  get ["TransitionProgressVertical"]() { return TransitionProgressVertical },
  get ["TransitionRotoZoom"]() { return TransitionRotoZoom },
  get ["TransitionScene"]() { return TransitionScene },
  get ["TransitionSceneOriented"]() { return TransitionSceneOriented },
  get ["TransitionShrinkGrow"]() { return TransitionShrinkGrow },
  get ["TransitionSlideInB"]() { return TransitionSlideInB },
  get ["TransitionSlideInL"]() { return TransitionSlideInL },
  get ["TransitionSlideInR"]() { return TransitionSlideInR },
  get ["TransitionSlideInT"]() { return TransitionSlideInT },
  get ["TransitionSplitCols"]() { return TransitionSplitCols },
  get ["TransitionSplitRows"]() { return TransitionSplitRows },
  get ["TransitionTurnOffTiles"]() { return TransitionTurnOffTiles },
  get ["TurnOffTiles"]() { return TurnOffTiles },
  get ["Twirl"]() { return Twirl },
  get ["UIInterfaceOrientationLandscapeLeft"]() { return UIInterfaceOrientationLandscapeLeft },
  get ["UIInterfaceOrientationLandscapeRight"]() { return UIInterfaceOrientationLandscapeRight },
  get ["UIInterfaceOrientationPortrait"]() { return UIInterfaceOrientationPortrait },
  get ["UIInterfaceOrientationPortraitUpsideDown"]() { return UIInterfaceOrientationPortraitUpsideDown },
  get ["UINT_MAX"]() { return UINT_MAX },
  get ["UNIFORM_ALPHA_TEST_VALUE_S"]() { return UNIFORM_ALPHA_TEST_VALUE_S },
  get ["UNIFORM_COSTIME"]() { return UNIFORM_COSTIME },
  get ["UNIFORM_COSTIME_S"]() { return UNIFORM_COSTIME_S },
  get ["UNIFORM_MAX"]() { return UNIFORM_MAX },
  get ["UNIFORM_MVMATRIX"]() { return UNIFORM_MVMATRIX },
  get ["UNIFORM_MVMATRIX_S"]() { return UNIFORM_MVMATRIX_S },
  get ["UNIFORM_MVPMATRIX"]() { return UNIFORM_MVPMATRIX },
  get ["UNIFORM_MVPMATRIX_S"]() { return UNIFORM_MVPMATRIX_S },
  get ["UNIFORM_PMATRIX"]() { return UNIFORM_PMATRIX },
  get ["UNIFORM_PMATRIX_S"]() { return UNIFORM_PMATRIX_S },
  get ["UNIFORM_RANDOM01"]() { return UNIFORM_RANDOM01 },
  get ["UNIFORM_RANDOM01_S"]() { return UNIFORM_RANDOM01_S },
  get ["UNIFORM_SAMPLER"]() { return UNIFORM_SAMPLER },
  get ["UNIFORM_SAMPLER_S"]() { return UNIFORM_SAMPLER_S },
  get ["UNIFORM_SINTIME"]() { return UNIFORM_SINTIME },
  get ["UNIFORM_SINTIME_S"]() { return UNIFORM_SINTIME_S },
  get ["UNIFORM_TIME"]() { return UNIFORM_TIME },
  get ["UNIFORM_TIME_S"]() { return UNIFORM_TIME_S },
  get ["USE_LA88_LABELS"]() { return USE_LA88_LABELS },
  get ["UniformValue"]() { return UniformValue },
  get ["V2F_C4B_T2F"]() { return V2F_C4B_T2F },
  get ["V2F_C4B_T2F_Triangle"]() { return V2F_C4B_T2F_Triangle },
  get ["V3F_C4B_T2F"]() { return V3F_C4B_T2F },
  get ["V3F_C4B_T2F_Quad"]() { return V3F_C4B_T2F_Quad },
  get ["V3F_C4B_T2F_QuadCopy"]() { return V3F_C4B_T2F_QuadCopy },
  get ["V3F_C4B_T2F_QuadZero"]() { return V3F_C4B_T2F_QuadZero },
  get ["V3F_C4B_T2F_QuadsCopy"]() { return V3F_C4B_T2F_QuadsCopy },
  get ["VERTEX_ATTRIB_COLOR"]() { return VERTEX_ATTRIB_COLOR },
  get ["VERTEX_ATTRIB_FLAG_COLOR"]() { return VERTEX_ATTRIB_FLAG_COLOR },
  get ["VERTEX_ATTRIB_FLAG_NONE"]() { return VERTEX_ATTRIB_FLAG_NONE },
  get ["VERTEX_ATTRIB_FLAG_POSITION"]() { return VERTEX_ATTRIB_FLAG_POSITION },
  get ["VERTEX_ATTRIB_FLAG_POS_COLOR_TEX"]() { return VERTEX_ATTRIB_FLAG_POS_COLOR_TEX },
  get ["VERTEX_ATTRIB_FLAG_TEX_COORDS"]() { return VERTEX_ATTRIB_FLAG_TEX_COORDS },
  get ["VERTEX_ATTRIB_MAX"]() { return VERTEX_ATTRIB_MAX },
  get ["VERTEX_ATTRIB_POSITION"]() { return VERTEX_ATTRIB_POSITION },
  get ["VERTEX_ATTRIB_TEX_COORDS"]() { return VERTEX_ATTRIB_TEX_COORDS },
  get ["VERTICAL_TEXT_ALIGNMENT_BOTTOM"]() { return VERTICAL_TEXT_ALIGNMENT_BOTTOM },
  get ["VERTICAL_TEXT_ALIGNMENT_CENTER"]() { return VERTICAL_TEXT_ALIGNMENT_CENTER },
  get ["VERTICAL_TEXT_ALIGNMENT_TOP"]() { return VERTICAL_TEXT_ALIGNMENT_TOP },
  get ["Vertex2F"]() { return Vertex2F },
  get ["Vertex3F"]() { return Vertex3F },
  get ["Waves"]() { return Waves },
  get ["Waves3D"]() { return Waves3D },
  get ["WavesTiles3D"]() { return WavesTiles3D },
  get ["ZERO"]() { return ZERO },
  get ["ZOOM_ACTION_TAG"]() { return ZOOM_ACTION_TAG },
  get ["_Dictionary"]() { return _Dictionary },
  get ["_DrawNodeElement"]() { return _DrawNodeElement },
  get ["_EventListenerAcceleration"]() { return _EventListenerAcceleration },
  get ["_EventListenerCustom"]() { return _EventListenerCustom },
  get ["_EventListenerFocus"]() { return _EventListenerFocus },
  get ["_EventListenerKeyboard"]() { return _EventListenerKeyboard },
  get ["_EventListenerMouse"]() { return _EventListenerMouse },
  get ["_EventListenerTouchAllAtOnce"]() { return _EventListenerTouchAllAtOnce },
  get ["_EventListenerTouchOneByOne"]() { return _EventListenerTouchOneByOne },
  get ["_EventListenerVector"]() { return _EventListenerVector },
  get ["_GLServerState"]() { return _GLServerState },
  get ["_WebGLColor"]() { return _WebGLColor },
  get ["__getSubArray"]() { return __getSubArray },
  get ["__setDataToArray"]() { return __setDataToArray },
  get ["_binaryLoader"]() { return _binaryLoader },
  get ["_blendingDest"]() { return _blendingDest },
  get ["_blendingSource"]() { return _blendingSource },
  get ["_bounceTime"]() { return _bounceTime },
  get ["_convertResponseBodyToText"]() { return _convertResponseBodyToText },
  get ["_csbLoader"]() { return _csbLoader },
  get ["_currentBoundTexture"]() { return _currentBoundTexture },
  get ["_currentProjectionMatrix"]() { return _currentProjectionMatrix },
  get ["_currentShaderProgram"]() { return _currentShaderProgram },
  get ["_easeBackInObj"]() { return _easeBackInObj },
  get ["_easeBackInOutObj"]() { return _easeBackInOutObj },
  get ["_easeBackOutObj"]() { return _easeBackOutObj },
  get ["_easeBounceInObj"]() { return _easeBounceInObj },
  get ["_easeBounceInOutObj"]() { return _easeBounceInOutObj },
  get ["_easeBounceOutObj"]() { return _easeBounceOutObj },
  get ["_easeCircleActionIn"]() { return _easeCircleActionIn },
  get ["_easeCircleActionInOut"]() { return _easeCircleActionInOut },
  get ["_easeCircleActionOut"]() { return _easeCircleActionOut },
  get ["_easeCubicActionIn"]() { return _easeCubicActionIn },
  get ["_easeCubicActionInOut"]() { return _easeCubicActionInOut },
  get ["_easeCubicActionOut"]() { return _easeCubicActionOut },
  get ["_easeElasticInObj"]() { return _easeElasticInObj },
  get ["_easeElasticOutObj"]() { return _easeElasticOutObj },
  get ["_easeExponentialInObj"]() { return _easeExponentialInObj },
  get ["_easeExponentialInOutObj"]() { return _easeExponentialInOutObj },
  get ["_easeExponentialOutObj"]() { return _easeExponentialOutObj },
  get ["_easeQuadraticActionIn"]() { return _easeQuadraticActionIn },
  get ["_easeQuadraticActionInOut"]() { return _easeQuadraticActionInOut },
  get ["_easeQuadraticActionOut"]() { return _easeQuadraticActionOut },
  get ["_easeQuarticActionIn"]() { return _easeQuarticActionIn },
  get ["_easeQuarticActionInOut"]() { return _easeQuarticActionInOut },
  get ["_easeQuarticActionOut"]() { return _easeQuarticActionOut },
  get ["_easeQuinticActionIn"]() { return _easeQuinticActionIn },
  get ["_easeQuinticActionInOut"]() { return _easeQuinticActionInOut },
  get ["_easeQuinticActionOut"]() { return _easeQuinticActionOut },
  get ["_easeSineInObj"]() { return _easeSineInObj },
  get ["_easeSineInOutObj"]() { return _easeSineInOutObj },
  get ["_easeSineOutObj"]() { return _easeSineOutObj },
  get ["_fontLoader"]() { return _fontLoader },
  get ["_globalFontName"]() { return _globalFontName },
  get ["_globalFontNameRelease"]() { return _globalFontNameRelease },
  get ["_globalFontSize"]() { return _globalFontSize },
  get ["_imgLoader"]() { return _imgLoader },
  get ["_jsLoader"]() { return _jsLoader },
  get ["_jsonLoader"]() { return _jsonLoader },
  get ["_plistLoader"]() { return _plistLoader },
  get ["_pointApplyAffineTransform"]() { return _pointApplyAffineTransform },
  get ["_pointPixelsToPointsOut"]() { return _pointPixelsToPointsOut },
  get ["_rectApplyAffineTransformIn"]() { return _rectApplyAffineTransformIn },
  get ["_rectEqualToZero"]() { return _rectEqualToZero },
  get ["_serverImgLoader"]() { return _serverImgLoader },
  get ["_sizePixelsToPointsOut"]() { return _sizePixelsToPointsOut },
  get ["_tmp"]() { return _tmp },
  get ["_txtLoader"]() { return _txtLoader },
  get ["_uVAO"]() { return _uVAO },
  get ["action"]() { return action },
  get ["actionEase"]() { return actionEase },
  get ["actionInterval"]() { return actionInterval },
  get ["actionTween"]() { return actionTween },
  get ["affineTransformConcat"]() { return affineTransformConcat },
  get ["affineTransformConcatIn"]() { return affineTransformConcatIn },
  get ["affineTransformEqualToTransform"]() { return affineTransformEqualToTransform },
  get ["affineTransformIdentity"]() { return affineTransformIdentity },
  get ["affineTransformInvert"]() { return affineTransformInvert },
  get ["affineTransformInvertOut"]() { return affineTransformInvertOut },
  get ["affineTransformMake"]() { return affineTransformMake },
  get ["affineTransformMakeIdentity"]() { return affineTransformMakeIdentity },
  get ["affineTransformRotate"]() { return affineTransformRotate },
  get ["affineTransformScale"]() { return affineTransformScale },
  get ["affineTransformTranslate"]() { return affineTransformTranslate },
  get ["animate"]() { return animate },
  get ["animationCache"]() { return animationCache },
  get ["arrayAppendObjectsToIndex"]() { return arrayAppendObjectsToIndex },
  get ["arrayRemoveArray"]() { return arrayRemoveArray },
  get ["arrayRemoveObject"]() { return arrayRemoveObject },
  get ["arrayVerifyType"]() { return arrayVerifyType },
  get ["associateWithNative"]() { return associateWithNative },
  get ["audioEngine"]() { return audioEngine },
  get ["bezierAt"]() { return bezierAt },
  get ["bezierBy"]() { return bezierBy },
  get ["bezierTo"]() { return bezierTo },
  get ["blendFuncDisable"]() { return blendFuncDisable },
  get ["blink"]() { return blink },
  get ["callFunc"]() { return callFunc },
  get ["cardinalSplineAt"]() { return cardinalSplineAt },
  get ["cardinalSplineBy"]() { return cardinalSplineBy },
  get ["cardinalSplineTo"]() { return cardinalSplineTo },
  get ["catmullRomBy"]() { return catmullRomBy },
  get ["catmullRomTo"]() { return catmullRomTo },
  get ["checkGLErrorDebug"]() { return checkGLErrorDebug },
  get ["clampf"]() { return clampf },
  get ["clone"]() { return clone },
  get ["cloneControlPoints"]() { return cloneControlPoints },
  get ["color"]() { return color },
  get ["colorEqual"]() { return colorEqual },
  get ["colorToHex"]() { return colorToHex },
  get ["configuration"]() { return configuration },
  get ["contentScaleFactor"]() { return contentScaleFactor },
  get ["copyArray"]() { return copyArray },
  get ["copyControlPoints"]() { return copyControlPoints },
  get ["current_stack"]() { return current_stack },
  get ["defaultFPS"]() { return defaultFPS },
  get ["defineGetterSetter"]() { return defineGetterSetter },
  get ["degreesToRadians"]() { return degreesToRadians },
  get ["delayTime"]() { return delayTime },
  get ["disableDefaultGLStates"]() { return disableDefaultGLStates },
  get ["easeBackIn"]() { return easeBackIn },
  get ["easeBackInOut"]() { return easeBackInOut },
  get ["easeBackOut"]() { return easeBackOut },
  get ["easeBezierAction"]() { return easeBezierAction },
  get ["easeBounceIn"]() { return easeBounceIn },
  get ["easeBounceInOut"]() { return easeBounceInOut },
  get ["easeBounceOut"]() { return easeBounceOut },
  get ["easeCircleActionIn"]() { return easeCircleActionIn },
  get ["easeCircleActionInOut"]() { return easeCircleActionInOut },
  get ["easeCircleActionOut"]() { return easeCircleActionOut },
  get ["easeCubicActionIn"]() { return easeCubicActionIn },
  get ["easeCubicActionInOut"]() { return easeCubicActionInOut },
  get ["easeCubicActionOut"]() { return easeCubicActionOut },
  get ["easeElasticIn"]() { return easeElasticIn },
  get ["easeElasticInOut"]() { return easeElasticInOut },
  get ["easeElasticOut"]() { return easeElasticOut },
  get ["easeExponentialIn"]() { return easeExponentialIn },
  get ["easeExponentialInOut"]() { return easeExponentialInOut },
  get ["easeExponentialOut"]() { return easeExponentialOut },
  get ["easeIn"]() { return easeIn },
  get ["easeInOut"]() { return easeInOut },
  get ["easeOut"]() { return easeOut },
  get ["easeQuadraticActionIn"]() { return easeQuadraticActionIn },
  get ["easeQuadraticActionInOut"]() { return easeQuadraticActionInOut },
  get ["easeQuadraticActionOut"]() { return easeQuadraticActionOut },
  get ["easeQuarticActionIn"]() { return easeQuarticActionIn },
  get ["easeQuarticActionInOut"]() { return easeQuarticActionInOut },
  get ["easeQuarticActionOut"]() { return easeQuarticActionOut },
  get ["easeQuinticActionIn"]() { return easeQuinticActionIn },
  get ["easeQuinticActionInOut"]() { return easeQuinticActionInOut },
  get ["easeQuinticActionOut"]() { return easeQuinticActionOut },
  get ["easeRateAction"]() { return easeRateAction },
  get ["easeSineIn"]() { return easeSineIn },
  get ["easeSineInOut"]() { return easeSineInOut },
  get ["easeSineOut"]() { return easeSineOut },
  get ["enableDefaultGLStates"]() { return enableDefaultGLStates },
  get ["eventManager"]() { return eventManager },
  get ["fadeIn"]() { return fadeIn },
  get ["fadeOut"]() { return fadeOut },
  get ["fadeOutBLTiles"]() { return fadeOutBLTiles },
  get ["fadeOutDownTiles"]() { return fadeOutDownTiles },
  get ["fadeOutTRTiles"]() { return fadeOutTRTiles },
  get ["fadeOutUpTiles"]() { return fadeOutUpTiles },
  get ["fadeTo"]() { return fadeTo },
  get ["flipX"]() { return flipX },
  get ["flipX3D"]() { return flipX3D },
  get ["flipY"]() { return flipY },
  get ["flipY3D"]() { return flipY3D },
  get ["follow"]() { return follow },
  get ["g_NumberOfDraws"]() { return g_NumberOfDraws },
  get ["getControlPointAt"]() { return getControlPointAt },
  get ["getImageFormatByData"]() { return getImageFormatByData },
  get ["getMat4MultiplyValue"]() { return getMat4MultiplyValue },
  get ["getMat4MultiplyValueSIMD"]() { return getMat4MultiplyValueSIMD },
  get ["glBindTexture2D"]() { return glBindTexture2D },
  get ["glBindTexture2DN"]() { return glBindTexture2DN },
  get ["glBindVAO"]() { return glBindVAO },
  get ["glBlendFunc"]() { return glBlendFunc },
  get ["glBlendFuncForParticle"]() { return glBlendFuncForParticle },
  get ["glBlendResetToCache"]() { return glBlendResetToCache },
  get ["glDeleteProgram"]() { return glDeleteProgram },
  get ["glDeleteTexture"]() { return glDeleteTexture },
  get ["glDeleteTextureN"]() { return glDeleteTextureN },
  get ["glEnable"]() { return glEnable },
  get ["glInvalidateStateCache"]() { return glInvalidateStateCache },
  get ["glUseProgram"]() { return glUseProgram },
  get ["grid3DAction"]() { return grid3DAction },
  get ["gridAction"]() { return gridAction },
  get ["hexToColor"]() { return hexToColor },
  get ["hide"]() { return hide },
  get ["imeDispatcher"]() { return imeDispatcher },
  get ["incrementGLDraws"]() { return incrementGLDraws },
  get ["initialized"]() { return initialized },
  get ["inject"]() { return inject },
  get ["inputManager"]() { return inputManager },
  get ["io"]() { return io },
  get ["jumpBy"]() { return jumpBy },
  get ["jumpTiles3D"]() { return jumpTiles3D },
  get ["jumpTo"]() { return jumpTo },
  get ["kmGLFreeAll"]() { return kmGLFreeAll },
  get ["kmGLGetMatrix"]() { return kmGLGetMatrix },
  get ["kmGLLoadIdentity"]() { return kmGLLoadIdentity },
  get ["kmGLLoadMatrix"]() { return kmGLLoadMatrix },
  get ["kmGLMatrixMode"]() { return kmGLMatrixMode },
  get ["kmGLMultMatrix"]() { return kmGLMultMatrix },
  get ["kmGLPopMatrix"]() { return kmGLPopMatrix },
  get ["kmGLPushMatrix"]() { return kmGLPushMatrix },
  get ["kmGLPushMatrixWitMat4"]() { return kmGLPushMatrixWitMat4 },
  get ["kmGLRotatef"]() { return kmGLRotatef },
  get ["kmGLScalef"]() { return kmGLScalef },
  get ["kmGLTranslatef"]() { return kmGLTranslatef },
  get ["kmMat3"]() { return kmMat3 },
  get ["kmMat4"]() { return kmMat4 },
  get ["kmMat4Assign"]() { return kmMat4Assign },
  get ["kmMat4AssignSIMD"]() { return kmMat4AssignSIMD },
  get ["kmMat4Identity"]() { return kmMat4Identity },
  get ["kmMat4Inverse"]() { return kmMat4Inverse },
  get ["kmMat4InverseSIMD"]() { return kmMat4InverseSIMD },
  get ["kmMat4LookAt"]() { return kmMat4LookAt },
  get ["kmMat4LookAtSIMD"]() { return kmMat4LookAtSIMD },
  get ["kmMat4Multiply"]() { return kmMat4Multiply },
  get ["kmMat4MultiplySIMD"]() { return kmMat4MultiplySIMD },
  get ["kmMat4OrthographicProjection"]() { return kmMat4OrthographicProjection },
  get ["kmMat4PerspectiveProjection"]() { return kmMat4PerspectiveProjection },
  get ["kmMat4RotationAxisAngle"]() { return kmMat4RotationAxisAngle },
  get ["kmMat4Translation"]() { return kmMat4Translation },
  get ["kmPlane"]() { return kmPlane },
  get ["kmQuaternion"]() { return kmQuaternion },
  get ["kmVec3"]() { return kmVec3 },
  get ["kmVec4"]() { return kmVec4 },
  get ["km_mat4_stack"]() { return km_mat4_stack },
  get ["km_mat4_stack_pop"]() { return km_mat4_stack_pop },
  get ["km_mat4_stack_push"]() { return km_mat4_stack_push },
  get ["km_mat4_stack_release"]() { return km_mat4_stack_release },
  get ["lazyInitialize"]() { return lazyInitialize },
  get ["lens3D"]() { return lens3D },
  get ["lerp"]() { return lerp },
  get ["liquid"]() { return liquid },
  get ["math"]() { return math },
  get ["modelview_matrix_stack"]() { return modelview_matrix_stack },
  get ["moveBy"]() { return moveBy },
  get ["moveTo"]() { return moveTo },
  get ["nodeDrawSetup"]() { return nodeDrawSetup },
  get ["p"]() { return p },
  get ["pAdd"]() { return pAdd },
  get ["pAddIn"]() { return pAddIn },
  get ["pAngle"]() { return pAngle },
  get ["pAngleSigned"]() { return pAngleSigned },
  get ["pClamp"]() { return pClamp },
  get ["pCompMult"]() { return pCompMult },
  get ["pCompOp"]() { return pCompOp },
  get ["pCross"]() { return pCross },
  get ["pDistance"]() { return pDistance },
  get ["pDistanceSQ"]() { return pDistanceSQ },
  get ["pDot"]() { return pDot },
  get ["pForAngle"]() { return pForAngle },
  get ["pFromSize"]() { return pFromSize },
  get ["pFuzzyEqual"]() { return pFuzzyEqual },
  get ["pIn"]() { return pIn },
  get ["pIntersectPoint"]() { return pIntersectPoint },
  get ["pLength"]() { return pLength },
  get ["pLengthSQ"]() { return pLengthSQ },
  get ["pLerp"]() { return pLerp },
  get ["pLineIntersect"]() { return pLineIntersect },
  get ["pMidpoint"]() { return pMidpoint },
  get ["pMult"]() { return pMult },
  get ["pMultIn"]() { return pMultIn },
  get ["pNeg"]() { return pNeg },
  get ["pNormalize"]() { return pNormalize },
  get ["pNormalizeIn"]() { return pNormalizeIn },
  get ["pPerp"]() { return pPerp },
  get ["pProject"]() { return pProject },
  get ["pRPerp"]() { return pRPerp },
  get ["pRotate"]() { return pRotate },
  get ["pRotateByAngle"]() { return pRotateByAngle },
  get ["pSameAs"]() { return pSameAs },
  get ["pSegmentIntersect"]() { return pSegmentIntersect },
  get ["pSub"]() { return pSub },
  get ["pSubIn"]() { return pSubIn },
  get ["pToAngle"]() { return pToAngle },
  get ["pUnrotate"]() { return pUnrotate },
  get ["pZeroIn"]() { return pZeroIn },
  get ["pageTurn3D"]() { return pageTurn3D },
  get ["place"]() { return place },
  get ["plistParser"]() { return plistParser },
  get ["pointApplyAffineTransform"]() { return pointApplyAffineTransform },
  get ["pointEqualToPoint"]() { return pointEqualToPoint },
  get ["pointPixelsToPoints"]() { return pointPixelsToPoints },
  get ["pointPointsToPixels"]() { return pointPointsToPixels },
  get ["profiler"]() { return profiler },
  get ["progressFromTo"]() { return progressFromTo },
  get ["progressTo"]() { return progressTo },
  get ["projection_matrix_stack"]() { return projection_matrix_stack },
  get ["radiansToDegrees"]() { return radiansToDegrees },
  get ["radiansToDegress"]() { return radiansToDegress },
  get ["rand"]() { return rand },
  get ["random0To1"]() { return random0To1 },
  get ["randomMinus1To1"]() { return randomMinus1To1 },
  get ["rect"]() { return rect },
  get ["rectApplyAffineTransform"]() { return rectApplyAffineTransform },
  get ["rectContainsPoint"]() { return rectContainsPoint },
  get ["rectContainsRect"]() { return rectContainsRect },
  get ["rectEqualToRect"]() { return rectEqualToRect },
  get ["rectGetMaxX"]() { return rectGetMaxX },
  get ["rectGetMaxY"]() { return rectGetMaxY },
  get ["rectGetMidX"]() { return rectGetMidX },
  get ["rectGetMidY"]() { return rectGetMidY },
  get ["rectGetMinX"]() { return rectGetMinX },
  get ["rectGetMinY"]() { return rectGetMinY },
  get ["rectIntersection"]() { return rectIntersection },
  get ["rectIntersectsRect"]() { return rectIntersectsRect },
  get ["rectOverlapsRect"]() { return rectOverlapsRect },
  get ["rectPixelsToPoints"]() { return rectPixelsToPoints },
  get ["rectPointsToPixels"]() { return rectPointsToPixels },
  get ["rectUnion"]() { return rectUnion },
  get ["removeSelf"]() { return removeSelf },
  get ["rendererCanvas"]() { return rendererCanvas },
  get ["rendererWebGL"]() { return rendererWebGL },
  get ["repeat"]() { return repeat },
  get ["repeatForever"]() { return repeatForever },
  get ["reuseGrid"]() { return reuseGrid },
  get ["reverseControlPoints"]() { return reverseControlPoints },
  get ["reverseControlPointsInline"]() { return reverseControlPointsInline },
  get ["reverseTime"]() { return reverseTime },
  get ["ripple3D"]() { return ripple3D },
  get ["rotateBy"]() { return rotateBy },
  get ["rotateTo"]() { return rotateTo },
  get ["s_globalOrderOfArrival"]() { return s_globalOrderOfArrival },
  get ["saxParser"]() { return saxParser },
  get ["scaleBy"]() { return scaleBy },
  get ["scaleTo"]() { return scaleTo },
  get ["screen"]() { return screen },
  get ["sequence"]() { return sequence },
  get ["setBlending"]() { return setBlending },
  get ["setProgram"]() { return setProgram },
  get ["setProjectionMatrixDirty"]() { return setProjectionMatrixDirty },
  get ["shaderCache"]() { return shaderCache },
  get ["shaky3D"]() { return shaky3D },
  get ["shakyTiles3D"]() { return shakyTiles3D },
  get ["shatteredTiles3D"]() { return shatteredTiles3D },
  get ["show"]() { return show },
  get ["shuffleTiles"]() { return shuffleTiles },
  get ["size"]() { return size },
  get ["sizeApplyAffineTransform"]() { return sizeApplyAffineTransform },
  get ["sizeEqualToSize"]() { return sizeEqualToSize },
  get ["sizePixelsToPoints"]() { return sizePixelsToPoints },
  get ["sizePointsToPixels"]() { return sizePointsToPixels },
  get ["skewBy"]() { return skewBy },
  get ["skewTo"]() { return skewTo },
  get ["spawn"]() { return spawn },
  get ["speed"]() { return speed },
  get ["splitCols"]() { return splitCols },
  get ["splitRows"]() { return splitRows },
  get ["spriteFrameCache"]() { return spriteFrameCache },
  get ["stencilBits"]() { return stencilBits },
  get ["stopGrid"]() { return stopGrid },
  get ["swap"]() { return swap },
  get ["targetedAction"]() { return targetedAction },
  get ["tex2"]() { return tex2 },
  get ["textureCache"]() { return textureCache },
  get ["texture_matrix_stack"]() { return texture_matrix_stack },
  get ["tgaDestroy"]() { return tgaDestroy },
  get ["tgaFlipImage"]() { return tgaFlipImage },
  get ["tgaLoadHeader"]() { return tgaLoadHeader },
  get ["tgaLoadImageData"]() { return tgaLoadImageData },
  get ["tgaLoadRLEImageData"]() { return tgaLoadRLEImageData },
  get ["tgaRGBtogreyscale"]() { return tgaRGBtogreyscale },
  get ["tiffReader"]() { return tiffReader },
  get ["tiledGrid3DAction"]() { return tiledGrid3DAction },
  get ["tintBy"]() { return tintBy },
  get ["tintTo"]() { return tintTo },
  get ["toggleVisibility"]() { return toggleVisibility },
  get ["turnOffTiles"]() { return turnOffTiles },
  get ["twirl"]() { return twirl },
  get ["uint8ArrayToUint32Array"]() { return uint8ArrayToUint32Array },
  get ["unzip"]() { return unzip },
  get ["unzipAsArray"]() { return unzipAsArray },
  get ["unzipBase64"]() { return unzipBase64 },
  get ["unzipBase64AsArray"]() { return unzipBase64AsArray },
  get ["vertex2"]() { return vertex2 },
  get ["vertex3"]() { return vertex3 },
  get ["vertexLineIntersect"]() { return vertexLineIntersect },
  get ["vertexLineToPolygon"]() { return vertexLineToPolygon },
  get ["vertexListIsClockwise"]() { return vertexListIsClockwise },
  get ["visibleRect"]() { return visibleRect },
  get ["waves"]() { return waves },
  get ["waves3D"]() { return waves3D },
  get ["wavesTiles3D"]() { return wavesTiles3D },
}
