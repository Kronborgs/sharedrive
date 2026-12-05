// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { activeThemeEffect, currentThemeSeason, getTheme, getThemeCatalogue, readTheme, refreshThemeCatalogue, saveTheme, updateSeason } from './theme-palettes'

afterEach(() => { vi.useRealTimers(); localStorage.clear(); updateSeason() })

describe('seasonal themes', () => {
  it.each([
    [new Date(2026, 10, 30), 'spring-forest'],
    [new Date(2026, 11, 1), 'christmas-night'],
    [new Date(2026, 11, 31), 'christmas-night'],
    [new Date(2027, 0, 1), 'winter-night'],
    [new Date(2027, 2, 31), 'winter-night'],
    [new Date(2027, 3, 1), 'spring-forest'],
  ])('selects the correct default on %s', (date, theme) => {
    expect(currentThemeSeason(date).theme).toBe(theme)
  })

  it('keeps a manual choice until the next seasonal boundary', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 1, 12))
    expect(updateSeason().id).toBe('christmas-night')
    saveTheme('nordic-forest')
    vi.setSystemTime(new Date(2026, 11, 31, 23, 59))
    expect(readTheme().id).toBe('nordic-forest')
    vi.setSystemTime(new Date(2027, 0, 1))
    expect(updateSeason().id).toBe('winter-night')
    expect(getThemeCatalogue().available.some(theme => theme.id === 'christmas-night')).toBe(false)
    saveTheme('winter-forest')
    vi.setSystemTime(new Date(2027, 3, 1))
    expect(updateSeason().id).toBe('spring-forest')
    expect(getThemeCatalogue().available.some(theme => theme.id === 'winter-forest')).toBe(false)
  })

  it('applies the administrator animation setting per theme', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: { hidden: [], uploaded: [], colors: {}, disabledAnimations: ['winter-night'] } }),
    }))
    try {
      await refreshThemeCatalogue()
      const themes = getThemeCatalogue().all
      expect(themes.find(theme => theme.id === 'winter-night')?.animationEnabled).toBe(false)
      expect(themes.find(theme => theme.id === 'summer-evening')?.animationEnabled).toBe(true)
      expect(themes.find(theme => theme.id === 'spring-forest')?.animationEnabled).toBe(true)
    } finally {
      vi.unstubAllGlobals()
    }
  })


  it('uses the saved effect for uploaded and built-in themes', async () => {
    const customId = 'custom-12345678-1234-1234-1234-123456789abc'
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: {
        hidden: [], uploaded: [{ id: customId, name: 'My theme', accent: '#112233' }], colors: {},
        disabledAnimations: ['winter-night'],
        animationEffects: { [customId]: 'leaves', 'winter-night': 'sun', 'spring-forest': 'none' },
      } }),
    }))
    try {
      await refreshThemeCatalogue()
      const themes = getThemeCatalogue().all
      expect(themes.find(theme => theme.id === customId)?.effect).toBe('leaves')
      expect(themes.find(theme => theme.id === 'winter-night')?.effect).toBe('sun')
      expect(themes.find(theme => theme.id === 'spring-forest')?.effect).toBe('none')
      expect(themes.find(theme => theme.id === 'summer-evening')?.effect).toBe('sun')
    } finally {
      vi.unstubAllGlobals()
    }
  })


  it('uses inclusive annual dates, including across New Year', () => {
    const theme = { ...getThemeCatalogue().all[0], effect: 'snow' as const, effectStart: '12-01', effectEnd: '02-28' }
    expect(activeThemeEffect(theme, new Date(2026, 10, 30))).toBe('none')
    expect(activeThemeEffect(theme, new Date(2026, 11, 1))).toBe('snow')
    expect(activeThemeEffect(theme, new Date(2027, 1, 28))).toBe('snow')
    expect(activeThemeEffect(theme, new Date(2027, 2, 1))).toBe('none')
    expect(activeThemeEffect({ ...theme, effectStart: '', effectEnd: '' }, new Date(2027, 5, 1))).toBe('snow')
  })

  it('maps legacy duplicate selections to the remaining theme', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 11, 15))
    updateSeason()
    expect(getTheme('christmas-forest')?.id).toBe('christmas-night')
    expect(getThemeCatalogue().all.filter(theme => theme.wallpaper === '/themes/christmas-cozy.jpg')).toHaveLength(1)
    vi.setSystemTime(new Date(2027, 0, 15))
    updateSeason()
    expect(getTheme('winter-forest')?.id).toBe('winter-night')
    expect(getThemeCatalogue().all.filter(theme => theme.wallpaper === '/themes/winter-snowfall.jpg')).toHaveLength(1)
  })

})
