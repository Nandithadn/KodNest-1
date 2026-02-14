import { useEffect, useState, useCallback } from 'react'
import { useSearchParams, useLocation } from 'react-router-dom'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card'
import { getAnalysisById, updateAnalysisEntry } from '../lib/storage'
import type { AnalysisEntry } from '../lib/storage'
import type { SkillConfidence } from '../lib/storage'
import {
  getAllSkillsFromSchema,
  computeFinalScore,
  SKILL_CATEGORY_KEYS,
  SKILL_CATEGORY_LABELS,
  type ExtractedSkillsSchema,
} from '../lib/schema'
import { Copy, Download, Check } from 'lucide-react'

function flattenSkillsForDisplay(skills: ExtractedSkillsSchema): { skill: string; categoryLabel: string }[] {
  const out: { skill: string; categoryLabel: string }[] = []
  for (const key of SKILL_CATEGORY_KEYS) {
    const arr = skills[key] ?? []
    const label = SKILL_CATEGORY_LABELS[key]
    for (const skill of arr) {
      out.push({ skill, categoryLabel: label })
    }
  }
  return out
}

function formatPlanAsText(plan7Days: AnalysisEntry['plan7Days']): string {
  return plan7Days
    .map((d) => `${d.focus}\n${d.tasks.map((i) => `  • ${i}`).join('\n')}`)
    .join('\n\n')
}

function formatChecklistAsText(checklist: AnalysisEntry['checklist']): string {
  return checklist
    .map((r) => `${r.roundTitle}\n${r.items.map((i) => `  • ${i}`).join('\n')}`)
    .join('\n\n')
}

function formatQuestionsAsText(questions: string[]): string {
  return questions.map((q, i) => `${i + 1}. ${q}`).join('\n')
}

function fullReportText(entry: AnalysisEntry, displayScore: number): string {
  const parts = [
    `Analysis: ${entry.company || '—'} · ${entry.role || '—'}`,
    `Readiness Score: ${displayScore}/100`,
    '',
    '--- KEY SKILLS ---',
    ...SKILL_CATEGORY_KEYS.flatMap((key) => {
      const arr = entry.extractedSkills[key] ?? []
      if (arr.length === 0) return []
      return [`${SKILL_CATEGORY_LABELS[key]}: ${arr.join(', ')}`]
    }),
    '',
    '--- ROUND-WISE CHECKLIST ---',
    formatChecklistAsText(entry.checklist),
    '',
    '--- 7-DAY PLAN ---',
    formatPlanAsText(entry.plan7Days),
    '',
    '--- 10 LIKELY INTERVIEW QUESTIONS ---',
    formatQuestionsAsText(entry.questions),
  ]
  return parts.join('\n')
}

export default function Results() {
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const idFromUrl = searchParams.get('id')
  const stateEntry = (location.state as { entry?: AnalysisEntry } | null)?.entry

  const [entry, setEntry] = useState<AnalysisEntry | null>(stateEntry ?? null)
  const [notFound, setNotFound] = useState(false)
  const [copyFeedback, setCopyFeedback] = useState<'plan' | 'checklist' | 'questions' | null>(null)

  useEffect(() => {
    if (stateEntry) {
      setEntry(stateEntry)
      setNotFound(false)
      return
    }
    if (idFromUrl) {
      const fromStorage = getAnalysisById(idFromUrl)
      if (fromStorage) {
        setEntry(fromStorage)
        setNotFound(false)
      } else {
        setEntry(null)
        setNotFound(true)
      }
    } else {
      setEntry(null)
      setNotFound(idFromUrl !== null)
    }
  }, [idFromUrl, stateEntry])

  const skillConfidenceMap = entry?.skillConfidenceMap ?? {}
  const setSkillConfidence = useCallback(
    (skill: string, value: SkillConfidence) => {
      if (!entry) return
      const next = { ...skillConfidenceMap, [skill]: value }
      const allSkills = getAllSkillsFromSchema(entry.extractedSkills)
      const finalScore = computeFinalScore(entry.baseScore, next, allSkills)
      const updatedAt = new Date().toISOString()
      setEntry((prev) => (prev ? { ...prev, skillConfidenceMap: next, finalScore, updatedAt } : null))
      updateAnalysisEntry(entry.id, { skillConfidenceMap: next, finalScore, updatedAt })
    },
    [entry, skillConfidenceMap]
  )

  const copyToClipboard = useCallback(async (text: string, key: 'plan' | 'checklist' | 'questions') => {
    try {
      await navigator.clipboard.writeText(text)
      setCopyFeedback(key)
      setTimeout(() => setCopyFeedback(null), 2000)
    } catch {
      setCopyFeedback(null)
    }
  }, [])

  const downloadTxt = useCallback(
    (content: string, filename: string) => {
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      a.click()
      URL.revokeObjectURL(url)
    },
    []
  )

  if (notFound || (idFromUrl && !entry)) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-slate-900">Results</h2>
        <Card>
          <CardContent className="py-8 text-center text-slate-600">
            Analysis not found. It may have been cleared. Run a new analysis from Analyze.
          </CardContent>
        </Card>
      </div>
    )
  }

  if (!entry) {
    return (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-slate-900">Results</h2>
        <Card>
          <CardContent className="py-8 text-center text-slate-600">
            No analysis to show. Paste a JD on the Analyze page and click Analyze.
          </CardContent>
        </Card>
      </div>
    )
  }

  const { company, role, extractedSkills, checklist, plan7Days, questions, createdAt, finalScore } = entry
  const allSkillsFlat = flattenSkillsForDisplay(extractedSkills)
  const practiceSkills = allSkillsFlat.filter((s) => (skillConfidenceMap[s.skill] ?? 'practice') === 'practice').map((s) => s.skill)
  const top3Weak = practiceSkills.slice(0, 3)

  const dateLabel = new Date(createdAt).toLocaleDateString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Analysis results</h2>
          <p className="text-slate-600">
            {company && role ? `${company} · ${role}` : company || role || 'Job description analysis'} · {dateLabel}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-slate-500">Readiness</span>
          <div className="w-24 h-24 rounded-full border-4 border-slate-200 flex items-center justify-center">
            <span className="text-2xl font-bold text-primary">{finalScore}</span>
          </div>
          <span className="text-sm text-slate-500">/ 100</span>
        </div>
      </div>

      {/* Company Intel (when company provided) */}
      {entry.companyIntel && (
        <Card>
          <CardHeader>
            <CardTitle>Company intel</CardTitle>
            <CardDescription>Heuristic view based on company name and JD</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Company</p>
                <p className="font-medium text-slate-900">{entry.companyIntel.companyName}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Industry</p>
                <p className="font-medium text-slate-900">{entry.companyIntel.industry}</p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Estimated size</p>
                <p className="font-medium text-slate-900">{entry.companyIntel.sizeLabel}</p>
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">Typical hiring focus</p>
              <p className="text-sm text-slate-700">{entry.companyIntel.typicalHiringFocus}</p>
            </div>
            <p className="text-xs text-slate-500 border-t border-slate-100 pt-3">Demo Mode: Company intel generated heuristically.</p>
          </CardContent>
        </Card>
      )}

      {/* Round mapping timeline */}
      {entry.roundMapping && entry.roundMapping.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Round mapping</CardTitle>
            <CardDescription>Expected interview flow based on company size and detected skills</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative flex flex-col">
              {entry.roundMapping.map((round, idx) => (
                <div key={idx} className="flex gap-4">
                  <div className="flex flex-col items-center flex-shrink-0">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-primary bg-white text-sm font-semibold text-primary">
                      {idx + 1}
                    </div>
                    {idx < entry.roundMapping!.length - 1 && (
                      <div className="w-0.5 flex-1 min-h-[20px] bg-slate-200 my-1" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 pb-6 last:pb-0">
                    <p className="font-semibold text-slate-900">{round.roundTitle}</p>
                    <p className="mt-1 text-sm text-slate-600">{round.whyItMatters}</p>
                  </div>
                </div>
              ))}
            </div>
            {!entry.companyIntel && (
              <p className="text-xs text-slate-500 border-t border-slate-100 pt-3 mt-2">Demo Mode: Company intel and round mapping generated heuristically.</p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Key skills with toggles */}
      <Card>
        <CardHeader>
          <CardTitle>Key skills extracted</CardTitle>
          <CardDescription>Mark each skill. Changes save automatically and update your score.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {SKILL_CATEGORY_KEYS.map((key) => {
              const skillsInCat = extractedSkills[key] ?? []
              if (skillsInCat.length === 0) return null
              const label = SKILL_CATEGORY_LABELS[key]
              return (
                <div key={key} className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 w-full mb-1">{label}</span>
                  {skillsInCat.map((skill) => {
                    const confidence = skillConfidenceMap[skill] ?? 'practice'
                    return (
                      <div
                        key={skill}
                        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50/80 pl-2 pr-1 py-1"
                      >
                        <span className="text-sm font-medium text-slate-800">{skill}</span>
                        <span className="flex rounded-full border border-slate-200 bg-white overflow-hidden">
                          <button
                            type="button"
                            onClick={() => setSkillConfidence(skill, 'practice')}
                            className={`px-2 py-1 text-xs font-medium transition-colors ${
                              confidence === 'practice'
                                ? 'bg-primary text-white'
                                : 'text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            Need practice
                          </button>
                          <button
                            type="button"
                            onClick={() => setSkillConfidence(skill, 'know')}
                            className={`px-2 py-1 text-xs font-medium transition-colors ${
                              confidence === 'know'
                                ? 'bg-primary text-white'
                                : 'text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            I know this
                          </button>
                        </span>
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </CardContent>
      </Card>

      {/* Export tools */}
      <Card>
        <CardHeader>
          <CardTitle>Export</CardTitle>
          <CardDescription>Copy or download your plan and checklist</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => copyToClipboard(formatPlanAsText(plan7Days), 'plan')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            {copyFeedback === 'plan' ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
            Copy 7-day plan
          </button>
          <button
            type="button"
            onClick={() => copyToClipboard(formatChecklistAsText(checklist), 'checklist')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            {copyFeedback === 'checklist' ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
            Copy round checklist
          </button>
          <button
            type="button"
            onClick={() => copyToClipboard(formatQuestionsAsText(questions), 'questions')}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            {copyFeedback === 'questions' ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
            Copy 10 questions
          </button>
          <button
            type="button"
            onClick={() => downloadTxt(fullReportText(entry, finalScore), `placement-prep-${entry.id.slice(0, 12)}.txt`)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Download className="w-4 h-4" />
            Download as TXT
          </button>
        </CardContent>
      </Card>

      {/* Round-wise checklist */}
      <Card>
        <CardHeader>
          <CardTitle>Round-wise preparation checklist</CardTitle>
          <CardDescription>5–8 items per round based on detected skills</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {checklist.map((round, idx) => (
            <div key={idx}>
              <h4 className="font-semibold text-slate-900 mb-2">{round.roundTitle}</h4>
              <ul className="list-disc list-inside space-y-1 text-slate-700 text-sm">
                {round.items.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* 7-day plan */}
      <Card>
        <CardHeader>
          <CardTitle>7-day plan</CardTitle>
          <CardDescription>Adapted to your detected skills</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {plan7Days.map((day) => (
            <div key={day.day} className="border-b border-slate-100 last:border-0 pb-4 last:pb-0">
              <h4 className="font-semibold text-slate-900">{day.focus}</h4>
              {day.tasks.length > 0 ? (
                <ul className="list-disc list-inside mt-1 text-slate-700 text-sm space-y-0.5">
                  {day.tasks.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500 mt-1">(Continue from previous day)</p>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* 10 questions */}
      <Card>
        <CardHeader>
          <CardTitle>10 likely interview questions</CardTitle>
          <CardDescription>Based on detected skills</CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal list-inside space-y-2 text-slate-700 text-sm">
            {questions.map((q, i) => (
              <li key={i}>{q}</li>
            ))}
          </ol>
        </CardContent>
      </Card>

      {/* Action Next */}
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="text-base">Action next</CardTitle>
          <CardDescription>Focus areas and suggested next step</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {top3Weak.length > 0 && (
            <p className="text-sm text-slate-700">
              <span className="font-medium text-slate-900">Top weak skills to practice: </span>
              {top3Weak.join(', ')}
            </p>
          )}
          <p className="text-sm font-medium text-slate-900">Start Day 1 plan now.</p>
        </CardContent>
      </Card>
    </div>
  )
}
