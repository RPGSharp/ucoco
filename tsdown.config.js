import { defineConfig } from 'tsdown'

export default defineConfig({
  entry: { index: 'src/index.js' },
  outDir: 'dist',
  clean: true,
  platform: 'browser',
  target: 'es2015',
  dts: false,
  exports: false,
  minify: false,
  format: {
    esm: {
      sourcemap: true,
      outputOptions: { entryFileNames: 'ucoco.js' },
    },
    iife: {
      sourcemap: true,
      outputOptions: { entryFileNames: 'ucoco.iife.js' },
    },
  },
})
