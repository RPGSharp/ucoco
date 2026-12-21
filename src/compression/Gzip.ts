import { inflate } from 'pako'
import { Codec } from './ZipUtils.js'

/**
 * Converts a binary string to a Uint8Array.
 */
function binaryStringToUint8Array(input: string): Uint8Array {
    const bytes = new Uint8Array(input.length)
    for (let i = 0; i < input.length; i++) {
        bytes[i] = input.charCodeAt(i) & 0xff
    }
    return bytes
}

/**
 * Converts a Uint8Array to a binary string in chunks to avoid argument-length overflow.
 */
function uint8ArrayToBinaryString(input: Uint8Array): string {
    const chunkSize = 0x8000
    let result = ''
    for (let i = 0; i < input.length; i += chunkSize) {
        result += String.fromCharCode(...input.subarray(i, i + chunkSize))
    }
    return result
}

/**
 * pako-backed gzip decoder preserving the legacy `Codec.GZip` facade.
 */
class GZipImpl {
    /**
     * Decompresses a gzip or zlib byte string and returns the first file content.
     * @param value - binary string
     * @returns decompressed string
     */
    static gunzip(input: string): string {
        return uint8ArrayToBinaryString(inflate(binaryStringToUint8Array(input)))
    }

    data: string

    constructor(data = '') {
        this.data = data
    }

    /**
     * Decompresses the byte string held by this instance.
     * @returns decompressed string
     */
    gunzip(): string {
        return GZipImpl.gunzip(this.data)
    }
}

Codec.GZip = GZipImpl as unknown as typeof Codec.GZip
