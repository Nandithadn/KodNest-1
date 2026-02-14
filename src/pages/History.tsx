import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { getHistory, getLiveScoreForEntry } from '../lib/storage'
import type { AnalysisEntry } from '../lib/storage'
import { FileText } from 'lucide-react'

export default function History() {
  const [entries, setEntries] = useState<AnalysisEntry[]>([])
  const [skippedCount, setSkippedCount] = useState(0)

  useEffect(() => {
    const { entries: list, skippedCount: skipped } = getHistory()
    setEntries(list)
    setSkippedCount(skipped)
  }, [])

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">History</h2>
        <p className="text-slate-600">Past JD analyses. Click one to view full results.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Saved analyses</CardTitle>
          <CardDescription>Stored in this browser (localStorage). Persists after refresh.</CardDescription>
        </CardHeader>
        <CardContent>
          {skippedCount > 0 && (
            <p className="mb-4 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              One saved entry couldn&apos;t be loaded. Create a new analysis.
            </p>
          )}
          {entries.length === 0 ? (
            <p className="py-8 text-center text-slate-500">
              No analyses yet. Go to Analyze and paste a JD to get started.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {entries.map((e) => {
                const dateLabel = new Date(e.createdAt).toLocaleDateString(undefined, {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })
                return (
                  <li key={e.id}>
                    <Link
                      to={`/dashboard/results?id=${encodeURIComponent(e.id)}`}
                      className="flex flex-wrap items-center gap-4 py-4 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors"
                    >
                      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-slate-900">
                          {e.company || 'No company'} · {e.role || 'No role'}
                        </p>
                        <p className="text-sm text-slate-500">{dateLabel}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-slate-500">Score</span>
                        <span className="font-semibold text-primary">{getLiveScoreForEntry(e)}</span>
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
