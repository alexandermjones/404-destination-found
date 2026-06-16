import { useState } from 'react'
import TripForm from './components/TripForm.jsx'
import VibeCard from './components/VibeCard.jsx'
import FinalItinerary from './components/FinalItinerary.jsx'
import { streamPlan } from './api.js'

export default function App() {
  const [phase, setPhase] = useState('form') // 'form' | 'planning' | 'done'
  const [tripInfo, setTripInfo] = useState(null)
  const [agentStatuses, setAgentStatuses] = useState({})
  const [synthesis, setSynthesis] = useState('')
  const [isSynthesizing, setIsSynthesizing] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (formData) => {
    setPhase('planning')
    setTripInfo(formData)
    setSynthesis('')
    setIsSynthesizing(false)
    setError(null)

    const initialStatuses = Object.fromEntries(formData.vibes.map(v => [v, 'loading']))
    setAgentStatuses(initialStatuses)

    try {
      await streamPlan(formData, {
        onAgentDone: (vibe, plan) => {
          setAgentStatuses(prev => ({ ...prev, [vibe]: plan }))
        },
        onAgentError: (vibe) => {
          setAgentStatuses(prev => ({ ...prev, [vibe]: 'error' }))
        },
        onSynthesisChunk: (text) => {
          setIsSynthesizing(true)
          setSynthesis(prev => prev + text)
        },
        onDone: () => {
          setPhase('done')
          setIsSynthesizing(false)
        },
      })
    } catch (err) {
      setError(err.message)
      setPhase('done')
      setIsSynthesizing(false)
    }
  }

  const handleReset = () => {
    setPhase('form')
    setTripInfo(null)
    setAgentStatuses({})
    setSynthesis('')
    setError(null)
  }

  const vibes = tripInfo?.vibes ?? []
  const allAgentsDone = vibes.length > 0 && vibes.every(v => agentStatuses[v] !== 'loading')

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-100 via-indigo-50 to-violet-100 px-4 py-12">

      {/* Header — hidden in print */}
      <header className="text-center mb-12 print:hidden">
        <div className="text-4xl mb-4 flex justify-center gap-3">
          <span>✈️</span><span>🌍</span><span>🏄</span><span>🗺️</span><span>🌅</span>
        </div>
        <h1 className="text-5xl font-black tracking-tight">
          <span className="text-slate-400 font-light">404: </span>
          <span className="bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500 bg-clip-text text-transparent">
            Destination Found
          </span>
        </h1>
        <p className="text-slate-500 mt-3 text-lg font-medium">
          Nine specialist AIs plan your trip — one perfect itinerary.
        </p>
      </header>

      {/* Form */}
      {phase === 'form' && (
        <TripForm onSubmit={handleSubmit} />
      )}

      {/* Planning / Done */}
      {(phase === 'planning' || phase === 'done') && (
        <div className="max-w-6xl mx-auto space-y-8">

          {/* Trip bar — hidden in print (FinalItinerary has its own print header) */}
          <div className="print:hidden bg-white/80 backdrop-blur-sm border border-white rounded-2xl shadow-sm px-6 py-4 flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl">📍</span>
              <div>
                <h2 className="text-xl font-extrabold text-slate-800">{tripInfo.destination}</h2>
                <p className="text-slate-400 text-sm">
                  {tripInfo.startDate} → {tripInfo.endDate} · {vibes.length} vibe{vibes.length !== 1 ? 's' : ''}
                </p>
              </div>
            </div>
            <button
              onClick={handleReset}
              className="px-4 py-2 rounded-xl text-sm font-semibold border-2 border-slate-200 text-slate-500 hover:border-violet-400 hover:text-violet-600 transition-all"
            >
              Plan Another Trip ✨
            </button>
          </div>

          {/* Progress toasts */}
          {phase === 'planning' && !allAgentsDone && (
            <StatusBanner emoji="🤖" text="Agents are planning in parallel…" />
          )}
          {allAgentsDone && !synthesis && (
            <StatusBanner emoji="🧠" text="All agents done — Opus is synthesising your perfect trip…" />
          )}

          {/* Vibe cards — hidden in print */}
          <div className={`print:hidden grid gap-5 ${
            vibes.length <= 2  ? 'grid-cols-1 sm:grid-cols-2'
            : vibes.length === 3 ? 'grid-cols-1 sm:grid-cols-3'
            : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}>
            {vibes.map(vibe => (
              <VibeCard key={vibe} vibe={vibe} status={agentStatuses[vibe] ?? 'loading'} />
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="print:hidden bg-red-50 border border-red-200 rounded-2xl p-4 text-red-700 text-sm font-medium">
              ⚠️ {error}
            </div>
          )}

          {/* Synthesis */}
          <FinalItinerary text={synthesis} isStreaming={isSynthesizing} tripInfo={tripInfo} />
        </div>
      )}
    </div>
  )
}

function StatusBanner({ emoji, text }) {
  return (
    <div className="print:hidden flex items-center gap-3 bg-white/70 backdrop-blur-sm border border-white rounded-2xl px-5 py-3 shadow-sm">
      <span className="text-xl animate-bounce">{emoji}</span>
      <span className="text-slate-600 font-medium text-sm">{text}</span>
      <Spinner />
    </div>
  )
}

function Spinner() {
  return (
    <svg className="animate-spin w-4 h-4 text-violet-400 shrink-0 ml-auto" fill="none" viewBox="0 0 24 24">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  )
}
