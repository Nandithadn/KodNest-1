/**
 * Built-in test checklist for PRP. Persisted in localStorage.
 */

const STORAGE_KEY = 'prp-test-checklist'

export const TEST_IDS = [
  'jd-required',
  'short-jd-warning',
  'skills-extraction',
  'round-mapping',
  'score-deterministic',
  'skill-toggles-score',
  'persist-after-refresh',
  'history-saves-loads',
  'export-buttons',
  'no-console-errors',
] as const

export type TestId = (typeof TEST_IDS)[number]

export type TestChecklistState = Record<TestId, boolean>

const DEFAULT_STATE: TestChecklistState = {
  'jd-required': false,
  'short-jd-warning': false,
  'skills-extraction': false,
  'round-mapping': false,
  'score-deterministic': false,
  'skill-toggles-score': false,
  'persist-after-refresh': false,
  'history-saves-loads': false,
  'export-buttons': false,
  'no-console-errors': false,
}

export function getTestChecklist(): TestChecklistState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_STATE }
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_STATE }
    const out = { ...DEFAULT_STATE }
    for (const id of TEST_IDS) {
      if (typeof (parsed as Record<string, unknown>)[id] === 'boolean') {
        out[id] = (parsed as Record<string, boolean>)[id]
      }
    }
    return out
  } catch {
    return { ...DEFAULT_STATE }
  }
}

export function setTestChecklistItem(id: TestId, passed: boolean): void {
  const state = getTestChecklist()
  state[id] = passed
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (e) {
    console.warn('test checklist save failed', e)
  }
}

export function setTestChecklist(state: TestChecklistState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (e) {
    console.warn('test checklist save failed', e)
  }
}

export function resetTestChecklist(): void {
  setTestChecklist(DEFAULT_STATE)
}

export function areAllTestsPassed(): boolean {
  const state = getTestChecklist()
  return TEST_IDS.every((id) => state[id] === true)
}

export function getTestsPassedCount(): number {
  const state = getTestChecklist()
  return TEST_IDS.filter((id) => state[id]).length
}
