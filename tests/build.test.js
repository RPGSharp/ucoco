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
