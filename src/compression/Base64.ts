import { Codec } from './ZipUtils.js'
import type { Base64Codec } from './ZipUtils.js'

/**
 * Groups a Uint8Array into a Uint32Array by four bytes; returns null when the length is not a multiple of four.
 */
export let uint8ArrayToUint32Array: (uint8Arr: Uint8Array) => Uint32Array | number[] | null

/** Base64 decoder implementation, including the legacy `_keyStr` field. */
interface Base64CodecImpl extends Base64Codec {
    _keyStr: string
}

const base64: Base64CodecImpl = {
    name: 'Jacob__Codec__Base64',
    _keyStr: 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=',

    decode(this: Base64CodecImpl, input: string): string {
        const output: string[] = []
        let chr1: number
        let chr2: number
        let chr3: number
        let enc1: number
        let enc2: number
        let enc3: number
        let enc4: number
        let i = 0

        const cleanInput = input.replace(/[^A-Za-z0-9\+\/\=]/g, '')
        while (i < cleanInput.length) {
            enc1 = this._keyStr.indexOf(cleanInput.charAt(i++))
            enc2 = this._keyStr.indexOf(cleanInput.charAt(i++))
            enc3 = this._keyStr.indexOf(cleanInput.charAt(i++))
            enc4 = this._keyStr.indexOf(cleanInput.charAt(i++))

            chr1 = (enc1 << 2) | (enc2 >> 4)
            chr2 = ((enc2 & 15) << 4) | (enc3 >> 2)
            chr3 = ((enc3 & 3) << 6) | enc4

            output.push(String.fromCharCode(chr1))
            if (enc3 !== 64) {
                output.push(String.fromCharCode(chr2))
            }
            if (enc4 !== 64) {
                output.push(String.fromCharCode(chr3))
            }
        }
        return output.join('')
    },

    decodeAsArray(this: Base64CodecImpl, input: string, bytes: number): number[] {
        const decoded = this.decode(input)
        const result: number[] = []
        for (let i = 0, len = decoded.length / bytes; i < len; i++) {
            result[i] = 0
            for (let j = bytes - 1; j >= 0; --j) {
                result[i] += decoded.charCodeAt(i * bytes + j) << (j * 8)
            }
        }
        return result
    },
}

Codec.Base64 = base64

uint8ArrayToUint32Array = function (uint8Arr: Uint8Array): Uint32Array | number[] | null {
    if (uint8Arr.length % 4 !== 0) {
        return null
    }
    const arrLen = uint8Arr.length / 4
    const retArr: Uint32Array | number[] = typeof Uint32Array !== 'undefined' ? new Uint32Array(arrLen) : []
    for (let i = 0; i < arrLen; i++) {
        const offset = i * 4
        retArr[i] = uint8Arr[offset] + uint8Arr[offset + 1] * (1 << 8) +
            uint8Arr[offset + 2] * (1 << 16) + uint8Arr[offset + 3] * (1 << 24)
    }
    return retArr
}
