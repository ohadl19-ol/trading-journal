import { describe, expect, it } from 'vitest'
import { computeLiveMetrics } from '@/lib/livePrice'
import { isShortPosition, isStopLossBreached } from '@/lib/calculations'
import type { Position } from '@/types'

const base = {
  tradeId: 't', openDate: '2026-12-03T21:00:00Z', symbol: 'IBIT', status: 'פתוחה', pattern: 'Breakdown',
  avgEntryPrice: 28.87, currentShares: 8, originalShares: 8, stopLoss: 32.36, targetPrice: null,
  riskAmount: 27.92, currentPositionSize: 230.96, accountPercentage: null, riskPercentage: null, plannedRR: null,
  target2R: 21.89, target3R: 18.4, target4R: 14.91, accountBalance: null, realizedPnl: 0, realizedR: null,
  outcome: '', winLoss: '', category: '', closeDate: null, setupReason: '', chartUrl: '',
  notes: 'מסלול קריפטו | שורט | רמה 28.88', equity: null, currentPrice: 27.56, accruedCommission: 0,
  isFavorite: false, tags: [], followedPlan: null, tradeReview: '',
} as unknown as Position

describe('שורט', () => {
  it('מזהה שורט', () => expect(isShortPosition(base)).toBe(true))
  it('רווח כשהמחיר יורד', () => {
    const m = computeLiveMetrics(base, null)
    expect(m.unrealized).toBeCloseTo((28.87 - 27.56) * 8, 5)
    expect(m.pctFromEntry!).toBeGreaterThan(0)
    expect(m.currentR!).toBeCloseTo((28.87 - 27.56) / (32.36 - 28.87), 3)
    expect(m.nearStop).toBe(false)
    expect(m.stopDistancePct!).toBeGreaterThan(0)
  })
  it('סטופ נפגע רק כשהמחיר עולה מעליו', () => {
    expect(isStopLossBreached(base)).toBe(false)
    expect(isStopLossBreached({ ...base, currentPrice: 33 })).toBe(true)
    expect(computeLiveMetrics({ ...base, currentPrice: 32.2 }, null).nearStop).toBe(true)
  })
  it('לונג לא השתנה', () => {
    const l = { ...base, pattern: 'VCP', notes: '', stopLoss: 18, avgEntryPrice: 20, target2R: 24, target3R: 26, currentPrice: 21 } as Position
    expect(isShortPosition(l)).toBe(false)
    const m = computeLiveMetrics(l, null)
    expect(m.unrealized).toBeCloseTo(8, 5)
    expect(m.currentR).toBeCloseTo(0.5, 5)
  })
})
