import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { SEMANTIC_RULES_V1 } from '../src/client/runtime/semantic-adapter.ts'
import { shellRenderingCss } from '../src/client/runtime/shell-rendering.ts'

const CLIENT_DIR = fileURLToPath(new URL('../src/client', import.meta.url))
const SKINS_DIR = fileURLToPath(new URL('../skins', import.meta.url))

function clientSources(dir: string): string[] {
  const found: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) found.push(...clientSources(path))
    else if (path.endsWith('.ts') || path.endsWith('.tsx')) found.push(path)
  }
  return found
}

describe('stable host hooks in the skin runtime', () => {
  it('operator keeps runtime host lookups free of CSS-module class fragments', () => {
    // Given the skin-center client runtime sources
    const offenders = clientSources(CLIENT_DIR).filter(file => readFileSync(file, 'utf8').includes('[class*='))
    // When their host selectors are scanned
    // Then no runtime lookup depends on a hashed class-name fragment
    expect(offenders).toEqual([])
    expect(shellRenderingCss()).not.toContain('class*=')
    const hookOffenders = readdirSync(SKINS_DIR, { withFileTypes: true })
      .filter(entry => entry.isDirectory())
      .map(entry => join(SKINS_DIR, entry.name, 'hooks.mjs'))
      .filter(file => { try { return readFileSync(file, 'utf8').includes('[class*=') } catch { return false } })
    expect(hookOffenders).toEqual([])
  })

  it('operator keeps the semantic adapter anchored on stable slot and data hooks', () => {
    // Given the adapter's rule table
    const selectors = SEMANTIC_RULES_V1.map(rule => rule.selector)
    // When the conversation column, new-session button and panel rows are inspected
    // Then each rule reads stable slot, data or plugin glyph attributes
    expect(selectors).toContain('[data-slot-children="sidebar.session.action"] > button, [data-slot="sidebar.session.action"] > button')
    expect(selectors).toContain('button:has([data-dsh-panel-entry])')
    expect(SEMANTIC_RULES_V1.some(rule => rule.selector === '[data-slot="main"]' && rule.climb === 2)).toBe(true)
    expect(selectors.some(selector => selector.includes('class*='))).toBe(false)
  })
})
