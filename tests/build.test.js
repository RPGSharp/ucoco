import { describe, expect, test } from 'bun:test'
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dir, '..')
const config = JSON.parse(fs.readFileSync(path.join(root, 'moduleConfig.json'), 'utf8'))
const moduleMap = config.module

function expandModules() {
    const cache = new Set()
    const files = []

    function expand(name) {
        if (cache.has(name)) return
        cache.add(name)
        const items = moduleMap[name]
        if (!items) throw new Error('can not find module [' + name + ']')
        for (const item of items) {
            if (cache.has(item)) continue
            const extname = path.extname(item)
            if (!extname) expand(item)
            else if (extname.toLowerCase() === '.js') {
                files.push(item)
                cache.add(item)
            }
        }
    }

    for (const name of Object.keys(moduleMap)) expand(name)
    return files
}

describe('tsdown migration scaffold', () => {
    test('moduleConfig references existing files', () => {
        for (const file of expandModules()) {
            expect(fs.existsSync(path.join(root, file))).toBe(true)
        }
    })

    test('generated legacy entry contains all modules and global bridge', () => {
        const entry = path.join(root, 'src', '.generated', 'legacy-all.js')
        expect(fs.existsSync(entry)).toBe(true)
        const content = fs.readFileSync(entry, 'utf8')
        expect(content).toContain('globalThis.cc = cc;')
        expect(content).toContain('/* ==== cocos2d/core/platform/CCClass.js ==== */')
    })

    test('tsdown emits ESM and IIFE artifacts', () => {
        const esm = path.join(root, 'dist', 'index.js')
        const iife = path.join(root, 'dist', 'ucoco.global.js')
        expect(fs.existsSync(esm)).toBe(true)
        expect(fs.existsSync(iife)).toBe(true)
        expect(fs.readFileSync(esm, 'utf8')).toContain('cc as default')
        expect(fs.readFileSync(iife, 'utf8')).toContain('globalThis.cc')
    })

    test('template example project is removed', () => {
        expect(fs.existsSync(path.join(root, 'template'))).toBe(false)
    })
})
