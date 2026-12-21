# Compression API

> Generated from TSDoc comments in the source. Do not edit by hand.

## Symbols

## Base64Codec

```ts
interface Base64Codec
```

Base64 codec; remaining members are attached by Base64.ts at load time.

<!-- source: compression/ZipUtils.ts -->

## Codec

```ts
const Codec: CodecNamespace
```

Codec namespace instance.

<!-- source: compression/ZipUtils.ts -->

## CodecNamespace

```ts
interface CodecNamespace
```

Codec namespace; each sub-codec is attached by its own module.

<!-- source: compression/ZipUtils.ts -->

## GZipCodec

```ts
interface GZipCodec
```

GZip codec; remaining members are attached by Gzip.ts at load time.

<!-- source: compression/ZipUtils.ts -->

## inflateZlib

```ts
function inflateZlib(input: Uint8Array | number[]): Uint8Array
```

Decompresses zlib or gzip data with pako for internal PNG and TMX use.

| Parameter | Description |
| --- | --- |
| `value` | zlib/gzip byte data |

Returns: decompressed bytes

<!-- source: compression/ZipUtils.ts -->

## StringToArray

```ts
function StringToArray(input: string): number[]
```

Parses a comma-separated string into an integer array.

| Parameter | Description |
| --- | --- |
| `value` | comma-separated string |

Returns: integer array

<!-- source: compression/ZipUtils.ts -->

## uint8ArrayToUint32Array

```ts
let uint8ArrayToUint32Array: (uint8Arr: Uint8Array) => Uint32Array | number[] | null
```

Groups a Uint8Array into a Uint32Array by four bytes; returns null when the length is not a multiple of four.

<!-- source: compression/Base64.ts -->

## unzip

```ts
function unzip(input: string): string
```

Decompresses a gzipped byte string.

| Parameter | Description |
| --- | --- |
| `value` | binary string |

Returns: decompressed string

<!-- source: compression/ZipUtils.ts -->

## unzipAsArray

```ts
function unzipAsArray(input: string, bytes: number): number[]
```

Decompresses a gzipped byte string and groups it by bytes.

| Parameter | Description |
| --- | --- |
| `value` | binary string |
| `value` | bytes per group |

Returns: integer array

<!-- source: compression/ZipUtils.ts -->

## unzipBase64

```ts
function unzipBase64(input: string): string
```

Decompresses a base64-encoded gzip string.

| Parameter | Description |
| --- | --- |
| `value` | base64 string |

Returns: decompressed string

<!-- source: compression/ZipUtils.ts -->

## unzipBase64AsArray

```ts
function unzipBase64AsArray(input: string, bytes: number): number[]
```

Decompresses base64-encoded gzip data and groups it by bytes.

| Parameter | Description |
| --- | --- |
| `value` | base64 string |
| `value` | bytes per group |

Returns: integer array

<!-- source: compression/ZipUtils.ts -->
