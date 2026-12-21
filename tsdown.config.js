import { defineConfig } from 'tsdown'

// 单入口：所有能力都从 src/main.ts 聚合到 ucoco.js；第三方库统一内联。
const entry = { ucoco: 'src/main.ts' }

export default defineConfig([
  {
    // 第一遍：浏览器 ESM 单文件产物，内联全部依赖。
    entry,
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
    entry: { ucoco: 'src/u.ts' },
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
    // 第三遍：由 TS 源码生成声明到 dist/types/，与 JS 产物分离。
    entry,
    outDir: 'dist/types',
    clean: false,
    platform: 'browser',
    target: 'es2015',
    dts: { dtsOnly: true },
    exports: false,
    deps: { onlyBundle: false },
  },
])
