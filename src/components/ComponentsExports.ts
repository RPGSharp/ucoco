// Components domain barrel for the ucoco namespace; getter descriptors preserve lazy binding.

import { AsyncPool, _canvas, _drawingUtil, _engineLoaded, _gameDiv, _renderContext, _renderType, _supportRender, async, container, create3DContext, director, each, extend, formatStr, game, glExt, inherits, initEngine, isArray, isCrossOrigin, isFunction, isNumber, isObject, isString, isUndefined, loader, path, renderer, sys, view, webglContext, winSize } from './uBoot.js'
import { _LogInfos, _formatString, _initDebugSetting, _logList, _logToWebPage, assert, error, log, warn } from './uDebugger.js'
import { _fpsImage, _loaderImage, _loadingImage } from './Base64Images.js'
import { pool } from './pool/uPool.js'
import { Component } from './ustudio/components/uComponent.js'
import { ComponentContainer } from './ustudio/components/uComponentContainer.js'
import { uStudio } from './ustudio/CocoStudio.js'
import './ustudio/armature/utils/uArmatureDefine.js'
import './ustudio/armature/utils/uDataReaderHelper.js'
import './ustudio/armature/utils/uSpriteFrameCacheHelper.js'
import './ustudio/armature/utils/uTransformHelp.js'
import './ustudio/armature/utils/uTweenFunction.js'
import './ustudio/armature/utils/uUtilMath.js'
import './ustudio/armature/utils/uArmatureDataManager.js'
import './ustudio/armature/datas/uDatas.js'
import './ustudio/armature/display/uDecorativeDisplay.js'
import './ustudio/armature/display/uDisplayFactory.js'
import './ustudio/armature/display/uDisplayManager.js'
import './ustudio/armature/display/uSkin.js'
import './ustudio/armature/display/uSkinRenderCmd.js'
import './ustudio/armature/animation/uProcessBase.js'
import './ustudio/armature/animation/uArmatureAnimation.js'
import './ustudio/armature/animation/uTween.js'
import './ustudio/armature/physics/uColliderDetector.js'
import './ustudio/armature/uArmature.js'
import './ustudio/armature/uArmatureCanvasRenderCmd.js'
import './ustudio/armature/uArmatureWebGLRenderCmd.js'
import './ustudio/armature/uBone.js'
import './ustudio/action/uActionFrame.js'
import './ustudio/action/uActionManager.js'
import './ustudio/action/uActionNode.js'
import './ustudio/action/uActionObject.js'
import './ustudio/components/uComAttribute.js'
import './ustudio/components/uComAudio.js'
import './ustudio/components/uComController.js'
import './ustudio/components/uComRender.js'
import './ustudio/trigger/ObjectFactory.js'
import './ustudio/trigger/TriggerBase.js'
import './ustudio/trigger/TriggerMng.js'
import './ustudio/trigger/TriggerObj.js'
import './ustudio/timeline/ActionTimeline.js'
import './ustudio/timeline/Frame.js'
import './ustudio/timeline/Timeline.js'
import './ustudio/timeline/uSkinNode.js'
import './ustudio/timeline/uBoneNode.js'
import './ustudio/timeline/uSkeletonNode.js'

export { AsyncPool, Component, ComponentContainer, _LogInfos, _canvas, _drawingUtil, _engineLoaded, _formatString, _fpsImage, _gameDiv, _initDebugSetting, _loaderImage }
export { _loadingImage, _logList, _logToWebPage, _renderContext, _renderType, _supportRender, assert, async, uStudio, container, create3DContext, director }
export { each, error, extend, formatStr, game, glExt, inherits, initEngine, isArray, isCrossOrigin, isFunction, isNumber }
export { isObject, isString, isUndefined, loader, log, path, pool, renderer, sys, view, warn, webglContext }
export { winSize }

export default {
  get ["AsyncPool"]() { return AsyncPool },
  get ["Component"]() { return Component },
  get ["ComponentContainer"]() { return ComponentContainer },
  get ["_LogInfos"]() { return _LogInfos },
  get ["_canvas"]() { return _canvas },
  get ["_drawingUtil"]() { return _drawingUtil },
  get ["_engineLoaded"]() { return _engineLoaded },
  get ["_formatString"]() { return _formatString },
  get ["_fpsImage"]() { return _fpsImage },
  get ["_gameDiv"]() { return _gameDiv },
  get ["_initDebugSetting"]() { return _initDebugSetting },
  get ["_loaderImage"]() { return _loaderImage },
  get ["_loadingImage"]() { return _loadingImage },
  get ["_logList"]() { return _logList },
  get ["_logToWebPage"]() { return _logToWebPage },
  get ["_renderContext"]() { return _renderContext },
  get ["_renderType"]() { return _renderType },
  get ["_supportRender"]() { return _supportRender },
  get ["assert"]() { return assert },
  get ["async"]() { return async },
  get ["uStudio"]() { return uStudio },
  get ["container"]() { return container },
  get ["create3DContext"]() { return create3DContext },
  get ["director"]() { return director },
  get ["each"]() { return each },
  get ["error"]() { return error },
  get ["extend"]() { return extend },
  get ["formatStr"]() { return formatStr },
  get ["game"]() { return game },
  get ["glExt"]() { return glExt },
  get ["inherits"]() { return inherits },
  get ["initEngine"]() { return initEngine },
  get ["isArray"]() { return isArray },
  get ["isCrossOrigin"]() { return isCrossOrigin },
  get ["isFunction"]() { return isFunction },
  get ["isNumber"]() { return isNumber },
  get ["isObject"]() { return isObject },
  get ["isString"]() { return isString },
  get ["isUndefined"]() { return isUndefined },
  get ["loader"]() { return loader },
  get ["log"]() { return log },
  get ["path"]() { return path },
  get ["pool"]() { return pool },
  get ["renderer"]() { return renderer },
  get ["sys"]() { return sys },
  get ["view"]() { return view },
  get ["warn"]() { return warn },
  get ["webglContext"]() { return webglContext },
  get ["winSize"]() { return winSize },
}
