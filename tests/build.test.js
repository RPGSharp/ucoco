import { describe, expect, test } from 'bun:test'
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dir, '..')

describe('ESM-only build', () => {
    test('emits a single ESM artifact', () => {
        const esm = path.join(root, 'dist', 'ucoco.js')
        const iife = path.join(root, 'dist', 'ucoco.iife.js')
        expect(fs.existsSync(esm)).toBe(true)
        expect(fs.existsSync(iife)).toBe(false)

        const content = fs.readFileSync(esm, 'utf8')
        expect(content).toContain('globalThis.cc = cc')
        expect(content).toContain('as default')
        expect(content).not.toContain('BuilderReader')
        expect(content).not.toContain('CCGAFLoader')
        expect(content).not.toContain('window.cp')
        expect(content).not.toContain('Class = eval(')

        const classSource = fs.readFileSync(path.join(root, 'cocos2d', 'core', 'platform', 'CCClass.js'), 'utf8')
        // Negative assertion: the removed dynamic constructor string must not come back.
        expect(classSource).not.toContain('eval(constructor)')
        expect(classSource).toContain('createClassConstructor')
    })

    test('uses npm dependencies and keeps license texts', () => {
        const ccEntry = path.join(root, 'src', 'cc.js')
        const content = fs.readFileSync(ccEntry, 'utf8')
        expect(content).toContain("from 'socket.io-client'")
        expect(content).toContain("from 'planck'")
        expect(fs.existsSync(path.join(root, 'licenses', 'LICENSE_socket.io-client.txt'))).toBe(true)
        expect(fs.existsSync(path.join(root, 'licenses', 'LICENSE_planck.txt'))).toBe(true)
    })

    test('ships local type declarations', () => {
        const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'))
        expect(pkg.types).toBe('./@types/index.d.ts')

        const entry = path.join(root, '@types', 'index.d.ts')
        expect(fs.existsSync(entry)).toBe(true)
        const content = fs.readFileSync(entry, 'utf8')
        for (const name of ['Class', 'director', 'game', 'loader', 'planck', 'sys', 'view']) {
            expect(content).toContain(name)
        }
        expect(content).toContain('export default cc')
        expect(fs.existsSync(path.join(root, 'LICENSE'))).toBe(true)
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
        expect(fs.existsSync(path.join(root, 'extensions', 'ccb-reader'))).toBe(false)
        expect(fs.existsSync(path.join(root, 'extensions', 'cocostudio', 'loader'))).toBe(false)
        expect(fs.existsSync(path.join(root, 'external'))).toBe(false)

        const content = fs.readFileSync(path.join(root, 'src', 'cc.js'), 'utf8')
        expect(content).not.toContain('ccb-reader')
        expect(content).not.toContain('cocostudio/loader')
        expect(content).not.toContain('external/gaf')
        expect(content).not.toContain('external/box2d')
        expect(content).not.toContain('external/chipmunk')
        expect(content).not.toContain('external/socketio')
    })

    test('keeps cc.js as the single compatibility barrel', () => {
        const ccEntry = path.join(root, 'src', 'cc.js')
        expect(fs.existsSync(ccEntry)).toBe(true)
        const content = fs.readFileSync(ccEntry, 'utf8')
        expect(content).toContain('globalThis.cc = cc')
        expect(content).toContain("from '../CCBoot.js'")
        expect(content).toContain("from '../cocos2d/core/platform/CCClass.js'")
    })

    test('removes legacy entry generation and support modules', () => {
        expect(fs.existsSync(path.join(root, 'moduleConfig.json'))).toBe(false)
        expect(fs.existsSync(path.join(root, 'src', '.generated'))).toBe(false)
        expect(fs.existsSync(path.join(root, 'src', 'globalcc.js'))).toBe(false)
        expect(fs.existsSync(path.join(root, 'src', 'legacy-init.js'))).toBe(false)
        expect(fs.existsSync(path.join(root, 'tools', 'generate-tsdown-entry.js'))).toBe(false)
    })

    test('legacy sources no longer declare a global cc root', () => {
        for (const dir of ['cocos2d', 'extensions', 'external']) {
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

function walkJs(dir) {
    if (!fs.existsSync(dir)) return []
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name)
        if (entry.isDirectory()) return walkJs(full)
        return entry.name.endsWith('.js') ? [full] : []
    })
}
