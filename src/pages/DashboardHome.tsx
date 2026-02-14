import { Link } from 'react-router-dom'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../components/ui/card'
import {
  Radar,
  RadarChart as RechartsRadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from 'recharts'

const READINESS_SCORE = 72
const READINESS_MAX = 100
const CIRCLE_SIZE = 140
const STROKE_WIDTH = 12
const radius = (CIRCLE_SIZE - STROKE_WIDTH) / 2
const circumference = 2 * Math.PI * radius
const dashOffset = circumference * (1 - READINESS_SCORE / READINESS_MAX)

const SKILL_DATA = [
  { subject: 'DSA', value: 75, fullMark: 100 },
  { subject: 'System Design', value: 60, fullMark: 100 },
  { subject: 'Communication', value: 80, fullMark: 100 },
  { subject: 'Resume', value: 85, fullMark: 100 },
  { subject: 'Aptitude', value: 70, fullMark: 100 },
]

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const ACTIVE_DAYS = [0, 1, 2, 4, 5] // Mon, Tue, Wed, Fri, Sat have activity

const ASSESSMENTS = [
  { title: 'DSA Mock Test', when: 'Tomorrow, 10:00 AM' },
  { title: 'System Design Review', when: 'Wed, 2:00 PM' },
  { title: 'HR Interview Prep', when: 'Friday, 11:00 AM' },
]

function OverallReadiness() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Overall Readiness</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center pb-6">
        <div className="relative inline-flex items-center justify-center" style={{ width: CIRCLE_SIZE, height: CIRCLE_SIZE }}>
          <svg
            width={CIRCLE_SIZE}
            height={CIRCLE_SIZE}
            className="rotate-[-90deg]"
            aria-hidden
          >
            <circle
              cx={CIRCLE_SIZE / 2}
              cy={CIRCLE_SIZE / 2}
              r={radius}
              fill="none"
              stroke="hsl(220 13% 91%)"
              strokeWidth={STROKE_WIDTH}
            />
            <circle
              cx={CIRCLE_SIZE / 2}
              cy={CIRCLE_SIZE / 2}
              r={radius}
              fill="none"
              stroke="hsl(245, 58%, 51%)"
              strokeWidth={STROKE_WIDTH}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{
                transition: 'stroke-dashoffset 0.6s ease-out',
              }}
            />
          </svg>
          <span className="absolute text-3xl font-bold text-slate-900">
            {READINESS_SCORE}
          </span>
        </div>
        <p className="mt-2 text-sm text-slate-500">Readiness Score</p>
      </CardContent>
    </Card>
  )
}

function SkillBreakdown() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Skill Breakdown</CardTitle>
        <CardDescription>Scores across key areas (0–100)</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[280px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <RechartsRadarChart data={SKILL_DATA}>
              <PolarGrid stroke="hsl(220 13% 91%)" />
              <PolarAngleAxis
                dataKey="subject"
                tick={{ fill: 'hsl(215 16% 47%)', fontSize: 12 }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, 100]}
                tick={{ fill: 'hsl(215 16% 47%)', fontSize: 10 }}
              />
              <Radar
                name="Score"
                dataKey="value"
                stroke="hsl(245, 58%, 51%)"
                fill="hsl(245, 58%, 51%)"
                fillOpacity={0.3}
                strokeWidth={2}
              />
            </RechartsRadarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

function ContinuePractice() {
  const completed = 3
  const total = 10
  const pct = (completed / total) * 100

  return (
    <Card>
      <CardHeader>
        <CardTitle>Continue Practice</CardTitle>
        <CardDescription>Last topic</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="font-medium text-slate-900">Dynamic Programming</p>
        <div className="mt-3 flex items-center gap-3">
          <div className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-sm text-slate-500 tabular-nums">
            {completed}/{total}
          </span>
        </div>
      </CardContent>
      <CardFooter>
        <Link
          to="/dashboard/practice"
          className="inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary-hover transition-colors"
        >
          Continue
        </Link>
      </CardFooter>
    </Card>
  )
}

function WeeklyGoals() {
  const solved = 12
  const target = 20
  const pct = (solved / target) * 100

  return (
    <Card>
      <CardHeader>
        <CardTitle>Weekly Goals</CardTitle>
        <CardDescription>This week</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-sm font-medium text-slate-700">
            Problems Solved: {solved}/{target}
          </p>
          <div className="mt-2 h-2 rounded-full bg-slate-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          {WEEK_DAYS.map((day, i) => (
            <div
              key={day}
              className="flex flex-col items-center gap-1"
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                  ACTIVE_DAYS.includes(i)
                    ? 'bg-primary text-white'
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                {day.slice(0, 1)}
              </div>
              <span className="text-xs text-slate-500">{day}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

function UpcomingAssessments() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Upcoming Assessments</CardTitle>
        <CardDescription>Scheduled items</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-4">
          {ASSESSMENTS.map((item) => (
            <li
              key={item.title}
              className="flex flex-col gap-0.5 border-b border-slate-100 pb-4 last:border-0 last:pb-0"
            >
              <span className="font-medium text-slate-900">{item.title}</span>
              <span className="text-sm text-slate-500">{item.when}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

export default function DashboardHome() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
        <p className="text-slate-600">Your placement readiness at a glance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <OverallReadiness />
        <SkillBreakdown />
        <ContinuePractice />
        <WeeklyGoals />
        <div className="md:col-span-2">
          <UpcomingAssessments />
        </div>
        <div className="md:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Analyze a JD</CardTitle>
              <CardDescription>Get a readiness plan and checklist from any job description.</CardDescription>
            </CardHeader>
            <CardContent>
              <Link
                to="/dashboard/analyze"
                className="inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-primary-hover transition-colors"
              >
                Go to Analyze
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
