# 平台配置 API

> 本页由源码 TSDoc 注释自动生成，请勿手工编辑。

## 符号

## $

```ts
let $: any
```

the dollar sign, classic like jquery, this selector add extra methods to HTMLElement without touching its prototype it is also chainable like jquery

| 参数 | 说明 |
| --- | --- |
| `value` | x - pass in a css selector in string or the whole HTMLElement (Type: HTMLElement|String) |

返回：(Type: $)

<!-- source: core/platform/MiniFramework.ts -->

## $new

```ts
let $new: any
```

Creates a new element, and adds $ methods

| 参数 | 说明 |
| --- | --- |
| `value` | x - name of the element tag to create (Type: String) |

返回：(Type: $)

<!-- source: core/platform/MiniFramework.ts -->

## associateWithNative

```ts
function associateWithNative(_jsObj: unknown, _superclass: unknown): void
```

JS 绑定兼容占位函数；Web 目标无需额外处理。

<!-- source: core/platform/uCommon.ts -->

## Class

```ts
let Class: ClassConstructor
```

Base Class; create subclasses with Class.extend().

<!-- source: core/platform/uClass.ts -->

## ClassConstructor

```ts
interface ClassConstructor
```

类构造器：支持 new、extend 与 implement。

<!-- source: core/platform/uClass.ts -->

## ClassProps

```ts
type ClassProps = Record<string, any>
```

可索引的属性字典，用于 legacy 类定义。

<!-- source: core/platform/uClass.ts -->

## ClassPrototype

```ts
interface ClassPrototype
```

类原型；保留 legacy 的 getter/setter 注册表与实例编号。

<!-- source: core/platform/uClass.ts -->

## clone

```ts
let clone: <T>(obj: T) => T
```

复制对象及其可枚举属性，保持原型链一致。

| 参数 | 说明 |
| --- | --- |
| `value` | obj - 源对象 |

返回：新对象

<!-- source: core/platform/uClass.ts -->

## COCOSNODE_RENDER_SUBPIXEL

```ts
const COCOSNODE_RENDER_SUBPIXEL: 1
```

节点是否允许亚像素渲染。

<!-- source: core/platform/uConfig.ts -->

## ContainerStrategy

```ts
let ContainerStrategy: any
```

ContainerStrategy class is the root strategy class of container's scale strategy, it controls the behavior of how to scale the container and _canvas object  Extends: Class.

<!-- source: core/platform/uEGLView.ts -->

## ContentStrategy

```ts
let ContentStrategy: any
```

ContentStrategy class is the root strategy class of content's scale strategy, it controls the behavior of how to scale the scene and setup the viewport for the game  Extends: Class.

<!-- source: core/platform/uEGLView.ts -->

## DEFAULT_ENGINE

```ts
const DEFAULT_ENGINE: "ucoco v0.0.0-canvas"
```

默认渲染后端标识。

<!-- source: core/platform/uConfig.ts -->

## defineGetterSetter

```ts
let defineGetterSetter: (
    proto: any,
    prop: string,
    getter?: (...args: any[]) => any,
    setter?: (...args: any[]) => any,
    getterName?: string,
    setterName?: string,
) => void
```

配置原型上的 getter/setter，并记录方法名到属性的映射。

| 参数 | 说明 |
| --- | --- |
| `value` | destPrototype - 目标原型 |
| `value` | prop - 属性名 |
| `value` | getter - getter 函数 |
| `value` | setter - setter 函数 |
| `value` | getterName - getter 方法名 |
| `value` | setterName - setter 方法名 |

<!-- source: core/platform/uClass.ts -->

## DENSITYDPI_DEVICE

```ts
let DENSITYDPI_DEVICE: any
```

Device density identifier.

<!-- source: core/platform/uEGLView.ts -->

## DENSITYDPI_HIGH

```ts
let DENSITYDPI_HIGH: any
```

High density identifier.

<!-- source: core/platform/uEGLView.ts -->

## DENSITYDPI_LOW

```ts
let DENSITYDPI_LOW: any
```

Low density identifier.

<!-- source: core/platform/uEGLView.ts -->

## DENSITYDPI_MEDIUM

```ts
let DENSITYDPI_MEDIUM: any
```

Medium density identifier.

<!-- source: core/platform/uEGLView.ts -->

## DIRECTOR_FPS_INTERVAL

```ts
const DIRECTOR_FPS_INTERVAL: 0.5
```

FPS 值更新间隔（秒）。

<!-- source: core/platform/uConfig.ts -->

## DIRECTOR_STATS_POSITION

```ts
const DIRECTOR_STATS_POSITION: Point
```

FPS 统计信息显示位置。

<!-- source: core/platform/uConfig.ts -->

## DRAWNODE_TOTAL_VERTICES

```ts
const DRAWNODE_TOTAL_VERTICES: 20000
```

绘制节点默认顶点容量。

<!-- source: core/platform/uConfig.ts -->

## EGLView

```ts
let EGLView: any
```

view is the singleton object which represents the game window. It's main task include:  - Apply the design resolution policy  - Provide interaction with the window, like resize event on web, retina display support, etc...  - Manage the game view port which can be different with the window  - Manage the content scale and translation  Since the view is a singleton, you don't need to call any constructor or create functions, the standard way to use it is by calling:  - view.methodName(); Extends: Class.

<!-- source: core/platform/uEGLView.ts -->

## ENABLE_GL_STATE_CACHE

```ts
const ENABLE_GL_STATE_CACHE: 1
```

是否启用 WebGL 状态缓存。

<!-- source: core/platform/uConfig.ts -->

## ENABLE_STACKABLE_ACTIONS

```ts
const ENABLE_STACKABLE_ACTIONS: 1
```

是否允许位置类动作叠加。

<!-- source: core/platform/uConfig.ts -->

## ENGINE_VERSION

```ts
const ENGINE_VERSION: "ucoco v0.0.0"
```

引擎版本标记；使用 ucoco 自有品牌与版本号。

<!-- source: core/platform/uConfig.ts -->

## FIX_ARTIFACTS_BY_STRECHING_TEXEL

```ts
const FIX_ARTIFACTS_BY_STRECHING_TEXEL: 0
```

是否通过纹理坐标补偿减少采样伪影。

<!-- source: core/platform/uConfig.ts -->

## FMT_JPG

```ts
const FMT_JPG: 0
```

JPEG 图片格式标识。

<!-- source: core/platform/uCommon.ts -->

## FMT_PNG

```ts
const FMT_PNG: 1
```

PNG 图片格式标识。

<!-- source: core/platform/uCommon.ts -->

## FMT_RAWDATA

```ts
const FMT_RAWDATA: 3
```

原始数据格式标识。

<!-- source: core/platform/uCommon.ts -->

## FMT_TIFF

```ts
const FMT_TIFF: 2
```

TIFF 图片格式标识。

<!-- source: core/platform/uCommon.ts -->

## FMT_UNKNOWN

```ts
const FMT_UNKNOWN: 5
```

未知图片格式标识。

<!-- source: core/platform/uCommon.ts -->

## FMT_WEBP

```ts
const FMT_WEBP: 4
```

WebP 图片格式标识。

<!-- source: core/platform/uCommon.ts -->

## getImageFormatByData

```ts
function getImageFormatByData(imgData: ArrayLike<number>): number
```

根据文件头字节判断图片格式。

<!-- source: core/platform/uCommon.ts -->

## inject

```ts
let inject: (srcPrototype: ClassProps, destPrototype: ClassProps) => void
```

把一个原型上的属性注入另一个原型。

| 参数 | 说明 |
| --- | --- |
| `value` | srcPrototype - 源原型 |
| `value` | destPrototype - 目标原型 |

<!-- source: core/platform/uClass.ts -->

## inputManager

```ts
let inputManager: any
```

This class manages all events of input. include: touch, mouse, accelerometer, keyboard

<!-- source: core/platform/uInputManager.ts -->

## KEY

```ts
const KEY: Record<string, number>
```

键盘按键码映射。

<!-- source: core/platform/uCommon.ts -->

## LABELATLAS_DEBUG_DRAW

```ts
const LABELATLAS_DEBUG_DRAW: 0
```

图集标签调试绘制开关。

<!-- source: core/platform/uConfig.ts -->

## LABELBMFONT_DEBUG_DRAW

```ts
const LABELBMFONT_DEBUG_DRAW: 0
```

BMFont 标签调试绘制开关。

<!-- source: core/platform/uConfig.ts -->

## OPTIMIZE_BLEND_FUNC_FOR_PREMULTIPLIED_ALPHA

```ts
const OPTIMIZE_BLEND_FUNC_FOR_PREMULTIPLIED_ALPHA: 1
```

是否针对预乘 alpha 优化混合函数。

<!-- source: core/platform/uConfig.ts -->

## plistParser

```ts
let plistParser: any
```

A Plist Parser Type: PlistParser.

<!-- source: core/platform/uSAXParser.ts -->

## PlistParser

```ts
let PlistParser: any
```

plistParser is a singleton object for parsing plist files Extends: SAXParser.

<!-- source: core/platform/uSAXParser.ts -->

## ResolutionPolicy

```ts
let ResolutionPolicy: any
```

ResolutionPolicy class is the root strategy class of scale strategy, its main task is to maintain the compatibility with Cocos2d-x  Extends: Class.

| 参数 | 说明 |
| --- | --- |
| `value` | containerStg - The container strategy (Type: ContainerStrategy) |
| `value` | contentStg - The content strategy (Type: ContentStrategy) |

<!-- source: core/platform/uEGLView.ts -->

## RETINA_DISPLAY_FILENAME_SUFFIX

```ts
const RETINA_DISPLAY_FILENAME_SUFFIX: "-hd"
```

高清资源文件名后缀。

<!-- source: core/platform/uConfig.ts -->

## saxParser

```ts
let saxParser: any
```

Shared SAX parser instance.

<!-- source: core/platform/uSAXParser.ts -->

## SAXParser

```ts
let SAXParser: any
```

A SAX Parser Extends: Class.

<!-- source: core/platform/uSAXParser.ts -->

## screen

```ts
let screen: any
```

The fullscreen API provides an easy way for web content to be presented using the user's entire screen. It's invalid on safari, QQbrowser and android browser

<!-- source: core/platform/uScreen.ts -->

## SPRITE_DEBUG_DRAW

```ts
const SPRITE_DEBUG_DRAW: 0
```

精灵调试绘制开关。

<!-- source: core/platform/uConfig.ts -->

## SPRITEBATCHNODE_DEBUG_DRAW

```ts
const SPRITEBATCHNODE_DEBUG_DRAW: 0
```

精灵批节点调试绘制开关。

<!-- source: core/platform/uConfig.ts -->

## SPRITEBATCHNODE_RENDER_SUBPIXEL

```ts
const SPRITEBATCHNODE_RENDER_SUBPIXEL: 1
```

精灵批节点是否允许亚像素渲染。

<!-- source: core/platform/uConfig.ts -->

## TempRegistry

```ts
interface TempRegistry
```

模块间临时挂载点的注册表。

<!-- source: core/platform/uCommon.ts -->

## TEXTURE_ATLAS_USE_TRIANGLE_STRIP

```ts
const TEXTURE_ATLAS_USE_TRIANGLE_STRIP: 0
```

纹理图集是否使用三角带绘制。

<!-- source: core/platform/uConfig.ts -->

## TEXTURE_ATLAS_USE_VAO

```ts
const TEXTURE_ATLAS_USE_VAO: 0
```

纹理图集是否使用 VAO。

<!-- source: core/platform/uConfig.ts -->

## TEXTURE_NPOT_SUPPORT

```ts
const TEXTURE_NPOT_SUPPORT: 0
```

是否支持 NPOT 纹理。

<!-- source: core/platform/uConfig.ts -->

## Touches

```ts
let Touches: any
```

Internal implementation detail.

<!-- source: core/platform/uEGLView.ts -->

## TouchesIntergerDict

```ts
let TouchesIntergerDict: any
```

Legacy dictionary of touch objects.

<!-- source: core/platform/uEGLView.ts -->

## UIInterfaceOrientationLandscapeLeft

```ts
let UIInterfaceOrientationLandscapeLeft: any
```

ignore

<!-- source: core/platform/uInputManager.ts -->

## UIInterfaceOrientationLandscapeRight

```ts
let UIInterfaceOrientationLandscapeRight: any
```

Type: number.

<!-- source: core/platform/uInputManager.ts -->

## UIInterfaceOrientationPortrait

```ts
let UIInterfaceOrientationPortrait: any
```

Type: number.

<!-- source: core/platform/uInputManager.ts -->

## UIInterfaceOrientationPortraitUpsideDown

```ts
let UIInterfaceOrientationPortraitUpsideDown: any
```

Type: number.

<!-- source: core/platform/uInputManager.ts -->

## USE_LA88_LABELS

```ts
const USE_LA88_LABELS: 1
```

标签是否使用 LA88 纹理。

<!-- source: core/platform/uConfig.ts -->

## visibleRect

```ts
let visibleRect: any
```

visibleRect is a singleton object which defines the actual visible rect of the current view, it should represent the same rect as view.getViewportRect()  - topLeft (Point): Top left coordinate of the screen related to the game scene - topRight (Point): Top right coordinate of the screen related to the game scene - top (Point): Top center coordinate of the screen related to the game scene - bottomLeft (Point): Bottom left coordinate of the screen related to the game scene - bottomRight (Point): Bottom right coordinate of the screen related to the game scene - bottom (Point): Bottom center coordinate of the screen related to the game scene - center (Point): Center coordinate of the screen related to the game scene - left (Point): Left center coordinate of the screen related to the game scene - right (Point): Right center coordinate of the screen related to the game scene - width (Number): Width of the screen - height (Number): Height of the screen

<!-- source: core/platform/uVisibleRect.ts -->
