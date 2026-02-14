/**
 * Company intel and round mapping. Heuristic only; no external APIs or scraping.
 */

import type { ExtractedSkills } from './skills'
import type { CategoryName } from './skills'

export type CompanySize = 'startup' | 'mid' | 'enterprise'

const ENTERPRISE_NAMES = [
  'amazon', 'microsoft', 'google', 'meta', 'facebook', 'apple', 'netflix',
  'infosys', 'tcs', 'wipro', 'hcl', 'accenture', 'capgemini', 'cognizant',
  'ibm', 'oracle', 'sap', 'salesforce', 'adobe', 'intel', 'cisco', 'vmware',
  'dell', 'hp', 'tata consultancy', 'tata consulting', 'tech mahindra', 'ltimindtree',
]

const MID_NAMES: string[] = [] // optional: add names that are mid-size

function normalizeCompany(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, ' ')
}

export function getCompanySize(company: string): CompanySize {
  const n = normalizeCompany(company)
  if (!n) return 'startup'
  if (ENTERPRISE_NAMES.some((ent) => n.includes(ent) || ent.includes(n))) return 'enterprise'
  if (MID_NAMES.some((m) => n.includes(m))) return 'mid'
  return 'startup'
}

export function getIndustry(company: string, jdText: string): string {
  const combined = `${company} ${jdText}`.toLowerCase()
  if (/\bfintech\b|banking|financial services|payments\b/.test(combined)) return 'Financial Services'
  if (/\bhealth(care)?\b|pharma|medical\b/.test(combined)) return 'Healthcare'
  if (/\be-?commerce\b|ecommerce|retail\b/.test(combined)) return 'E-commerce / Retail'
  if (/\bproduct\b|saas\b|software\b|technology\b/.test(combined)) return 'Technology Services'
  return 'Technology Services'
}

export function getTypicalHiringFocus(size: CompanySize): string {
  switch (size) {
    case 'enterprise':
      return 'Structured DSA and core CS fundamentals; multiple technical rounds; emphasis on scalability and system design.'
    case 'mid':
      return 'Balance of fundamentals and practical skills; 2–3 technical rounds; team and culture fit.'
    case 'startup':
      return 'Practical problem-solving and stack depth; faster process; culture fit and ownership.'
    default:
      return 'Practical problem-solving and stack depth; faster process; culture fit and ownership.'
  }
}

export function getSizeLabel(size: CompanySize): string {
  switch (size) {
    case 'enterprise':
      return 'Enterprise (2000+)'
    case 'mid':
      return 'Mid-size (200–2000)'
    case 'startup':
      return 'Startup (<200)'
    default:
      return 'Startup (<200)'
  }
}

export interface CompanyIntel {
  companyName: string
  industry: string
  sizeCategory: CompanySize
  sizeLabel: string
  typicalHiringFocus: string
}

export function buildCompanyIntel(company: string, jdText: string): CompanyIntel {
  const trimmed = company.trim()
  const size = getCompanySize(trimmed)
  return {
    companyName: trimmed || 'Unknown',
    industry: getIndustry(trimmed, jdText),
    sizeCategory: size,
    sizeLabel: getSizeLabel(size),
    typicalHiringFocus: getTypicalHiringFocus(size),
  }
}

// —— Round mapping ——

export interface RoundMappingItem {
  order: number
  name: string
  whyItMatters: string
}

function hasCategory(skills: ExtractedSkills, cat: CategoryName): boolean {
  return (skills.categories as string[]).includes(cat) && (skills.byCategory[cat]?.length ?? 0) > 0
}

function hasWeb(skills: ExtractedSkills): boolean {
  return hasCategory(skills, 'Web')
}

function hasDSA(skills: ExtractedSkills): boolean {
  return hasCategory(skills, 'Core CS') && (skills.byCategory['Core CS']?.some((s) => /DSA/i.test(s)) ?? false)
}

function hasCoreCS(skills: ExtractedSkills): boolean {
  return hasCategory(skills, 'Core CS')
}

export function buildRoundMapping(companySize: CompanySize, skills: ExtractedSkills): RoundMappingItem[] {
  const rounds: RoundMappingItem[] = []

  if (companySize === 'enterprise') {
    if (hasDSA(skills) || hasCoreCS(skills)) {
      rounds.push(
        {
          order: 1,
          name: 'Round 1: Online Test (DSA + Aptitude)',
          whyItMatters: 'Filters candidates on fundamentals before face-to-face rounds.',
        },
        {
          order: 2,
          name: 'Round 2: Technical (DSA + Core CS)',
          whyItMatters: 'Deep dive on algorithms and CS basics; expect coding and theory.',
        },
        {
          order: 3,
          name: 'Round 3: Tech + Projects',
          whyItMatters: 'Apply skills to real scenarios and discuss your past work in depth.',
        },
        {
          order: 4,
          name: 'Round 4: HR',
          whyItMatters: 'Culture fit, expectations, and closing the loop.',
        }
      )
    } else if (hasWeb(skills)) {
      rounds.push(
        {
          order: 1,
          name: 'Round 1: Online Assessment',
          whyItMatters: 'Coding and aptitude to shortlist candidates.',
        },
        {
          order: 2,
          name: 'Round 2: Technical (Stack + Projects)',
          whyItMatters: 'Discuss your tech stack and project decisions.',
        },
        {
          order: 3,
          name: 'Round 3: HR',
          whyItMatters: 'Culture fit and role alignment.',
        }
      )
    } else {
      rounds.push(
        { order: 1, name: 'Round 1: Online Test', whyItMatters: 'Aptitude and basic technical screening.' },
        { order: 2, name: 'Round 2: Technical', whyItMatters: 'Core skills and problem-solving.' },
        { order: 3, name: 'Round 3: HR', whyItMatters: 'Culture fit and expectations.' }
      )
    }
  } else if (companySize === 'mid') {
    if (hasDSA(skills) || hasCoreCS(skills)) {
      rounds.push(
        { order: 1, name: 'Round 1: Technical (DSA + Basics)', whyItMatters: 'Assess fundamentals and coding ability.' },
        { order: 2, name: 'Round 2: Projects + System discussion', whyItMatters: 'See how you apply knowledge in practice.' },
        { order: 3, name: 'Round 3: HR / Fit', whyItMatters: 'Team fit and role clarity.' }
      )
    } else if (hasWeb(skills)) {
      rounds.push(
        { order: 1, name: 'Round 1: Practical coding', whyItMatters: 'Live or take-home to see how you build.' },
        { order: 2, name: 'Round 2: System discussion', whyItMatters: 'Architecture and tradeoffs.' },
        { order: 3, name: 'Round 3: Culture fit', whyItMatters: 'Values and how you work.' }
      )
    } else {
      rounds.push(
        { order: 1, name: 'Round 1: Technical', whyItMatters: 'Core skills and problem-solving.' },
        { order: 2, name: 'Round 2: HR', whyItMatters: 'Fit and expectations.' }
      )
    }
  } else {
    // startup
    if (hasWeb(skills)) {
      rounds.push(
        { order: 1, name: 'Round 1: Practical coding', whyItMatters: 'Live or take-home to see how you build.' },
        { order: 2, name: 'Round 2: System discussion', whyItMatters: 'Architecture and tradeoffs.' },
        { order: 3, name: 'Round 3: Culture fit', whyItMatters: 'Values and how you work.' }
      )
    } else if (hasDSA(skills) || hasCoreCS(skills)) {
      rounds.push(
        { order: 1, name: 'Round 1: Coding + Basics', whyItMatters: 'Quick check on problem-solving and fundamentals.' },
        { order: 2, name: 'Round 2: Projects + Discussion', whyItMatters: 'Apply skills and explain choices.' },
        { order: 3, name: 'Round 3: Culture fit', whyItMatters: 'Ownership and team fit.' }
      )
    } else {
      rounds.push(
        { order: 1, name: 'Round 1: Technical', whyItMatters: 'Problem-solving and basics.' },
        { order: 2, name: 'Round 2: Culture fit', whyItMatters: 'Values and expectations.' }
      )
    }
  }

  return rounds
}
