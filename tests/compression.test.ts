import { describe, expect, test } from 'bun:test'
import { deflate, gzip } from 'pako'
import {
  Codec,
  StringToArray,
  inflateZlib,
  unzipBase64AsArray,
  unzipAsArray,
} from '../src/compression/ZipUtils.js'
import { uint8ArrayToUint32Array } from '../src/compression/Base64.js'
import '../src/compression/Gzip.js'
import { PNGReader } from '../src/particle/uPNGReader.js'

function bytesToBinary(bytes: Uint8Array): string {
  let result = ''
  for (const byte of bytes) result += String.fromCharCode(byte)
  return result
}

function makePng(width: number, height: number, rgb: number[]): Uint8Array {
  const scanline = new Uint8Array(1 + width * height * 3)
  scanline[0] = 0 // filter: none
  scanline.set(rgb, 1)
  const idat = deflate(scanline)

  const parts: number[] = [137, 80, 78, 71, 13, 10, 26, 10]
  const chunk = (type: string, data: number[]) => {
    const length = data.length
    parts.push((length >>> 24) & 0xff, (length >>> 16) & 0xff, (length >>> 8) & 0xff, length & 0xff)
    for (const char of type) parts.push(char.charCodeAt(0))
    parts.push(...data, 0, 0, 0, 0) // CRC 不参与解析，占位即可
  }

  const ihdr = [
    (width >>> 24) & 0xff, (width >>> 16) & 0xff, (width >>> 8) & 0xff, width & 0xff,
    (height >>> 24) & 0xff, (height >>> 16) & 0xff, (height >>> 8) & 0xff, height & 0xff,
    8, 2, 0, 0, 0,
  ]
  chunk('IHDR', ihdr)
  chunk('IDAT', Array.from(idat))
  chunk('IEND', [])
  return new Uint8Array(parts)
}

describe('compression facade backed by pako', () => {
  test('inflateZlib accepts Uint8Array and number[]', () => {
    const source = new Uint8Array([10, 20, 30, 40, 50])
    const compressed = deflate(source)
    expect(Array.from(inflateZlib(compressed))).toEqual(Array.from(source))
    expect(Array.from(inflateZlib(Array.from(compressed)))).toEqual(Array.from(source))
  })

  test('unzipBase64AsArray decompresses the gzip chain', () => {
    const source = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8])
    const packed = gzip(source)
    const base64 = Buffer.from(packed).toString('base64')
    expect(unzipBase64AsArray(base64, 4)).toEqual([0x04030201, 0x08070605])
  })

  test('unzipAsArray keeps the binary-string facade', () => {
    const source = new Uint8Array([9, 8, 7, 6])
    const packed = gzip(source)
    expect(unzipAsArray(bytesToBinary(packed), 2)).toEqual([0x0809, 0x0607])
  })

  test('TMX zlib branch decodes base64 into uint32 tiles', () => {
    const tiles = new Uint8Array([1, 0, 0, 0, 2, 0, 0, 0])
    const packed = deflate(tiles)
    const base64 = Buffer.from(packed).toString('base64')
    const bytes = Codec.Base64.decodeAsArray(base64, 1)
    const inflated = inflateZlib(bytes)
    const result = uint8ArrayToUint32Array(inflated)
    expect(result).not.toBeNull()
    expect(Array.from(result as Uint32Array)).toEqual([1, 2])
  })

  test('PNGReader inflates a valid IDAT stream', () => {
    const reader = new PNGReader(makePng(1, 1, [12, 34, 56]))
    expect(reader.width).toBe(1)
    expect(reader.height).toBe(1)
    expect(Array.from(reader.decodePixels())).toEqual([12, 34, 56])
  })

  test('StringToArray keeps the legacy comma-separated form', () => {
    expect(StringToArray('1,2,3')).toEqual([1, 2, 3])
  })
})
