/// <reference types="node" />
import { readFileSync } from 'node:fs'

// WCAG 2 contrast ratio between two colours written as #rrggbb
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

// the brand palette is read from the stylesheet, so a new theme is checked as well
const css = readFileSync('src/index.css', 'utf8') // tests run from the project folder
const brand = (shade: number): string => {
  const match = new RegExp(`--color-brand-${shade}:\\s*(#[0-9a-fA-F]{6})`).exec(css)
  if (!match) throw new Error(`--color-brand-${shade} is missing in index.css`)
  return match[1]
}

// Tailwind's own colours that the components use
const WHITE = '#ffffff'
const STONE_500 = '#78716c' // placeholders, borders of fields and buttons
const STONE_700 = '#44403c'
const RED_700 = '#b91c1c' // border of a field with a problem
const RED_800 = '#991b1b' // messages

describe('Colour contrast (WCAG AA)', () => {
  // [text colour, background, where it is used]
  const text: [string, string, string][] = [
    [WHITE, brand(700), 'primary button, cart link bar'],
    [WHITE, brand(800), 'primary button when hovered'],
    [brand(100), brand(700), 'header text, on the lightest part of the header'],
    [WHITE, brand(900), 'header title'],
    [brand(800), brand(100), 'badge: "2 in cart"'],
    [brand(900), brand(100), 'table header, order total'],
    [brand(800), WHITE, 'links'],
    [brand(900), WHITE, 'cart count in the header'],
    [STONE_500, WHITE, 'placeholder text'],
    [STONE_700, WHITE, 'small grey text'],
    [RED_800, WHITE, 'error messages'],
  ]

  it.each(text)('text %s on %s (%s) is at least 4.5 : 1', (foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5)
  })

  // [colour, background, where it is used]
  const parts: [string, string, string][] = [
    [STONE_500, WHITE, 'border of fields, selects and secondary buttons'],
    [RED_700, WHITE, 'border of a field with a problem'],
    [brand(700), WHITE, 'keyboard focus outline and border of a field'],
    [brand(700), brand(100), 'keyboard focus outline on a coloured background'],
  ]

  it.each(parts)('%s on %s (%s) is at least 3 : 1', (foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(3)
  })

  it('measures the contrast the way the standard does', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 0)
    expect(contrast('#777777', '#ffffff')).toBeCloseTo(4.48, 1)
  })
})
