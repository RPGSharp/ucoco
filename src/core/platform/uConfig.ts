import { p } from '../cocoa/uGeometry.js'
import type { Point } from '../cocoa/uGeometry.js'

/**
 * Engine version marker; uses the ucoco brand and version number.
 */
export const ENGINE_VERSION = 'ucoco v0.0.0'

/**
 * Window marker for legacy launcher compatibility; no new global namespace is introduced.
 */
;(window as unknown as { CocosEngine: string }).CocosEngine = ENGINE_VERSION

/**
 * Whether texture-coordinate compensation reduces sampling artifacts.
 */
export const FIX_ARTIFACTS_BY_STRECHING_TEXEL = 0

/**
 * Display position of the FPS statistics overlay.
 */
export const DIRECTOR_STATS_POSITION: Point = p(0, 0)

/**
 * FPS value update interval in seconds.
 */
export const DIRECTOR_FPS_INTERVAL = 0.5

/**
 * Whether nodes allow subpixel rendering.
 */
export const COCOSNODE_RENDER_SUBPIXEL = 1

/**
 * Whether sprite batch nodes allow subpixel rendering.
 */
export const SPRITEBATCHNODE_RENDER_SUBPIXEL = 1

/**
 * Whether blend functions are optimized for premultiplied alpha.
 */
export const OPTIMIZE_BLEND_FUNC_FOR_PREMULTIPLIED_ALPHA = 1

/**
 * Whether texture atlases use triangle strips.
 */
export const TEXTURE_ATLAS_USE_TRIANGLE_STRIP = 0

/**
 * Whether texture atlases use VAOs.
 */
export const TEXTURE_ATLAS_USE_VAO = 0

/**
 * Whether NPOT textures are supported.
 */
export const TEXTURE_NPOT_SUPPORT = 0

/**
 * Filename suffix for high-resolution resources.
 */
export const RETINA_DISPLAY_FILENAME_SUFFIX = '-hd'

/**
 * Whether labels use LA88 textures.
 */
export const USE_LA88_LABELS = 1

/**
 * Sprite debug-drawing toggle.
 */
export const SPRITE_DEBUG_DRAW = 0

/**
 * Sprite batch node debug-drawing toggle.
 */
export const SPRITEBATCHNODE_DEBUG_DRAW = 0

/**
 * BMFont label debug-drawing toggle.
 */
export const LABELBMFONT_DEBUG_DRAW = 0

/**
 * Atlas label debug-drawing toggle.
 */
export const LABELATLAS_DEBUG_DRAW = 0

/**
 * Default vertex capacity of a draw node.
 */
export const DRAWNODE_TOTAL_VERTICES = 20000

/**
 * Default rendering backend identifier.
 */
export const DEFAULT_ENGINE = `${ENGINE_VERSION}-canvas`

/**
 * Whether position-based actions may stack.
 */
export const ENABLE_STACKABLE_ACTIONS = 1

/**
 * Whether the WebGL state cache is enabled.
 */
export const ENABLE_GL_STATE_CACHE = 1
