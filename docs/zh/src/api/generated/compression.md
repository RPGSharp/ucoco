# 压缩 API

> 本页由源码 TSDoc 注释自动生成，请勿手工编辑。

## 符号

## Base64Codec

```ts
interface Base64Codec
```

Base64 编解码器；其余成员由 Base64.ts 在加载时补全。

<!-- source: compression/ZipUtils.ts -->

## Codec

```ts
const Codec: CodecNamespace
```

编解码器命名空间实例。

<!-- source: compression/ZipUtils.ts -->

## CodecNamespace

```ts
interface CodecNamespace
```

编解码器命名空间；两个子编解码器由各自模块挂载。

<!-- source: compression/ZipUtils.ts -->

## GZipCodec

```ts
interface GZipCodec
```

GZip 编解码器；其余成员由 Gzip.ts 在加载时补全。

<!-- source: compression/ZipUtils.ts -->

## inflateZlib

```ts
function inflateZlib(input: Uint8Array | number[]): Uint8Array
```

用 pako 解压 zlib 或 gzip 数据；供 PNG 与 TMX 内部使用。

| 参数 | 说明 |
| --- | --- |
| `value` | input - zlib/gzip 字节数据 |

返回：解压后的字节数组

<!-- source: compression/ZipUtils.ts -->

## StringToArray

```ts
function StringToArray(input: string): number[]
```

把逗号分隔的字符串解析为整数数组。

| 参数 | 说明 |
| --- | --- |
| `value` | input - 逗号分隔字符串 |

返回：整数数组

<!-- source: compression/ZipUtils.ts -->

## uint8ArrayToUint32Array

```ts
let uint8ArrayToUint32Array: (uint8Arr: Uint8Array) => Uint32Array | number[] | null
```

把 Uint8Array 按 4 字节一组转换为 Uint32Array；长度非 4 的倍数时返回 null。

<!-- source: compression/Base64.ts -->

## unzip

```ts
function unzip(input: string): string
```

解压 gzipped 字节串。

| 参数 | 说明 |
| --- | --- |
| `value` | input - 二进制字符串 |

返回：解压后的字符串

<!-- source: compression/ZipUtils.ts -->

## unzipAsArray

```ts
function unzipAsArray(input: string, bytes: number): number[]
```

解压 gzipped 字节串并按 bytes 分组。

| 参数 | 说明 |
| --- | --- |
| `value` | input - 二进制字符串 |
| `value` | bytes - 每组字节数 |

返回：整数数组

<!-- source: compression/ZipUtils.ts -->

## unzipBase64

```ts
function unzipBase64(input: string): string
```

解压 base64 编码的 gzip 字符串。

| 参数 | 说明 |
| --- | --- |
| `value` | input - base64 字符串 |

返回：解压后的字符串

<!-- source: compression/ZipUtils.ts -->

## unzipBase64AsArray

```ts
function unzipBase64AsArray(input: string, bytes: number): number[]
```

解压 base64 编码的 gzip 数据并按 bytes 分组。

| 参数 | 说明 |
| --- | --- |
| `value` | input - base64 字符串 |
| `value` | bytes - 每组字节数 |

返回：整数数组

<!-- source: compression/ZipUtils.ts -->
