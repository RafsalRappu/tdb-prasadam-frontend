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

// the green and the gold are read from the stylesheet, so a new theme is checked as well
const css = readFileSync('src/index.css', 'utf8') // tests run from the project folder
const colour = (name: 'brand' | 'gold', shade: number): string => {
  const match = new RegExp(`--color-${name}-${shade}:\\s*(#[0-9a-fA-F]{6})`).exec(css)
  if (!match) throw new Error(`--color-${name}-${shade} is missing in index.css`)
  return match[1]
}
const brand = (shade: number) => colour('brand', shade)
const gold = (shade: number) => colour('gold', shade)

// Tailwind's own colours that the components use
const WHITE = '#ffffff'
const STONE_500 = '#78716c' // placeholders, borders of fields and buttons
const STONE_700 = '#44403c'
const RED_700 = '#b91c1c' // border of a field with a problem
const RED_800 = '#991b1b' // messages

describe('Colour contrast (WCAG AA)', () => {
  // [text colour, background, where it is used]
  const text: [string, string, string][] = [
    [brand(950), gold(500), 'main button (gold) and the cart count in the header'],
    [brand(950), gold(400), 'main button when hovered'],
    [WHITE, brand(800), 'Add button and the pressed status button'],
    [WHITE, brand(900), 'header title, "2 in cart" badge, Add button when hovered'],
    [brand(100), brand(900), 'header links of the other pages'],
    [brand(950), WHITE, 'headings, field labels'],
    [brand(950), brand(100), 'headings and totals on the light green tiles'],
    [brand(800), WHITE, 'links'],
    [brand(800), brand(100), 'the "Change" link on a tile'],
    [STONE_500, WHITE, 'placeholder text'],
    [STONE_700, WHITE, 'small grey text'],
    [STONE_700, brand(100), 'small grey text on the light green tiles'],
    [RED_800, WHITE, 'error messages'],
  ]

  it.each(text)('text %s on %s (%s) is at least 4.5 : 1', (foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5)
  })

  // [colour, background, where it is used]
  const parts: [string, string, string][] = [
    [STONE_500, WHITE, 'border of fields, selects and secondary buttons'],
    [RED_700, WHITE, 'border of a field with a problem'],
    [brand(800), WHITE, 'keyboard focus outline and border of a field'],
    [brand(800), brand(100), 'keyboard focus outline on a light green tile'],
    [brand(900), WHITE, 'the pressed status button and the page number against the page'],
    [gold(500), brand(900), 'the gold line under the header and under the page you are on'],
  ]

  it.each(parts)('%s on %s (%s) is at least 3 : 1', (foreground, background) => {
    expect(contrast(foreground, background)).toBeGreaterThanOrEqual(3)
  })

  it('measures the contrast the way the standard does', () => {
    expect(contrast('#000000', '#ffffff')).toBeCloseTo(21, 0)
    expect(contrast('#777777', '#ffffff')).toBeCloseTo(4.48, 1)
  })
})
