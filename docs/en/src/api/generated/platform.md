# Platform Configuration API

> Generated from TSDoc comments in the source. Do not edit by hand.

## Symbols

## $

```ts
let $: any
```

the dollar sign, classic like jquery, this selector add extra methods to HTMLElement without touching its prototype it is also chainable like jquery

| Parameter | Description |
| --- | --- |
| `value` | x - pass in a css selector in string or the whole HTMLElement (Type: HTMLElement|String) |

Returns: (Type: $)

<!-- source: core/platform/MiniFramework.ts -->

## $new

```ts
let $new: any
```

Creates a new element, and adds $ methods

| Parameter | Description |
| --- | --- |
| `value` | x - name of the element tag to create (Type: String) |

Returns: (Type: $)

<!-- source: core/platform/MiniFramework.ts -->

## associateWithNative

```ts
function associateWithNative(_jsObj: unknown, _superclass: unknown): void
```

JS-binding compatibility placeholder; no action needed on the web target.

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

Class constructor supporting new, extend and implement.

<!-- source: core/platform/uClass.ts -->

## ClassProps

```ts
type ClassProps = Record<string, any>
```

Indexable property dictionary used by legacy class definitions.

<!-- source: core/platform/uClass.ts -->

## ClassPrototype

```ts
interface ClassPrototype
```

Class prototype preserving legacy getter/setter registries and instance IDs.

<!-- source: core/platform/uClass.ts -->

## clone

```ts
let clone: <T>(obj: T) => T
```

Copies an object and its enumerable properties while preserving the prototype chain.

| Parameter | Description |
| --- | --- |
| `value` | Source object |

Returns: New object

<!-- source: core/platform/uClass.ts -->

## COCOSNODE_RENDER_SUBPIXEL

```ts
const COCOSNODE_RENDER_SUBPIXEL: 1
```

Whether nodes allow subpixel rendering.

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

Default rendering backend identifier.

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

Configures getters/setters on a prototype and records method-to-property mappings.

| Parameter | Description |
| --- | --- |
| `value` | Target prototype |
| `value` | Property name |
| `value` | Getter function |
| `value` | Setter function |
| `value` | Getter method name |
| `value` | Setter method name |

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

FPS value update interval in seconds.

<!-- source: core/platform/uConfig.ts -->

## DIRECTOR_STATS_POSITION

```ts
const DIRECTOR_STATS_POSITION: Point
```

Display position of the FPS statistics overlay.

<!-- source: core/platform/uConfig.ts -->

## DRAWNODE_TOTAL_VERTICES

```ts
const DRAWNODE_TOTAL_VERTICES: 20000
```

Default vertex capacity of a draw node.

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

Whether the WebGL state cache is enabled.

<!-- source: core/platform/uConfig.ts -->

## ENABLE_STACKABLE_ACTIONS

```ts
const ENABLE_STACKABLE_ACTIONS: 1
```

Whether position-based actions may stack.

<!-- source: core/platform/uConfig.ts -->

## ENGINE_VERSION

```ts
const ENGINE_VERSION: "ucoco v0.0.0"
```

Engine version marker; uses the ucoco brand and version number.

<!-- source: core/platform/uConfig.ts -->

## FIX_ARTIFACTS_BY_STRECHING_TEXEL

```ts
const FIX_ARTIFACTS_BY_STRECHING_TEXEL: 0
```

Whether texture-coordinate compensation reduces sampling artifacts.

<!-- source: core/platform/uConfig.ts -->

## FMT_JPG

```ts
const FMT_JPG: 0
```

JPEG image format identifier.

<!-- source: core/platform/uCommon.ts -->

## FMT_PNG

```ts
const FMT_PNG: 1
```

PNG image format identifier.

<!-- source: core/platform/uCommon.ts -->

## FMT_RAWDATA

```ts
const FMT_RAWDATA: 3
```

Raw data format identifier.

<!-- source: core/platform/uCommon.ts -->

## FMT_TIFF

```ts
const FMT_TIFF: 2
```

TIFF image format identifier.

<!-- source: core/platform/uCommon.ts -->

## FMT_UNKNOWN

```ts
const FMT_UNKNOWN: 5
```

Unknown image format identifier.

<!-- source: core/platform/uCommon.ts -->

## FMT_WEBP

```ts
const FMT_WEBP: 4
```

WebP image format identifier.

<!-- source: core/platform/uCommon.ts -->

## getImageFormatByData

```ts
function getImageFormatByData(imgData: ArrayLike<number>): number
```

Detects the image format from header bytes.

<!-- source: core/platform/uCommon.ts -->

## inject

```ts
let inject: (srcPrototype: ClassProps, destPrototype: ClassProps) => void
```

Injects properties from one prototype into another.

| Parameter | Description |
| --- | --- |
| `value` | Source prototype |
| `value` | Target prototype |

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

Keyboard key-code map.

<!-- source: core/platform/uCommon.ts -->

## LABELATLAS_DEBUG_DRAW

```ts
const LABELATLAS_DEBUG_DRAW: 0
```

Atlas label debug-drawing toggle.

<!-- source: core/platform/uConfig.ts -->

## LABELBMFONT_DEBUG_DRAW

```ts
const LABELBMFONT_DEBUG_DRAW: 0
```

BMFont label debug-drawing toggle.

<!-- source: core/platform/uConfig.ts -->

## OPTIMIZE_BLEND_FUNC_FOR_PREMULTIPLIED_ALPHA

```ts
const OPTIMIZE_BLEND_FUNC_FOR_PREMULTIPLIED_ALPHA: 1
```

Whether blend functions are optimized for premultiplied alpha.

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

| Parameter | Description |
| --- | --- |
| `value` | containerStg - The container strategy (Type: ContainerStrategy) |
| `value` | contentStg - The content strategy (Type: ContentStrategy) |

<!-- source: core/platform/uEGLView.ts -->

## RETINA_DISPLAY_FILENAME_SUFFIX

```ts
const RETINA_DISPLAY_FILENAME_SUFFIX: "-hd"
```

Filename suffix for high-resolution resources.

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

Sprite debug-drawing toggle.

<!-- source: core/platform/uConfig.ts -->

## SPRITEBATCHNODE_DEBUG_DRAW

```ts
const SPRITEBATCHNODE_DEBUG_DRAW: 0
```

Sprite batch node debug-drawing toggle.

<!-- source: core/platform/uConfig.ts -->

## SPRITEBATCHNODE_RENDER_SUBPIXEL

```ts
const SPRITEBATCHNODE_RENDER_SUBPIXEL: 1
```

Whether sprite batch nodes allow subpixel rendering.

<!-- source: core/platform/uConfig.ts -->

## TempRegistry

```ts
interface TempRegistry
```

Registry of temporary mount points shared between modules.

<!-- source: core/platform/uCommon.ts -->

## TEXTURE_ATLAS_USE_TRIANGLE_STRIP

```ts
const TEXTURE_ATLAS_USE_TRIANGLE_STRIP: 0
```

Whether texture atlases use triangle strips.

<!-- source: core/platform/uConfig.ts -->

## TEXTURE_ATLAS_USE_VAO

```ts
const TEXTURE_ATLAS_USE_VAO: 0
```

Whether texture atlases use VAOs.

<!-- source: core/platform/uConfig.ts -->

## TEXTURE_NPOT_SUPPORT

```ts
const TEXTURE_NPOT_SUPPORT: 0
```

Whether NPOT textures are supported.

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

Whether labels use LA88 textures.

<!-- source: core/platform/uConfig.ts -->

## visibleRect

```ts
let visibleRect: any
```

visibleRect is a singleton object which defines the actual visible rect of the current view, it should represent the same rect as view.getViewportRect()  - topLeft (Point): Top left coordinate of the screen related to the game scene - topRight (Point): Top right coordinate of the screen related to the game scene - top (Point): Top center coordinate of the screen related to the game scene - bottomLeft (Point): Bottom left coordinate of the screen related to the game scene - bottomRight (Point): Bottom right coordinate of the screen related to the game scene - bottom (Point): Bottom center coordinate of the screen related to the game scene - center (Point): Center coordinate of the screen related to the game scene - left (Point): Left center coordinate of the screen related to the game scene - right (Point): Right center coordinate of the screen related to the game scene - width (Number): Width of the screen - height (Number): Height of the screen

<!-- source: core/platform/uVisibleRect.ts -->
