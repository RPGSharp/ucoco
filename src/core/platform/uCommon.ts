/**
 * Registry of temporary mount points shared between modules.
 */
export interface TempRegistry {
    [key: string]: (() => void) | undefined
}

/**
 * Temporary mount points shared across modules.
 */
export const _tmp: TempRegistry = {}

/**
 * JS-binding compatibility placeholder; no action needed on the web target.
 */
export function associateWithNative(_jsObj: unknown, _superclass: unknown): void {
    void _jsObj
    void _superclass
}

/**
 * Keyboard key-code map.
 */
export const KEY: Record<string, number> = {
    none: 0,

    back: 6,
    menu: 18,

    backspace: 8,
    tab: 9,
    enter: 13,

    shift: 16,
    ctrl: 17,
    alt: 18,
    pause: 19,
    capslock: 20,

    escape: 27,
    space: 32,
    pageup: 33,
    pagedown: 34,
    end: 35,
    home: 36,
    left: 37,
    up: 38,
    right: 39,
    down: 40,
    select: 41,

    insert: 45,
    Delete: 46,
    0: 48,
    1: 49,
    2: 50,
    3: 51,
    4: 52,
    5: 53,
    6: 54,
    7: 55,
    8: 56,
    9: 57,
    a: 65,
    b: 66,
    c: 67,
    d: 68,
    e: 69,
    f: 70,
    g: 71,
    h: 72,
    i: 73,
    j: 74,
    k: 75,
    l: 76,
    m: 77,
    n: 78,
    o: 79,
    p: 80,
    q: 81,
    r: 82,
    s: 83,
    t: 84,
    u: 85,
    v: 86,
    w: 87,
    x: 88,
    y: 89,
    z: 90,

    num0: 96,
    num1: 97,
    num2: 98,
    num3: 99,
    num4: 100,
    num5: 101,
    num6: 102,
    num7: 103,
    num8: 104,
    num9: 105,
    '*': 106,
    '+': 107,
    '-': 109,
    numdel: 110,
    '/': 111,
    f1: 112,
    f2: 113,
    f3: 114,
    f4: 115,
    f5: 116,
    f6: 117,
    f7: 118,
    f8: 119,
    f9: 120,
    f10: 121,
    f11: 122,
    f12: 123,

    numlock: 144,
    scrolllock: 145,

    ';': 186,
    semicolon: 186,
    equal: 187,
    '=': 187,
    ',': 188,
    comma: 188,
    dash: 189,
    '.': 190,
    period: 190,
    forwardslash: 191,
    grave: 192,
    '[': 219,
    openbracket: 219,
    backslash: 220,
    ']': 221,
    closebracket: 221,
    quote: 222,

    dpadLeft: 1000,
    dpadRight: 1001,
    dpadUp: 1003,
    dpadDown: 1004,
    dpadCenter: 1005,
}

/**
 * JPEG image format identifier.
 */
export const FMT_JPG = 0

/**
 * PNG image format identifier.
 */
export const FMT_PNG = 1

/**
 * TIFF image format identifier.
 */
export const FMT_TIFF = 2

/**
 * Raw data format identifier.
 */
export const FMT_RAWDATA = 3

/**
 * WebP image format identifier.
 */
export const FMT_WEBP = 4

/**
 * Unknown image format identifier.
 */
export const FMT_UNKNOWN = 5

/**
 * Detects the image format from header bytes.
 */
export function getImageFormatByData(imgData: ArrayLike<number>): number {
    if (imgData.length > 8
        && imgData[0] === 0x89
        && imgData[1] === 0x50
        && imgData[2] === 0x4e
        && imgData[3] === 0x47
        && imgData[4] === 0x0d
        && imgData[5] === 0x0a
        && imgData[6] === 0x1a
        && imgData[7] === 0x0a) {
        return FMT_PNG
    }

    if (imgData.length > 2
        && ((imgData[0] === 0x49 && imgData[1] === 0x49)
            || (imgData[0] === 0x4d && imgData[1] === 0x4d)
            || (imgData[0] === 0xff && imgData[1] === 0xd8))) {
        return FMT_TIFF
    }

    return FMT_UNKNOWN
}
