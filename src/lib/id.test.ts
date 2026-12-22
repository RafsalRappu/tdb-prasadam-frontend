import { newId } from './id'

describe('newId', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('gives a different id every time', () => {
    expect(newId()).not.toBe(newId())
  })

  it('still works on a page where crypto.randomUUID is missing', () => {
    vi.stubGlobal('crypto', {})

    const first = newId()
    expect(first).toMatch(/^[a-z0-9]+-[a-z0-9]+$/)
    expect(newId()).not.toBe(first)
  })
})
