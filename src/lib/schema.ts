/**
 * Strict analysis entry schema and normalization. Every saved entry conforms to this.
 */

import type { CompanyIntel } from './companyIntel'
import type { ExtractedSkills } from './skills'

export type SkillConfidence = 'know' | 'practice'

export interface ExtractedSkillsSchema {
  coreCS: string[]
  languages: string[]
  web: string[]
  data: string[]
  cloud: string[]
  testing: string[]
  other: string[]
}

const DEFAULT_OTHER_SKILLS = ['Communication', 'Problem solving', 'Basic coding', 'Projects']

const CATEGORY_TO_KEY: Record<string, keyof ExtractedSkillsSchema> = {
  'Core CS': 'coreCS',
  'Languages': 'languages',
  'Web': 'web',
  'Data': 'data',
  'Cloud/DevOps': 'cloud',
  'Testing': 'testing',
}

export function toExtractedSkillsSchema(legacy: ExtractedSkills): ExtractedSkillsSchema {
  const out: ExtractedSkillsSchema = {
    coreCS: [],
    languages: [],
    web: [],
    data: [],
    cloud: [],
    testing: [],
    other: [],
  }
  if (!legacy.hasAny) {
    out.other = [...DEFAULT_OTHER_SKILLS]
    return out
  }
  for (const cat of legacy.categories) {
    const key = CATEGORY_TO_KEY[cat as string]
    if (key && key !== 'other') {
      out[key] = [...(legacy.byCategory[cat as keyof typeof legacy.byCategory] ?? [])]
    }
  }
  return out
}

export function getAllSkillsFromSchema(skills: ExtractedSkillsSchema): string[] {
  return [
    ...skills.coreCS,
    ...skills.languages,
    ...skills.web,
    ...skills.data,
    ...skills.cloud,
    ...skills.testing,
    ...skills.other,
  ]
}

export interface RoundMappingSchemaItem {
  roundTitle: string
  focusAreas: string[]
  whyItMatters: string
}

export interface ChecklistSchemaItem {
  roundTitle: string
  items: string[]
}

export interface PlanDaySchemaItem {
  day: number
  focus: string
  tasks: string[]
}

export interface AnalysisEntrySchema {
  id: string
  createdAt: string
  company: string
  role: string
  jdText: string
  extractedSkills: ExtractedSkillsSchema
  roundMapping: RoundMappingSchemaItem[]
  checklist: ChecklistSchemaItem[]
  plan7Days: PlanDaySchemaItem[]
  questions: string[]
  baseScore: number
  skillConfidenceMap: Record<string, SkillConfidence>
  finalScore: number
  updatedAt: string
  companyIntel?: CompanyIntel
}

function isStringArray(x: unknown): x is string[] {
  return Array.isArray(x) && x.every((i) => typeof i === 'string')
}

function isExtractedSkillsSchema(x: unknown): x is ExtractedSkillsSchema {
  if (!x || typeof x !== 'object') return false
  const o = x as Record<string, unknown>
  const keys: (keyof ExtractedSkillsSchema)[] = ['coreCS', 'languages', 'web', 'data', 'cloud', 'testing', 'other']
  for (const k of keys) {
    if (!Array.isArray(o[k]) || !o[k].every((i: unknown) => typeof i === 'string')) return false
  }
  return true
}

function isRoundMappingItem(x: unknown): x is RoundMappingSchemaItem {
  if (!x || typeof x !== 'object') return false
  const o = x as Record<string, unknown>
  return typeof o.roundTitle === 'string' && isStringArray(o.focusAreas) && typeof o.whyItMatters === 'string'
}

function isChecklistItem(x: unknown): x is ChecklistSchemaItem {
  if (!x || typeof x !== 'object') return false
  const o = x as Record<string, unknown>
  return typeof o.roundTitle === 'string' && isStringArray(o.items)
}

function isPlanDayItem(x: unknown): x is PlanDaySchemaItem {
  if (!x || typeof x !== 'object') return false
  const o = x as Record<string, unknown>
  return typeof o.day === 'number' && typeof o.focus === 'string' && isStringArray(o.tasks)
}

function emptySkills(): ExtractedSkillsSchema {
  return {
    coreCS: [],
    languages: [],
    web: [],
    data: [],
    cloud: [],
    testing: [],
    other: [],
  }
}

/** Normalize legacy or new raw entry to AnalysisEntrySchema. Throws if too corrupted. */
export function normalizeEntry(raw: unknown): AnalysisEntrySchema {
  if (!raw || typeof raw !== 'object') throw new Error('Invalid entry')
  const o = raw as Record<string, unknown>

  const id = typeof o.id === 'string' ? o.id : ''
  const createdAt = typeof o.createdAt === 'string' ? o.createdAt : new Date().toISOString()
  const company = typeof o.company === 'string' ? o.company : ''
  const role = typeof o.role === 'string' ? o.role : ''
  const jdText = typeof o.jdText === 'string' ? o.jdText : ''
  if (!id && !createdAt && !jdText) throw new Error('Corrupted entry: missing required fields')

  let extractedSkills: ExtractedSkillsSchema = emptySkills()
  if (isExtractedSkillsSchema(o.extractedSkills)) {
    extractedSkills = o.extractedSkills
  } else if (o.extractedSkills && typeof o.extractedSkills === 'object') {
    const leg = o.extractedSkills as Record<string, unknown>
    if (Array.isArray(leg.categories) && (leg.byCategory || typeof leg.byCategory === 'object')) {
      const byCategory = (leg.byCategory || {}) as Record<string, string[]>
      const categories = leg.categories as string[]
      const hasAny = categories.length > 0
      extractedSkills = {
        coreCS: Array.isArray(byCategory['Core CS']) ? byCategory['Core CS'] : [],
        languages: Array.isArray(byCategory['Languages']) ? byCategory['Languages'] : [],
        web: Array.isArray(byCategory['Web']) ? byCategory['Web'] : [],
        data: Array.isArray(byCategory['Data']) ? byCategory['Data'] : [],
        cloud: Array.isArray(byCategory['Cloud/DevOps']) ? byCategory['Cloud/DevOps'] : [],
        testing: Array.isArray(byCategory['Testing']) ? byCategory['Testing'] : [],
        other: !hasAny ? [...DEFAULT_OTHER_SKILLS] : [],
      }
    }
  }

  let roundMapping: RoundMappingSchemaItem[] = []
  if (Array.isArray(o.roundMapping)) {
    roundMapping = o.roundMapping.filter((x): x is RoundMappingSchemaItem => isRoundMappingItem(x))
    if (roundMapping.length === 0 && Array.isArray(o.roundMapping) && o.roundMapping.length > 0) {
      const legacy = o.roundMapping as Array<{ order?: number; name?: string; whyItMatters?: string }>
      roundMapping = legacy
        .filter((r) => r && typeof r.whyItMatters === 'string')
        .map((r) => ({
          roundTitle: typeof r.name === 'string' ? r.name : `Round ${r.order ?? 0}`,
          focusAreas: [],
          whyItMatters: r.whyItMatters!,
        }))
    }
  }

  let checklist: ChecklistSchemaItem[] = []
  if (Array.isArray(o.checklist)) {
    checklist = o.checklist.filter((x): x is ChecklistSchemaItem => isChecklistItem(x))
    if (checklist.length === 0 && o.checklist.length > 0) {
      const legacy = o.checklist as Array<{ name?: string; items?: string[] }>
      checklist = legacy
        .filter((r) => r && Array.isArray(r.items))
        .map((r) => ({ roundTitle: r.name ?? '', items: r.items! }))
    }
  }

  let plan7Days: PlanDaySchemaItem[] = []
  if (Array.isArray(o.plan7Days)) {
    plan7Days = o.plan7Days.filter((x): x is PlanDaySchemaItem => isPlanDayItem(x))
  }
  if (plan7Days.length === 0 && Array.isArray(o.plan)) {
    const legacy = o.plan as Array<{ day?: number; title?: string; items?: string[] }>
    plan7Days = legacy
      .filter((p) => p && typeof p.day === 'number')
      .map((p) => ({ day: p.day!, focus: p.title ?? '', tasks: Array.isArray(p.items) ? p.items : [] }))
  }

  const questions = Array.isArray(o.questions) && o.questions.every((q) => typeof q === 'string') ? o.questions : []

  const baseScore = typeof o.baseScore === 'number' ? o.baseScore : typeof o.readinessScore === 'number' ? o.readinessScore : 0
  const skillConfidenceMap: Record<string, SkillConfidence> =
    o.skillConfidenceMap && typeof o.skillConfidenceMap === 'object' ? (o.skillConfidenceMap as Record<string, SkillConfidence>) : {}
  const allSkills = getAllSkillsFromSchema(extractedSkills)
  let finalScore = typeof o.finalScore === 'number' ? o.finalScore : baseScore
  if (typeof o.finalScore !== 'number' && (Object.keys(skillConfidenceMap).length > 0 || allSkills.length > 0)) {
    let delta = 0
    for (const skill of allSkills) {
      delta += (skillConfidenceMap[skill] ?? 'practice') === 'know' ? 2 : -2
    }
    finalScore = Math.max(0, Math.min(100, baseScore + delta))
  }
  const updatedAt = typeof o.updatedAt === 'string' ? o.updatedAt : createdAt

  return {
    id,
    createdAt,
    company,
    role,
    jdText,
    extractedSkills,
    roundMapping,
    checklist,
    plan7Days,
    questions,
    baseScore,
    skillConfidenceMap,
    finalScore,
    updatedAt,
    companyIntel: o.companyIntel as CompanyIntel | undefined,
  }
}

export function computeFinalScore(baseScore: number, skillConfidenceMap: Record<string, SkillConfidence>, allSkills: string[]): number {
  let delta = 0
  for (const skill of allSkills) {
    delta += (skillConfidenceMap[skill] ?? 'practice') === 'know' ? 2 : -2
  }
  return Math.max(0, Math.min(100, baseScore + delta))
}

/** Category keys and display labels for iterating extracted skills in UI */
export const SKILL_CATEGORY_KEYS: (keyof ExtractedSkillsSchema)[] = ['coreCS', 'languages', 'web', 'data', 'cloud', 'testing', 'other']
export const SKILL_CATEGORY_LABELS: Record<keyof ExtractedSkillsSchema, string> = {
  coreCS: 'Core CS',
  languages: 'Languages',
  web: 'Web',
  data: 'Data',
  cloud: 'Cloud/DevOps',
  testing: 'Testing',
  other: 'Other',
}
