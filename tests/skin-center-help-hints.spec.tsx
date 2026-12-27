// @vitest-environment jsdom

import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { ConfigForm, ConfigFormSnapshot } from '@deepseek-ai/dsh-client-ui-settings/client'

import { SkinCenter } from '../src/client/SkinCenter.tsx'
import { CustomThemeController } from '../src/client/custom-theme-controller.ts'
import { zh, type SkinCenterKey } from '../src/client/locales.ts'
import { CUSTOM_THEME_DEFAULTS, type CustomThemeConfig } from '../src/core/custom-theme.ts'

;((globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT) = true

const t = (key: SkinCenterKey): string => zh[key] ?? key

function customScope(): ConfigForm<CustomThemeConfig> {
  let value = { ...CUSTOM_THEME_DEFAULTS } as CustomThemeConfig
  const snapshot: ConfigFormSnapshot<CustomThemeConfig> = {
    status: 'ready', value, base: undefined, user: undefined, revision: 1, writable: true,
  }
  return {
    getSnapshot: () => ({ ...snapshot, value }),
    subscribe: () => () => {},
    set: async (field, next) => { value = { ...value, [field]: next }; return true },
    unset: async () => true,
    mutate: async () => true,
  }
}

let root: Root
let host: HTMLDivElement
let customTheme: CustomThemeController

const mintBackdrop = {
  origin: 'builtin',
  warnings: [],
  manifest: {
    id: 'mint', name: 'Mint', nameEn: 'Mint', tagline: 'Mint skin tagline',
    contributes: {
      stylesheet: 'skin.css',
      backgroundMedia: [{ src: 'wallpaper.jpg', type: 'image' as const }],
    },
  },
}

async function renderSkinCenter(options: { active?: string | null; enabled?: boolean } = {}): Promise<void> {
  const active = options.active ?? null
  const enabled = options.enabled ?? true
  const controllerState = { active, trying: null, previewing: false, stoodDown: false }
  const catalog = [mintBackdrop]
  const themeSnapshot = { active: { colorScheme: 'light' } }
  const noop = () => {}
  await act(async () => {
    root.render(<SkinCenter
      t={t as never}
      runtime={{
        controller: {
          active,
          layers: {},
          getState: () => controllerState,
          subscribe: () => () => {},
          tryOn: async (id: string | null) => id,
          exitTryOn: async () => null,
          switchTo: async (id: string | null) => id,
          refresh: async () => null,
          shutdown: noop,
        },
        catalog: () => catalog,
        diagnostics: () => [],
        refreshCatalog: async () => {},
        find: (id: string) => catalog.find(entry => entry.manifest.id === id) ?? null,
        subscribe: () => () => {},
        shutdown: noop,
      } as never}
      preview={{
        runSkin: async (action: () => Promise<string | null>) => await action(),
        runCustomTheme: async (action: () => Promise<string | null>) => await action(),
      } as never}
      customTheme={customTheme}
      theme={{
        getTheme: () => themeSnapshot as never,
        subscribe: () => () => {},
        setTheme: noop,
      }}
      background={{
        enabled: () => enabled, opacity: () => 0, blurEmpty: () => 0, blurContent: () => 0,
        inputCardBlur: () => 10, bubbleOpacity: () => 50, bubbleBlur: () => 10,
        subscribe: () => () => {}, setEnabled: noop, set: noop, setBlurEmpty: noop,
        setBlurContent: noop, setInputCardBlur: noop, setBubbleOpacity: noop,
        setBubbleBlur: noop, dispose: noop,
      }}
      externalWallpaper={{
        active: () => false,
        subscribe: () => () => {},
        repository: 'https://example.invalid/dsh-plugin-wallpaper-engine',
        packageName: 'dsh-plugin-wallpaper-engine',
      }}
    />)
  })
}

function helpButton(label: string): HTMLButtonElement {
  const found = host.querySelector<HTMLButtonElement>(`button[data-help-hint][aria-label="${label}"]`)
  if (found === null) throw new Error('missing help trigger: ' + label)
  expect(found.parentElement?.closest('button')).toBeNull()
  expect(found.closest('label')).toBeNull()
  expect(found.parentElement?.closest('label')).toBeNull()
  return found
}

async function expectBubble(label: string, expected: string): Promise<void> {
  expect(host.textContent).not.toContain(expected)
  const trigger = helpButton(label)
  await act(async () => { trigger.click() })
  const tip = document.body.querySelector('[role="tooltip"]')
  expect(tip?.textContent).toBe(expected)
  await act(async () => { trigger.click() })
  expect(document.body.querySelector('[role="tooltip"]')).toBeNull()
}

beforeEach(() => {
  document.head.innerHTML = ''
  document.body.innerHTML = '<div id="root"></div>'
  host = document.getElementById('root') as HTMLDivElement
  root = createRoot(host)
  customTheme = new CustomThemeController(customScope(), { doc: document })
  vi.stubGlobal('fetch', vi.fn(async () => ({
    ok: true,
    status: 200,
    json: async () => ({ ok: true, installed: false, repository: '', packageName: '' }),
  })))
})

afterEach(() => {
  act(() => { root.unmount() })
  customTheme.dispose()
  vi.unstubAllGlobals()
})

describe('SkinCenter static copy in HelpHint bubbles', () => {
  it('keeps the card subtitle inline and moves the master switch hint into a bubble', async () => {
    await renderSkinCenter()

    expect(host.textContent).toContain(zh.cardDescription)
    expect(host.querySelector('button[aria-label="? ' + zh.title + '"]')).toBeNull()
    await expectBubble('? ' + zh.enabled, zh.enabledHint)
    expect(host.querySelector('[role="switch"][aria-label="' + zh.enabled + '"]')).not.toBeNull()
  })

  it('moves every background slider hint out of body paragraphs when backdrop is active', async () => {
    await renderSkinCenter({ active: 'mint' })

    await expectBubble('? ' + zh.backgroundOpacity, zh.backgroundHint)
    await expectBubble('? ' + zh.backgroundBlurEmpty, zh.backgroundBlurHint)
    await expectBubble('? ' + zh.inputCardBlur, zh.inputCardBlurHint)
    await expectBubble('? ' + zh.bubbleOpacity, zh.bubbleOpacityHint)
    await expectBubble('? ' + zh.bubbleBlur, zh.bubbleBlurHint)

    const backgroundLabels = [zh.backgroundOpacity, zh.backgroundBlurEmpty, zh.backgroundBlurContent, zh.inputCardBlur, zh.bubbleOpacity, zh.bubbleBlur]
    for (const label of backgroundLabels) {
      const labelNode = Array.from(host.querySelectorAll('span')).find(node => node.textContent === label)
      expect(labelNode?.closest('p')).toBeNull()
    }
    expect(host.textContent).toContain('Mint skin tagline')
    expect(host.textContent).toContain(zh.officialTagline)
  })

  it('shows the inert scope hint from the same label bubble when backdrop is inactive', async () => {
    await renderSkinCenter({ active: null })

    await expectBubble('? ' + zh.backgroundOpacity, zh.backgroundHintInert)
    await expectBubble('? ' + zh.backgroundBlurEmpty, zh.backgroundBlurInert)
  })

  it('keeps the dynamic off status in the body with role=status', async () => {
    await renderSkinCenter({ enabled: false })

    const note = Array.from(host.querySelectorAll('p[role="status"]')).find(node => node.textContent === zh.offNote)
    expect(note).toBeTruthy()
    expect(host.querySelector('button[aria-label="? ' + zh.backgroundOpacity + '"]')).toBeNull()
  })
})
