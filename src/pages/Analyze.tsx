import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { extractSkills } from '../lib/skills'
import { buildChecklist, build7DayPlan, buildQuestions, computeReadinessScore } from '../lib/analysis'
import { buildCompanyIntel, buildRoundMapping } from '../lib/companyIntel'
import { toExtractedSkillsSchema } from '../lib/schema'
import {
  saveAnalysis,
  toChecklistSchema,
  toPlan7DaysSchema,
  toRoundMappingSchema,
} from '../lib/storage'

const JD_MIN_LENGTH = 200

export default function Analyze() {
  const navigate = useNavigate()
  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [jdText, setJdText] = useState('')
  const [loading, setLoading] = useState(false)

  const trimmedJd = jdText.trim()
  const jdTooShort = trimmedJd.length > 0 && trimmedJd.length < JD_MIN_LENGTH

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!trimmedJd) return
    setLoading(true)
    const extractedSkillsLegacy = extractSkills(trimmedJd)
    const checklist = buildChecklist(extractedSkillsLegacy)
    const plan = build7DayPlan(extractedSkillsLegacy)
    const questions = buildQuestions(extractedSkillsLegacy)
    const baseScore = computeReadinessScore(company, role, trimmedJd, extractedSkillsLegacy)

    const trimmedCompany = company.trim()
    const companyIntel = trimmedCompany ? buildCompanyIntel(trimmedCompany, trimmedJd) : undefined
    const size = companyIntel?.sizeCategory ?? 'startup'
    const roundMappingLegacy = buildRoundMapping(size, extractedSkillsLegacy)

    const entry = saveAnalysis({
      company: trimmedCompany || '',
      role: role.trim() || '',
      jdText: trimmedJd,
      extractedSkills: toExtractedSkillsSchema(extractedSkillsLegacy),
      roundMapping: toRoundMappingSchema(roundMappingLegacy),
      checklist: toChecklistSchema(checklist),
      plan7Days: toPlan7DaysSchema(plan),
      questions,
      baseScore,
      skillConfidenceMap: {},
      finalScore: baseScore,
      companyIntel,
    })

    setLoading(false)
    navigate(`/dashboard/results?id=${encodeURIComponent(entry.id)}`, { state: { entry } })
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Analyze JD</h2>
        <p className="text-slate-600">Paste a job description to get a readiness plan and checklist.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card>
          <CardHeader>
            <CardTitle>Job details</CardTitle>
            <CardDescription>Company and role help improve your readiness score.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label htmlFor="company" className="block text-sm font-medium text-slate-700 mb-1">
                Company name
              </label>
              <input
                id="company"
                type="text"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="e.g. Google, Microsoft"
              />
            </div>
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-slate-700 mb-1">
                Role
              </label>
              <input
                id="role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="e.g. SDE 1, Full Stack Developer"
              />
            </div>
            <div>
              <label htmlFor="jd" className="block text-sm font-medium text-slate-700 mb-1">
                Job description (paste full text) <span className="text-slate-400">Required</span>
              </label>
              <textarea
                id="jd"
                rows={12}
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 placeholder-slate-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-y"
                placeholder="Paste the full job description here. We'll detect skills (DSA, React, SQL, AWS, etc.) and build your plan."
              />
              {jdTooShort && (
                <p className="mt-2 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  This JD is too short to analyze deeply. Paste full JD for better output.
                </p>
              )}
              <p className="mt-1 text-xs text-slate-500">
                JD length &gt; 800 characters adds +10 to your readiness score.
              </p>
            </div>
            <button
              type="submit"
              disabled={loading || !jdText.trim()}
              className="inline-flex items-center justify-center rounded-lg px-6 py-2.5 text-sm font-medium text-white bg-primary hover:bg-primary-hover transition-colors disabled:opacity-50 disabled:pointer-events-none"
            >
              {loading ? 'Analyzing…' : 'Analyze'}
            </button>
          </CardContent>
        </Card>
      </form>
    </div>
  )
}
