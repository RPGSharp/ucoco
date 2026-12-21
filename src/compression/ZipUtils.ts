import { inflate } from 'pako'

/**
 * Base64 codec; remaining members are attached by Base64.ts at load time.
 */
export interface Base64Codec {
    name: string
    decode(input: string): string
    decodeAsArray(input: string, bytes: number): number[]
    [key: string]: unknown
}

/**
 * GZip codec; remaining members are attached by Gzip.ts at load time.
 */
export interface GZipCodec {
    name: string
    gunzip(input: string): string
    [key: string]: unknown
}

/**
 * Codec namespace; each sub-codec is attached by its own module.
 */
export interface CodecNamespace {
    name: string
    Base64: Base64Codec
    GZip: GZipCodec
    [key: string]: unknown
}

/**
 * Codec namespace instance.
 */
export const Codec: CodecNamespace = { name: 'Jacob__Codec' } as CodecNamespace

/**
 * Decompresses zlib or gzip data with pako for internal PNG and TMX use.
 * @param value - zlib/gzip byte data
 * @returns decompressed bytes
 */
export function inflateZlib(input: Uint8Array | number[]): Uint8Array {
    const bytes = input instanceof Uint8Array ? input : new Uint8Array(input)
    return inflate(bytes)
}

/**
 * Decompresses a gzipped byte string.
 * @param value - binary string
 * @returns decompressed string
 */
export function unzip(input: string): string {
    return Codec.GZip.gunzip(input)
}

/**
 * Decompresses a base64-encoded gzip string.
 * @param value - base64 string
 * @returns decompressed string
 */
export function unzipBase64(input: string): string {
    const decoded = Codec.Base64.decode(input)
    return Codec.GZip.gunzip(decoded)
}

/**
 * Groups a decompressed byte string into integer arrays.
 * @param value - binary string
 * @param value - bytes per group
 * @returns integer array
 */
function decodedBytes(decoded: string, bytes: number): number[] {
    const result: number[] = []
    for (let i = 0, len = decoded.length / bytes; i < len; i++) {
        result[i] = 0
        for (let j = bytes - 1; j >= 0; --j) {
            result[i] += decoded.charCodeAt(i * bytes + j) << (j * 8)
        }
    }
    return result
}

/**
 * Decompresses base64-encoded gzip data and groups it by bytes.
 * @param value - base64 string
 * @param value - bytes per group
 * @returns integer array
 */
export function unzipBase64AsArray(input: string, bytes: number): number[] {
    return decodedBytes(unzipBase64(input), bytes || 1)
}

/**
 * Decompresses a gzipped byte string and groups it by bytes.
 * @param value - binary string
 * @param value - bytes per group
 * @returns integer array
 */
export function unzipAsArray(input: string, bytes: number): number[] {
    return decodedBytes(unzip(input), bytes || 1)
}

/**
 * Parses a comma-separated string into an integer array.
 * @param value - comma-separated string
 * @returns integer array
 */
export function StringToArray(input: string): number[] {
    const parts = input.split(',')
    const result: number[] = []
    for (const part of parts) {
        result.push(parseInt(part, 10))
    }
    return result
}
