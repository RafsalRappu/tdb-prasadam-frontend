import { formatINR } from './money'

describe('formatINR', () => {
  it('formats whole rupees with the rupee sign', () => {
    expect(formatINR(250)).toBe('₹250')
  })

  it('uses Indian digit grouping', () => {
    expect(formatINR(125000)).toBe('₹1,25,000')
  })
})
