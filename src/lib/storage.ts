/**
 * Persist analysis history in localStorage. Strict schema; corrupted entries skipped.
 */

import type { RoundMappingItem } from './companyIntel'
import type { ChecklistRound, DayPlan } from './analysis'
import {
  type AnalysisEntrySchema,
  type RoundMappingSchemaItem,
  type ChecklistSchemaItem,
  type PlanDaySchemaItem,
  normalizeEntry,
} from './schema'

const STORAGE_KEY = 'placement-prep-history'

export type { AnalysisEntrySchema as AnalysisEntry }
export type { SkillConfidence } from './schema'

export function saveAnalysis(entry: Omit<AnalysisEntrySchema, 'id' | 'createdAt' | 'updatedAt'>): AnalysisEntrySchema {
  const now = new Date().toISOString()
  const full: AnalysisEntrySchema = {
    ...entry,
    id: `analysis-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    createdAt: now,
    updatedAt: now,
  }
  const { entries } = getHistory()
  entries.unshift(full)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  } catch (e) {
    console.warn('localStorage save failed', e)
  }
  return full
}

export function updateAnalysisEntry(
  id: string,
  updates: Pick<AnalysisEntrySchema, 'skillConfidenceMap' | 'finalScore' | 'updatedAt'>
): void {
  const { entries } = getHistory()
  const index = entries.findIndex((e) => e.id === id)
  if (index === -1) return
  entries[index] = { ...entries[index], ...updates }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  } catch (e) {
    console.warn('localStorage save failed', e)
  }
}

export interface GetHistoryResult {
  entries: AnalysisEntrySchema[]
  skippedCount: number
}

export function getHistory(): GetHistoryResult {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { entries: [], skippedCount: 0 }
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return { entries: [], skippedCount: 0 }
    const entries: AnalysisEntrySchema[] = []
    let skippedCount = 0
    for (const item of parsed) {
      try {
        entries.push(normalizeEntry(item))
      } catch {
        skippedCount += 1
      }
    }
    return { entries, skippedCount }
  } catch {
    return { entries: [], skippedCount: 0 }
  }
}

export function getAnalysisById(id: string): AnalysisEntrySchema | null {
  const { entries } = getHistory()
  return entries.find((e) => e.id === id) ?? null
}

/** Final score for display (from schema). */
export function getLiveScoreForEntry(entry: AnalysisEntrySchema): number {
  return entry.finalScore
}

/** Convert legacy checklist/plan/roundMapping to schema shape for saving. */
export function toChecklistSchema(rounds: ChecklistRound[]): ChecklistSchemaItem[] {
  return rounds.map((r) => ({ roundTitle: r.name, items: r.items ?? [] }))
}

export function toPlan7DaysSchema(plan: DayPlan[]): PlanDaySchemaItem[] {
  return plan.map((p) => ({ day: p.day, focus: p.title, tasks: p.items ?? [] }))
}

export function toRoundMappingSchema(rounds: RoundMappingItem[]): RoundMappingSchemaItem[] {
  return rounds.map((r) => ({ roundTitle: r.name, focusAreas: [], whyItMatters: r.whyItMatters }))
}
