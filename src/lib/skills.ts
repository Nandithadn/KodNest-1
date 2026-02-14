/**
 * Skill extraction from JD text (case-insensitive, heuristic).
 * No external APIs. No scraping.
 */

export const SKILL_CATEGORIES = {
  'Core CS': ['DSA', 'OOP', 'DBMS', 'OS', 'Networks'],
  'Languages': ['Java', 'Python', 'JavaScript', 'TypeScript', 'C', 'C++', 'C#', 'Go'],
  'Web': ['React', 'Next.js', 'Node.js', 'Express', 'REST', 'GraphQL'],
  'Data': ['SQL', 'MongoDB', 'PostgreSQL', 'MySQL', 'Redis'],
  'Cloud/DevOps': ['AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'CI/CD', 'Linux'],
  'Testing': ['Selenium', 'Cypress', 'Playwright', 'JUnit', 'PyTest'],
} as const

export type CategoryName = keyof typeof SKILL_CATEGORIES

const CATEGORY_ORDER: CategoryName[] = [
  'Core CS',
  'Languages',
  'Web',
  'Data',
  'Cloud/DevOps',
  'Testing',
]

export interface ExtractedSkills {
  byCategory: Record<CategoryName, string[]>
  categories: CategoryName[]
  hasAny: boolean
}

export function extractSkills(jdText: string): ExtractedSkills {
  const normalized = jdText.trim().toLowerCase()
  const byCategory: Record<CategoryName, string[]> = {
    'Core CS': [],
    'Languages': [],
    'Web': [],
    'Data': [],
    'Cloud/DevOps': [],
    'Testing': [],
  }

  for (const [category, keywords] of Object.entries(SKILL_CATEGORIES)) {
    const cat = category as CategoryName
    for (const kw of keywords) {
      const pattern = new RegExp(`\\b${escapeRegex(kw.toLowerCase())}\\b`, 'i')
      if (pattern.test(normalized)) {
        byCategory[cat].push(kw)
      }
    }
  }

  const categories = CATEGORY_ORDER.filter((c) => byCategory[c].length > 0)
  const hasAny = categories.length > 0

  return { byCategory, categories, hasAny }
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
