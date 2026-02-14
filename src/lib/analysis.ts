/**
 * Template-based checklist, 7-day plan, and interview questions from extracted skills.
 * Readiness score: 35 base + category/company/role/length bonuses, cap 100.
 */

import type { ExtractedSkills } from './skills'

const ROUNDS = [
  { id: 'r1', name: 'Round 1: Aptitude / Basics' },
  { id: 'r2', name: 'Round 2: DSA + Core CS' },
  { id: 'r3', name: 'Round 3: Tech interview (projects + stack)' },
  { id: 'r4', name: 'Round 4: Managerial / HR' },
] as const

function round1Items(skills: ExtractedSkills): string[] {
  const base = [
    'Revise quantitative aptitude (percentages, ratios, time-speed-distance)',
    'Practice logical reasoning and sequences',
    'Review basic English and comprehension',
    'Time yourself on sample aptitude tests',
  ]
  if (skills.byCategory['Languages'].length) {
    base.push('Brush up language syntax and common pitfalls')
  }
  if (skills.byCategory['Core CS'].length) {
    base.push('Revise CS fundamentals (OS, DBMS, OOP)')
  }
  return base.slice(0, 8)
}

function round2Items(skills: ExtractedSkills): string[] {
  const base = [
    'Practice arrays, strings, and two-pointer problems',
    'Revise trees, graphs, and recursion',
    'Do 2–3 medium DSA problems daily',
    'Review time/space complexity for common patterns',
  ]
  for (const c of skills.categories) {
    if (c === 'Core CS' && skills.byCategory['Core CS'].length) {
      base.push('Prepare short answers on DBMS, OS, Networks')
      break
    }
  }
  if (skills.byCategory['Core CS'].some((s) => s === 'DSA')) {
    base.push('Prepare “optimize this approach” explanations')
  }
  return base.slice(0, 8)
}

function round3Items(skills: ExtractedSkills): string[] {
  const items: string[] = [
    'Prepare 2–3 project stories with STAR format',
    'Align resume bullet points with JD keywords',
  ]
  if (skills.byCategory['Web'].length) {
    items.push('Revise React/Vue lifecycle and state management')
    items.push('Prepare REST/API design examples')
  }
  if (skills.byCategory['Data'].length) {
    items.push('Prepare SQL queries and schema design examples')
  }
  if (skills.byCategory['Cloud/DevOps'].length) {
    items.push('Explain deployment and CI/CD in your projects')
  }
  if (skills.byCategory['Languages'].length) {
    items.push('Prepare language-specific best practices')
  }
  items.push('Prepare “Tell me about a challenging bug” story')
  items.push('Review system design basics if required')
  return items.slice(0, 8)
}

function round4Items(): string[] {
  return [
    'Prepare “Tell me about yourself” (2 min)',
    'List 3 strengths and 3 weaknesses with examples',
    'Prepare “Why this company?” and “Why this role?”',
    'Prepare questions to ask the interviewer',
    'Practice behavioral (conflict, deadline, failure) stories',
    'Review salary and role expectations',
  ].slice(0, 8)
}

export interface ChecklistRound {
  id: string
  name: string
  items: string[]
}

export function buildChecklist(skills: ExtractedSkills): ChecklistRound[] {
  return [
    { ...ROUNDS[0], items: round1Items(skills) },
    { ...ROUNDS[1], items: round2Items(skills) },
    { ...ROUNDS[2], items: round3Items(skills) },
    { ...ROUNDS[3], items: round4Items() },
  ]
}

// —— 7-day plan ——
export interface DayPlan {
  day: number
  title: string
  items: string[]
}

function buildDay1_2(skills: ExtractedSkills): DayPlan[] {
  const items: string[] = ['Aptitude and reasoning practice', 'Core CS: OS, DBMS, OOP basics']
  if (skills.byCategory['Core CS'].length) {
    items.push('Revise Networks and DSA fundamentals')
  }
  return [
    { day: 1, title: 'Day 1–2: Basics + core CS', items },
    { day: 2, title: 'Day 1–2: Basics + core CS', items: [] },
  ]
}

function buildDay3_4(_skills: ExtractedSkills): DayPlan[] {
  const items: string[] = [
    'DSA: arrays, strings, hashing',
    'DSA: trees, graphs, recursion',
    'Solve 3–4 coding problems daily',
  ]
  return [
    { day: 3, title: 'Day 3–4: DSA + coding practice', items },
    { day: 4, title: 'Day 3–4: DSA + coding practice', items: ['Continue DSA and timed practice'] },
  ]
}

function buildDay5(skills: ExtractedSkills): DayPlan {
  const items: string[] = [
    'Align resume with JD keywords',
    'Prepare 2 project deep-dives',
  ]
  if (skills.byCategory['Web'].length) {
    items.push('Frontend revision (React/state, APIs)')
  }
  if (skills.byCategory['Data'].length) {
    items.push('SQL and DB design examples')
  }
  return { day: 5, title: 'Day 5: Project + resume alignment', items }
}

function buildDay6(): DayPlan {
  return {
    day: 6,
    title: 'Day 6: Mock interview questions',
    items: [
      'Practice out-loud answers for tech questions',
      'Time yourself on coding problems',
      'Do a mock with a friend or recorder',
    ],
  }
}

function buildDay7(skills: ExtractedSkills): DayPlan {
  const items: string[] = ['Revision of weak areas', 'Quick recap of DSA patterns']
  if (skills.byCategory['Core CS'].length) {
    items.push('Revise Core CS one-liners')
  }
  return { day: 7, title: 'Day 7: Revision + weak areas', items }
}

export function build7DayPlan(skills: ExtractedSkills): DayPlan[] {
  const [d1, d2] = buildDay1_2(skills)
  const [d3, d4] = buildDay3_4(skills)
  const d5 = buildDay5(skills)
  const d6 = buildDay6()
  const d7 = buildDay7(skills)
  return [d1, d2, d3, d4, d5, d6, d7]
}

// —— 10 likely interview questions (skill-based) ——
const QUESTION_TEMPLATES: Array<{ cond: (s: ExtractedSkills) => boolean; q: string }> = [
  { cond: (s) => s.byCategory['Data'].some((x) => /SQL|MySQL|PostgreSQL/i.test(x)), q: 'Explain indexing in databases and when it helps.' },
  { cond: (s) => s.byCategory['Web'].some((x) => /React/i.test(x)), q: 'Explain state management options in React.' },
  { cond: (s) => s.categories.includes('Core CS') || s.byCategory['Core CS'].length > 0, q: 'How would you optimize search in sorted data?' },
  { cond: (s) => s.byCategory['Core CS'].some((x) => /DSA/i.test(x)) || s.categories.length > 0, q: 'Explain time complexity of merge sort and when to use it.' },
  { cond: (s) => s.byCategory['Web'].some((x) => /REST|API/i.test(x)), q: 'How would you design a REST API for a given resource?' },
  { cond: (s) => s.byCategory['Data'].length > 0, q: 'Difference between SQL and NoSQL; when to use which?' },
  { cond: (s) => s.byCategory['Cloud/DevOps'].some((x) => /Docker|Kubernetes/i.test(x)), q: 'Explain containers vs VMs and when you would use Docker.' },
  { cond: (s) => s.byCategory['Core CS'].some((x) => /OOP/i.test(x)), q: 'Explain polymorphism and a real-world use case.' },
  { cond: (s) => s.byCategory['Testing'].length > 0, q: 'How do you approach writing tests for a new feature?' },
  { cond: (s) => s.byCategory['Web'].some((x) => /Node|Express/i.test(x)), q: 'How does Node handle async I/O? Explain event loop briefly.' },
  { cond: (s) => s.byCategory['Core CS'].some((x) => /OS/i.test(x)), q: 'Explain process vs thread and context switching.' },
  { cond: (s) => s.byCategory['Languages'].some((x) => /Java|Python/i.test(x)), q: 'Explain memory management in your primary language.' },
  { cond: () => true, q: 'Describe a project where you solved a complex problem.' },
  { cond: () => true, q: 'How do you stay updated with new technologies?' },
  { cond: () => true, q: 'Where do you see yourself in 2–3 years?' },
]

export function buildQuestions(skills: ExtractedSkills): string[] {
  const chosen: string[] = []
  const seen = new Set<string>()
  for (const { cond, q } of QUESTION_TEMPLATES) {
    if (chosen.length >= 10) break
    if (cond(skills) && !seen.has(q)) {
      seen.add(q)
      chosen.push(q)
    }
  }
  while (chosen.length < 10) {
    const fallback = QUESTION_TEMPLATES.find((t) => !seen.has(t.q))
    if (!fallback) break
    seen.add(fallback.q)
    chosen.push(fallback.q)
  }
  return chosen.slice(0, 10)
}

// —— Readiness score: 35 + up to 30 (categories) + 10 company + 10 role + 10 JD length ——
export function computeReadinessScore(
  company: string,
  role: string,
  jdText: string,
  skills: ExtractedSkills
): number {
  let score = 35
  const categoryCount = skills.hasAny ? skills.categories.length : 0
  score += Math.min(categoryCount * 5, 30)
  if (company.trim().length > 0) score += 10
  if (role.trim().length > 0) score += 10
  if (jdText.trim().length > 800) score += 10
  return Math.min(100, score)
}
