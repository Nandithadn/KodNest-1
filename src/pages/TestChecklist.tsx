import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import {
  getTestChecklist,
  setTestChecklistItem,
  TEST_IDS,
  type TestId,
  type TestChecklistState,
} from '../lib/testChecklist'
import { CheckCircle2, Circle } from 'lucide-react'

const TEST_LABELS: Record<TestId, string> = {
  'jd-required': 'JD required validation works',
  'short-jd-warning': 'Short JD warning shows for <200 chars',
  'skills-extraction': 'Skills extraction groups correctly',
  'round-mapping': 'Round mapping changes based on company + skills',
  'score-deterministic': 'Score calculation is deterministic',
  'skill-toggles-score': 'Skill toggles update score live',
  'persist-after-refresh': 'Changes persist after refresh',
  'history-saves-loads': 'History saves and loads correctly',
  'export-buttons': 'Export buttons copy the correct content',
  'no-console-errors': 'No console errors on core pages',
}

const TEST_HINTS: Record<TestId, string> = {
  'jd-required': 'Clear JD on Analyze and try submit; button should stay disabled or form not submit.',
  'short-jd-warning': 'Paste fewer than 200 characters in JD; amber warning should appear.',
  'skills-extraction': 'Paste a JD with DSA, React, SQL; Results should show skills grouped by category.',
  'round-mapping': 'Analyze with company "Amazon" + DSA in JD vs unknown company + React; round titles should differ.',
  'score-deterministic': 'Run same JD twice; base score should be identical.',
  'skill-toggles-score': 'On Results, toggle skills to "I know this"; score should increase in real time.',
  'persist-after-refresh': 'Toggle some skills, refresh page, reopen same result from History; toggles and score should match.',
  'history-saves-loads': 'Run an analysis, go to History; entry appears. Click it; Results load. Refresh History; list persists.',
  'export-buttons': 'Use Copy 7-day plan, Copy checklist, Copy questions; paste in notepad to confirm content.',
  'no-console-errors': 'Open Landing, Dashboard, Analyze, Results, History; check DevTools console for errors.',
}

export default function TestChecklist() {
  const [state, setState] = useState<TestChecklistState>(getTestChecklist())
  const passed = TEST_IDS.filter((id) => state[id]).length

  useEffect(() => {
    setState(getTestChecklist())
  }, [])

  const handleToggle = (id: TestId, checked: boolean) => {
    setTestChecklistItem(id, checked)
    setState(getTestChecklist())
  }

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-slate-900">Test checklist</h1>
          <Link
            to="/prp/08-ship"
            className="rounded-lg px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary-hover transition-colors"
          >
            Go to Ship
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Tests Passed: {passed} / 10</CardTitle>
            <CardDescription>
              Complete all items before shipping.
            </CardDescription>
            {passed < 10 && (
              <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-2">
                Fix issues before shipping.
              </p>
            )}
          </CardHeader>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Checklist</CardTitle>
            <CardDescription>Check each item after verifying the behavior.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {TEST_IDS.map((id) => {
              const checked = state[id]
              return (
                <div
                  key={id}
                  className="flex gap-3 items-start border-b border-slate-100 last:border-0 pb-4 last:pb-0"
                >
                  <button
                    type="button"
                    onClick={() => handleToggle(id, !checked)}
                    className="flex-shrink-0 mt-0.5 rounded border-2 border-slate-300 p-0.5 focus:outline-none focus:ring-2 focus:ring-primary"
                    aria-checked={checked}
                    role="checkbox"
                  >
                    {checked ? (
                      <CheckCircle2 className="w-5 h-5 text-primary" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-400" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={`font-medium ${checked ? 'text-slate-700' : 'text-slate-900'}`}>
                      {TEST_LABELS[id]}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      How to test: {TEST_HINTS[id]}
                    </p>
                  </div>
                </div>
              )
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
