// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { currentThemeSeason, getThemeCatalogue, readTheme, saveTheme, updateSeason } from './theme-palettes'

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
})
