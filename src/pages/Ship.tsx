import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card'
import { areAllTestsPassed, resetTestChecklist } from '../lib/testChecklist'
import { Lock, Ship } from 'lucide-react'

export default function ShipPage() {
  const [unlocked, setUnlocked] = useState(false)

  useEffect(() => {
    setUnlocked(areAllTestsPassed())
  }, [])

  const handleReset = () => {
    resetTestChecklist()
    setUnlocked(false)
  }

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-slate-100 py-8 px-4 flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardHeader>
            <div className="w-12 h-12 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 mb-2">
              <Lock className="w-6 h-6" />
            </div>
            <CardTitle>Ship locked</CardTitle>
            <CardDescription>
              Complete all 10 tests on the Test Checklist before shipping.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Link
              to="/prp/07-test"
              className="inline-flex items-center justify-center w-full rounded-lg px-4 py-3 text-sm font-medium text-white bg-primary hover:bg-primary-hover transition-colors"
            >
              Go to Test Checklist
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-slate-900">Ship</h1>

        <Card>
          <CardHeader>
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-2">
              <Ship className="w-6 h-6" />
            </div>
            <CardTitle>Ready to ship</CardTitle>
            <CardDescription>
              All 10 tests passed. You can proceed to ship the Placement Readiness Platform.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-slate-700 border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
            >
              Reset checklist
            </button>
            <p className="text-xs text-slate-500">
              Resetting clears all checkmarks. You’ll need to complete the test checklist again to unlock Ship.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
