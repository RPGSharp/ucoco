import { describe, expect, test } from 'bun:test'
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dir, '..')

describe('ESM + global build', () => {
    test('emits a single ESM entry with inlined dependencies', () => {
        const dist = path.join(root, 'dist')
        const esm = path.join(dist, 'ucoco.js')
        expect(fs.existsSync(esm)).toBe(true)
        expect(fs.existsSync(path.join(dist, 'ucoco.global.js'))).toBe(true)

        // Paired entries: dist root holds exactly two JS + two self-contained d.ts.
        const jsFiles = fs.readdirSync(dist).filter((name) => name.endsWith('.js')).sort()
        expect(jsFiles).toEqual(['ucoco.global.js', 'ucoco.js'])
        const dtsFiles = fs.readdirSync(dist).filter((name) => name.endsWith('.d.ts')).sort()
        expect(dtsFiles).toEqual(['ucoco.d.ts', 'ucoco.global.d.ts'])
        expect(fs.existsSync(path.join(dist, 'types'))).toBe(false)

        const content = readDistBundle(dist)
        // 阶段 2 起不再写入全局 cc，也不提供默认导出；全部通过 ESM 具名导入。
        expect(content).not.toContain('globalThis.cc = cc')
        expect(content).not.toContain('window.cc = cc')
        expect(content).not.toContain('export default')
        expect(content).not.toContain('sp.Skeleton')
        expect(content).not.toContain('BuilderReader')
        expect(content).not.toContain('CCGAFLoader')
        expect(content).not.toContain('window.cp')
        expect(content).not.toContain('Class = eval(')

        // 阶段 5 起 uClass 已 TS 化；测试同时兼容 .ts 与 .js 路径。
        const classSource = fs.readFileSync(readSource('src/core/platform/uClass'), 'utf8')
        // Negative assertion: the removed dynamic constructor string must not come back.
        expect(classSource).not.toContain('eval(constructor)')
        expect(classSource).toContain('createClassConstructor')
    })

    test('emits a full IIFE global script bound to window.u', () => {
        const dist = path.join(root, 'dist')
        const globalFile = path.join(dist, 'ucoco.global.js')
        expect(fs.existsSync(globalFile)).toBe(true)
        const content = fs.readFileSync(globalFile, 'utf8')
        // IIFE 单脚本：var u = (function(exports){...})({})，具名导出挂到 window.u。
        expect(content).toMatch(/^var u = \(function\(exports\)/)
        for (const sym of ['u', 'use', 'game', 'Scene', 'uUI', 'uStudio', 'planck']) {
            const direct = content.includes(`exports.${sym} =`)
            const defined = content.includes(`Object.defineProperty(exports, "${sym}"`)
            expect(direct || defined).toBe(true)
        }
        // 全局对象名是 u，不是旧的 cc。
        expect(content).not.toContain('window.cc = cc')
        expect(content).not.toContain('globalThis.cc = cc')
    })

    test('uses npm dependencies and keeps license texts', () => {
        const coreExports = fs.readFileSync(readSource('src/core/CoreExports'), 'utf8')
        expect(coreExports).toContain("from 'socket.io-client'")
        const physicsExports = fs.readFileSync(readSource('src/physics/PhysicsExports'), 'utf8')
        expect(physicsExports).toContain("from 'planck'")
        expect(fs.existsSync(path.join(root, 'licenses', 'LICENSE_socket.io-client.txt'))).toBe(true)
        expect(fs.existsSync(path.join(root, 'licenses', 'LICENSE_planck.txt'))).toBe(true)
    })

    test('bundles pako and removes the vendored zlib facade', () => {
        const zipUtils = fs.readFileSync(path.join(root, 'src', 'compression', 'ZipUtils.ts'), 'utf8')
        expect(zipUtils).toContain("from 'pako'")
        expect(fs.existsSync(path.join(root, 'licenses', 'LICENSE_pako.txt'))).toBe(true)
        expect(fs.existsSync(path.join(root, 'licenses', 'LICENSE_zlib.js.txt'))).toBe(false)
        expect(fs.existsSync(path.join(root, 'src', 'compression', 'zlib.min.js'))).toBe(false)

        const ccEntry = fs.readFileSync(readSource('src/ucoco.global'), 'utf8')
        expect(ccEntry).not.toContain('Zlib')
        const bundle = readDistBundle(path.join(root, 'dist'))
        expect(bundle).not.toContain('Zlib.Inflate')
    })

    test('generates bilingual API pages from TSDoc', () => {
        const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
        expect(pkg.scripts['docs:api']).toContain('generate-api-docs.mjs')

        for (const lang of ['en', 'zh']) {
            const dir = path.join(root, 'docs', lang, 'src', 'api', 'generated')
            expect(fs.existsSync(dir)).toBe(true)
            for (const name of ['README.md', 'geometry.md', 'affine-transform.md', 'compression.md', 'math.md', 'types.md', 'macro.md', 'platform.md']) {
                expect(fs.existsSync(path.join(dir, name))).toBe(true)
            }
            const summary = fs.readFileSync(path.join(root, 'docs', lang, 'src', 'SUMMARY.md'), 'utf8')
            expect(summary).toContain('./api/generated/geometry.md')
        }
    })

    test('legacy cc.* references are purged from sources and generated docs', () => {
        // 生成文档由 TSDoc 注释生成，不应残留任何 cc.* 符号引用。
        for (const lang of ['en', 'zh']) {
            const dir = path.join(root, 'docs', lang, 'src', 'api', 'generated')
            for (const file of fs.readdirSync(dir).filter((name) => name.endsWith('.md'))) {
                const content = fs.readFileSync(path.join(dir, file), 'utf8')
                expect(content).not.toMatch(/\bcc\./)
            }
        }

        // 源码不再声明全局 cc 或模块内别名。
        for (const file of walkJs(path.join(root, 'src'))) {
            const content = fs.readFileSync(file, 'utf8')
            expect(content).not.toContain('declare const cc')
            expect(content).not.toContain('var _cc = cc')
        }

        // LoaderScene.preload 使用模块级单例，不依赖已移除的全局 cc。
        // （在浏览器 smoke 中直接调用会改变场景、干扰现有断言，故退化为源码断言。）
        const loaderScene = fs.readFileSync(
            path.join(root, 'src', 'core', 'scenes', 'uLoaderScene.ts'),
            'utf8',
        )
        expect(loaderScene).toContain('sharedLoaderScene')
        expect(loaderScene).not.toContain('_cc')
    })

    test('keeps source comments English-only with a translation cache', () => {
        // 源码注释为英文唯一真源：不得再出现 @zh/@en 双语标签。
        for (const file of walkJs(path.join(root, 'src'))) {
            const content = fs.readFileSync(file, 'utf8')
            expect(content).not.toMatch(/@zh\b/)
            expect(content).not.toMatch(/@en\b/)
        }
        // 翻译缓存存在且非空；中文 generated 页包含真实中文。
        const cache = JSON.parse(fs.readFileSync(path.join(root, 'docs', 'i18n', 'zh-api-cache.json'), 'utf8'))
        expect(Object.keys(cache).length).toBeGreaterThan(0)
        const zhPlatform = fs.readFileSync(
            path.join(root, 'docs', 'zh', 'src', 'api', 'generated', 'platform.md'),
            'utf8',
        )
        expect(zhPlatform).toMatch(/[\u4e00-\u9fff]/)
        // docs:translate 脚本可用。
        const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
        expect(pkg.scripts['docs:translate']).toContain('translate-api-docs.mjs')
    })

    test('ships paired type declarations alongside each JS entry', () => {
        const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
        // Declarations are generated next to their JS entry; @types/ is gone.
        expect(pkg.types).toBe('./dist/ucoco.d.ts')
        expect(fs.existsSync(path.join(root, '@types'))).toBe(false)
        expect(fs.existsSync(path.join(root, 'LICENSE'))).toBe(true)

        expect(Object.keys(pkg.exports)).toEqual(['.'])
        const entry = pkg.exports['.']
        expect(entry.types).toBe('./dist/ucoco.d.ts')
        expect(fs.existsSync(path.join(root, entry.types))).toBe(true)
        expect(entry.import).toBe('./dist/ucoco.js')
        expect(fs.existsSync(path.join(root, entry.import))).toBe(true)

        const declarations = fs.readFileSync(path.join(root, 'dist', 'ucoco.d.ts'), 'utf8')
        // Both d.ts files are self-contained (no re-export of a hash chunk).
        for (const file of ['ucoco.d.ts', 'ucoco.global.d.ts']) {
            const text = fs.readFileSync(path.join(root, 'dist', file), 'utf8')
            expect(text).not.toMatch(/from "\.\/ucoco-[0-9a-f]+\.js"/)
        }
        // The d.ts export surface exactly matches the ESM JS entry (example set).
        const jsExports = readEsmExportNames(fs.readFileSync(path.join(root, 'dist', 'ucoco.js'), 'utf8'))
        const dtsExports = readDtsExportNames(declarations)
        expect([...jsExports].sort()).toEqual([...dtsExports].sort())
        expect(jsExports.has('u')).toBe(true)
        expect(jsExports.has('use')).toBe(true)
        // Optional modules stay on `u`, not as named exports.
        for (const key of ['uUI', 'uStudio', 'planck', 'io']) {
            expect(jsExports.has(key)).toBe(false)
        }
    })

    test('has a bilingual mdBook skeleton', () => {
        for (const lang of ['en', 'zh']) {
            expect(fs.existsSync(path.join(root, 'docs', lang, 'book.toml'))).toBe(true)
            expect(fs.existsSync(path.join(root, 'docs', lang, 'src', 'SUMMARY.md'))).toBe(true)
        }
        expect(fs.existsSync(path.join(root, 'docs', 'theme', 'language-picker.js'))).toBe(true)
        expect(fs.existsSync(path.join(root, 'docs', 'theme', 'language-picker.css'))).toBe(true)
        expect(fs.existsSync(path.join(root, 'docs', 'scripts', 'build-docs.mjs'))).toBe(true)
    })

    test('removes legacy editor asset loaders and vendored externals', () => {
        expect(fs.existsSync(path.join(root, 'src', 'ui', 'ccb-reader'))).toBe(false)
        expect(fs.existsSync(path.join(root, 'src', 'components', 'ustudio', 'loader'))).toBe(false)
        expect(fs.existsSync(path.join(root, 'external'))).toBe(false)

        const content = fs.readFileSync(readSource('src/ucoco.global'), 'utf8')
        expect(content).not.toContain('ccb-reader')
        expect(content).not.toContain('ustudio/loader')
        expect(content).not.toContain('external/gaf')
        expect(content).not.toContain('external/box2d')
        expect(content).not.toContain('external/chipmunk')
        expect(content).not.toContain('external/socketio')
    })

    test('u entry exports named symbols without a global bridge', () => {
        const ccEntry = readSource('src/ucoco.global')
        expect(fs.existsSync(ccEntry)).toBe(true)
        const content = fs.readFileSync(ccEntry, 'utf8')
        expect(content).not.toContain('globalThis.cc = cc')
        expect(content).not.toContain('window.cc = cc')
        expect(content).not.toContain('export default cc')
        expect(content).not.toContain('extensions/spine')
        expect(content).toContain("from './core/CoreExports.js'")
        expect(content).toContain("from './ui/UIExports.js'")
        expect(content).toContain("from './components/ComponentsExports.js'")
        expect(content).toContain("from './physics/PhysicsExports.js'")
        expect(content).toContain("export * from './core/uNamespace.js'")
        const coreExports = fs.readFileSync(readSource('src/core/CoreExports'), 'utf8')
        expect(coreExports).toContain("from './platform/uClass.js'")
        const componentExports = fs.readFileSync(readSource('src/components/ComponentsExports'), 'utf8')
        expect(componentExports).toContain("from './uBoot.js'")
        expect(fs.existsSync(path.join(root, 'src', 'index.js'))).toBe(false)
        expect(fs.existsSync(path.join(root, 'src', 'ui', 'spine'))).toBe(false)
    })

    test('domain barrels preserve the full named export surface', () => {
        const barrels = [
            'src/core/CoreExports',
            'src/ui/UIExports',
            'src/components/ComponentsExports',
            'src/physics/PhysicsExports',
        ]
        const symbols = new Set()
        const duplicates = new Set()
        for (const relative of barrels) {
            const content = fs.readFileSync(readSource(relative), 'utf8')
            for (const match of content.matchAll(/^export \{ ([^}]+) \}$/gm)) {
                for (const name of match[1].split(',')) {
                    const trimmed = name.trim()
                    if (!trimmed) continue
                    if (symbols.has(trimmed)) duplicates.add(trimmed)
                    symbols.add(trimmed)
                }
            }
        }
        // uNamespace merges the four barrels without collision; a duplicate
        // would throw at runtime, so the barrels must stay disjoint.
        expect([...duplicates]).toEqual([])
        symbols.add('u')
        symbols.add('use')
        expect(symbols.size).toBe(997)
        for (const key of ['u', 'use', 'uUI', 'uStudio', 'planck', 'Sprite', 'Scene', 'director']) {
            expect(symbols.has(key)).toBe(true)
        }
        for (const alias of ['UUI', 'UStudio', 'UPlanck', 'UPhysicsSprite', 'UPhysicsDebugNode']) {
            expect(symbols.has(alias)).toBe(false)
        }

        // The ESM entry is a user-editable example; the full API stays on `u`.
        const main = fs.readFileSync(readSource('src/ucoco'), 'utf8')
        expect(main).toContain('TODO')
        expect(main).toContain("export { u, use } from './core/uNamespace.js'")
        const exampleNames = new Set()
        for (const match of main.matchAll(/export \{ ([^}]+) \} from '\.\/ucoco\.global\.js'/g)) {
            for (const name of match[1].split(',')) {
                if (name.trim()) exampleNames.add(name.trim())
            }
        }
        expect(exampleNames.size).toBeGreaterThan(0)
        expect(exampleNames.size).toBeLessThan(40)
        for (const key of ['Class', 'Node', 'Scene', 'Sprite', 'director', 'game']) {
            expect(exampleNames.has(key)).toBe(true)
        }
        for (const key of ['uUI', 'uStudio', 'planck', 'io', 'PhysicsSprite', 'PhysicsDebugNode']) {
            expect(exampleNames.has(key)).toBe(false)
        }
    })

    test('removes legacy entry generation and support modules', () => {
        expect(fs.existsSync(path.join(root, 'moduleConfig.json'))).toBe(false)
        expect(fs.existsSync(path.join(root, 'src', '.generated'))).toBe(false)
        expect(fs.existsSync(path.join(root, 'src', 'globalcc.js'))).toBe(false)
        expect(fs.existsSync(path.join(root, 'src', 'legacy-init.js'))).toBe(false)
        expect(fs.existsSync(path.join(root, 'tools', 'generate-tsdown-entry.js'))).toBe(false)
    })

    test('legacy sources no longer declare a global cc root', () => {
        for (const dir of ['src']) {
            const base = path.join(root, dir)
            for (const file of walkJs(base)) {
                const content = fs.readFileSync(file, 'utf8')
                expect(content).not.toContain('var cc = cc || {};')
            }
        }
    })

    test('template example project is removed', () => {
        expect(fs.existsSync(path.join(root, 'template'))).toBe(false)
    })
})

// 源文件在 TS 化过程中会改扩展名，测试按 .ts 优先解析。
function readSource(relative: string): string {
    for (const ext of ['.ts', '.js']) {
        const file = path.join(root, relative + ext)
        if (fs.existsSync(file)) return file
    }
    throw new Error(`source not found: ${relative}`)
}

// 拼接 dist 下所有产物 JS，供内容断言使用（多入口会拆分共享 chunk）。
function readDistBundle(dist: string): string {
    return fs.readdirSync(dist)
        .filter((name) => name.endsWith('.js'))
        .map((name) => fs.readFileSync(path.join(dist, name), 'utf8'))
        .join('\n')
}

// Extract the named export surface from the bundled ESM JS entry.
// tsdown emits a single `export { ... }` statement at the end of the bundle.
function readEsmExportNames(content: string): Set<string> {
    const names = new Set<string>()
    const pattern = /export\s*\{([^}]*)\}\s*;?/g
    for (const match of content.matchAll(pattern)) {
        for (const part of match[1]!.split(',')) {
            const name = part.trim().split(/\s+as\s+/).pop()!.trim()
            if (name && /^[A-Za-z_$][\w$]*$/.test(name)) names.add(name)
        }
    }
    return names
}

// Extract the named export surface from a self-contained d.ts entry.
// tsdown emits top-level `export declare ...` per symbol plus a final
// top-level `export { ... }`; indented exports live inside `declare namespace`
// blocks and must be ignored.
function readDtsExportNames(content: string): Set<string> {
    const names = new Set<string>()
    const declared = /^export\s+declare\s+(?:const|let|var|function|class|type|interface|enum)\s+([A-Za-z_$][\w$]*)/gm
    for (const match of content.matchAll(declared)) names.add(match[1])
    const exported = /^export\s*\{([^}]*)\}\s*;?/gm
    for (const match of content.matchAll(exported)) {
        for (const part of match[1]!.split(',')) {
            const name = part.trim().split(/\s+as\s+/).pop()!.trim()
            if (name && /^[A-Za-z_$][\w$]*$/.test(name)) names.add(name)
        }
    }
    return names
}

// 源文件在 TS 化过程中会改扩展名，同时覆盖 .ts 与 .js。
function walkJs(dir: string): string[] {
    if (!fs.existsSync(dir)) return []
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) return walkJs(full)
        return /\.(ts|js)$/.test(entry.name) ? [full] : []
    })
}
