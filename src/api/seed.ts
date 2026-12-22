import { addDays, todayISO } from '../lib/date'
import type { Counter, Item, Order, OrderLine, OrderStatus, Temple } from './types'

export const temples: Temple[] = [
  { id: 'sabarimala', name: 'Sabarimala Sree Dharma Sastha Temple', location: 'Pathanamthitta' },
  { id: 'ettumanoor', name: 'Ettumanoor Mahadeva Temple', location: 'Kottayam' },
]

const item = (templeId: string, n: number, name: string, price: number, active = true): Item => ({
  id: `${templeId}-item-${n}`,
  templeId,
  name,
  price,
  active,
})

export const items: Item[] = [
  item('sabarimala', 1, 'Aravana', 100),
  item('sabarimala', 2, 'Appam', 50),
  item('sabarimala', 3, 'Unniyappam', 40),
  item('sabarimala', 4, 'Adirasam', 30),
  item('sabarimala', 5, 'Pal Payasam', 120),
  item('sabarimala', 6, 'Ney Payasam', 150),
  item('sabarimala', 7, 'Vella Nivedyam', 60),
  item('sabarimala', 8, 'Vadamala', 80),
  item('sabarimala', 9, 'Ela Ada', 45, false),

  item('ettumanoor', 1, 'Aravana', 90),
  item('ettumanoor', 2, 'Appam', 50),
  item('ettumanoor', 3, 'Unniyappam', 40),
  item('ettumanoor', 4, 'Pal Payasam', 110),
  item('ettumanoor', 5, 'Ada Pradhaman', 130),
  item('ettumanoor', 6, 'Pazhapanchamritham', 70),
  item('ettumanoor', 7, 'Vella Nivedyam', 60),
  item('ettumanoor', 8, 'Modakam', 35, false),
  item('ettumanoor', 9, 'Ela Ada', 45, false),
]

export const counters: Counter[] = [
  { id: 'sabarimala-main', templeId: 'sabarimala', name: 'Main Counter' },
  { id: 'sabarimala-sannidhanam', templeId: 'sabarimala', name: 'Sannidhanam Counter' },
  { id: 'sabarimala-pampa', templeId: 'sabarimala', name: 'Pampa Counter' },
  { id: 'ettumanoor-office', templeId: 'ettumanoor', name: 'Temple Office Counter' },
  { id: 'ettumanoor-east', templeId: 'ettumanoor', name: 'East Nada Counter' },
]

/** Small deterministic PRNG so the seeded orders are the same on every load. */
function mulberry32(seed: number) {
  let a = seed
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const NAMES = [
  'Anil Kumar', 'Sreelekha Nair', 'Vishnu Prasad', 'Lakshmi Devi', 'Rajeev Menon',
  'Divya S', 'Harikrishnan', 'Meera Pillai', 'Suresh Babu', 'Anjana R',
  'Gopakumar', 'Revathi K', 'Arun Raj', 'Sandhya Mohan', 'Jayakrishnan',
]

export function buildSeedOrders(count = 50, today = todayISO()): Order[] {
  const rand = mulberry32(2026)
  const pick = <T>(list: T[]): T => list[Math.floor(rand() * list.length)]
  const orders: Order[] = []

  for (let i = 0; i < count; i++) {
    const temple = pick(temples)
    const templeItems = items.filter((it) => it.templeId === temple.id && it.active)
    const counter = pick(counters.filter((c) => c.templeId === temple.id))

    const lineCount = 1 + Math.floor(rand() * 3)
    const chosen = new Set<(typeof templeItems)[number]>()
    while (chosen.size < lineCount) chosen.add(pick(templeItems))
    const lines: OrderLine[] = [...chosen].map((it) => ({
      itemId: it.id,
      name: it.name,
      unitPrice: it.price,
      quantity: 1 + Math.floor(rand() * 4),
    }))

    // Collection dates span from 6 days ago to 8 days ahead.
    const offset = Math.floor(rand() * 15) - 6
    const collectionDate = addDays(today, offset)

    let status: OrderStatus = 'PLACED'
    if (offset < 0) status = rand() < 0.8 ? 'COLLECTED' : 'CANCELLED'
    else if (rand() < 0.12) status = 'CANCELLED'

    const phone = `${6 + Math.floor(rand() * 4)}${String(Math.floor(rand() * 1e9)).padStart(9, '0')}`

    orders.push({
      id: `order-${1000 + i}`,
      orderNumber: `TDB-${1000 + i}`,
      templeId: temple.id,
      counterId: counter.id,
      counterName: counter.name,
      devoteeName: pick(NAMES),
      phone,
      collectionDate,
      lines,
      total: lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0),
      status,
      createdAt: new Date(Date.now() - (offset + 10) * 86_400_000).toISOString(),
    })
  }

  return orders
}
