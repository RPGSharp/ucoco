import { defineConfig } from 'tsdown'

// Paired entries: each source entry emits its own .js + .d.ts into dist/.
// Third-party dependencies are intentionally inlined into both bundles.
const esmEntry = { ucoco: 'src/ucoco.ts' }
const globalEntry = { ucoco: 'src/ucoco.global.ts' }

export default defineConfig([
  {
    // 第一遍：浏览器 ESM 单文件产物，内联全部依赖。
    // 唯一 clean: true —— tsdown 在单次调用内共享 memoized clean barrier，
    // 所有 pass 都会等待它完成后才写产物，故此处清理不会删掉其他 pass 的输出。
    entry: esmEntry,
    outDir: 'dist',
    clean: true,
    platform: 'browser',
    target: 'es2015',
    dts: false,
    exports: false,
    minify: false,
    deps: { onlyBundle: false },
    format: {
      esm: {
        sourcemap: true,
        outputOptions: { entryFileNames: '[name].js' },
      },
    },
  },
  {
    // 第二遍：全量 IIFE 单脚本产物（Vue 风格 <script src="ucoco.global.js">）。
    // 单入口 + IIFE 自动内联，所有具名导出挂到 window.u。
    entry: globalEntry,
    outDir: 'dist',
    clean: false,
    platform: 'browser',
    target: 'es2015',
    dts: false,
    exports: false,
    minify: false,
    globalName: 'u',
    deps: { onlyBundle: false },
    format: {
      iife: {
        sourcemap: true,
        outputOptions: { entryFileNames: 'ucoco.global.js' },
      },
    },
  },
  {
    // 第三遍：声明与 JS 同目录。两份 d.ts 都从按需入口 src/ucoco.ts 生成，
    // 内容一致（示例集）；ucoco.global.js 是全量 997 符号，导出面差异是有意
    // 取舍，见两个入口文件的注释。
    // 必须拆成两个独立 pass：同一 pass 内两个 entry 指向同一源文件会被
    // rolldown 拆出 hash chunk（ucoco-<hash>.d.ts），破坏单文件自包含声明。
    entry: esmEntry,
    outDir: 'dist',
    clean: false,
    platform: 'browser',
    target: 'es2015',
    dts: { dtsOnly: true },
    exports: false,
    deps: { onlyBundle: false },
  },
  {
    // 第四遍：ucoco.global.d.ts —— 与 ucoco.d.ts 同源同内容，独立 pass 保证自包含。
    entry: { 'ucoco.global': 'src/ucoco.ts' },
    outDir: 'dist',
    clean: false,
    platform: 'browser',
    target: 'es2015',
    dts: { dtsOnly: true },
    exports: false,
    deps: { onlyBundle: false },
  },
])
