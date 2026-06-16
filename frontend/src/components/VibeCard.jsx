const VIBE_STYLES = {
  budget:         { emoji: '💸', label: 'Shoestring Sherpa',  accent: 'border-l-green-400',   header: 'bg-green-50',   headerText: 'text-green-700',   badge: 'bg-green-500',   dot: 'bg-green-400'   },
  authentic:      { emoji: '🏛️', label: 'Local Whisperer',   accent: 'border-l-amber-400',   header: 'bg-amber-50',   headerText: 'text-amber-700',   badge: 'bg-amber-500',   dot: 'bg-amber-400'   },
  adventure:      { emoji: '🧗', label: 'Adrenaline Junkie', accent: 'border-l-orange-400',  header: 'bg-orange-50',  headerText: 'text-orange-700',  badge: 'bg-orange-500',  dot: 'bg-orange-400'  },
  luxury:         { emoji: '✨', label: 'Champagne Dreams',  accent: 'border-l-violet-400',  header: 'bg-violet-50',  headerText: 'text-violet-700',  badge: 'bg-violet-500',  dot: 'bg-violet-400'  },
  foodie:         { emoji: '🍜', label: 'Stomach First',     accent: 'border-l-pink-400',    header: 'bg-pink-50',    headerText: 'text-pink-700',    badge: 'bg-pink-500',    dot: 'bg-pink-400'    },
  urban_explorer: { emoji: '🔍', label: 'City Detective',    accent: 'border-l-sky-400',     header: 'bg-sky-50',     headerText: 'text-sky-700',     badge: 'bg-sky-500',     dot: 'bg-sky-400'     },
  nature:         { emoji: '🌿', label: 'Wild Child',        accent: 'border-l-emerald-400', header: 'bg-emerald-50', headerText: 'text-emerald-700', badge: 'bg-emerald-500', dot: 'bg-emerald-400' },
  history:        { emoji: '⏳', label: 'Time Traveller',    accent: 'border-l-yellow-400',  header: 'bg-yellow-50',  headerText: 'text-yellow-700',  badge: 'bg-yellow-500',  dot: 'bg-yellow-400'  },
  nightlife:      { emoji: '🦉', label: 'Night Owl',         accent: 'border-l-purple-400',  header: 'bg-purple-50',  headerText: 'text-purple-700',  badge: 'bg-purple-500',  dot: 'bg-purple-400'  },
}

export default function VibeCard({ vibe, status }) {
  const style = VIBE_STYLES[vibe] ?? VIBE_STYLES.budget
  const isLoading = status === 'loading'
  const isError   = status === 'error'
  const plan      = typeof status === 'object' ? status : null

  return (
    <div className={`bg-white rounded-2xl border border-slate-200 border-l-4 ${style.accent} shadow-sm overflow-hidden flex flex-col`}>
      {/* Header */}
      <div className={`flex items-center gap-3 px-5 py-3.5 border-b border-slate-100 ${style.header}`}>
        <span className="text-2xl">{style.emoji}</span>
        <span className={`font-extrabold text-sm ${style.headerText}`}>{style.label}</span>
        <div className="ml-auto">
          <StatusBadge isLoading={isLoading} isError={isError} hasPlan={!!plan} style={style} />
        </div>
      </div>

      {/* Body */}
      <div className="px-5 py-4 flex-1 overflow-y-auto max-h-72">
        {isLoading && <Skeleton />}
        {isError && (
          <p className="text-slate-400 text-sm italic">Plan unavailable — skipped in synthesis.</p>
        )}
        {plan && (
          <div className="space-y-3">
            <p className={`text-sm italic font-medium ${style.headerText}`}>{plan.overall_vibe_summary}</p>
            <div className="space-y-2.5">
              {plan.days.map(day => (
                <div key={day.day} className="text-sm">
                  <div className="flex items-baseline gap-2">
                    <span className={`font-extrabold shrink-0 text-xs px-1.5 py-0.5 rounded-lg text-white ${style.badge}`}>
                      Day {day.day}
                    </span>
                    <span className="text-slate-700 font-medium leading-snug">{day.activity}</span>
                  </div>
                  <div className="flex gap-2 mt-1 ml-1 text-xs text-slate-400">
                    <span className="font-semibold">{day.cost_estimate}</span>
                    <span>·</span>
                    <span className="italic">{day.why_it_fits_vibe}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function StatusBadge({ isLoading, isError, hasPlan, style }) {
  if (isLoading) {
    return (
      <span className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
        <span className={`w-2 h-2 rounded-full ${style.dot} animate-pulse`} />
        thinking…
      </span>
    )
  }
  if (isError) {
    return <span className="text-xs text-red-400 font-semibold">failed</span>
  }
  if (hasPlan) {
    return (
      <span className={`text-xs font-bold text-white px-2.5 py-1 rounded-full ${style.badge}`}>
        ✓ done
      </span>
    )
  }
  return null
}

function Skeleton() {
  return (
    <div className="space-y-3 animate-pulse">
      <div className="h-3 bg-slate-100 rounded-full w-3/4" />
      <div className="h-3 bg-slate-100 rounded-full w-full" />
      <div className="h-3 bg-slate-100 rounded-full w-5/6" />
      <div className="h-3 bg-slate-100 rounded-full w-2/3" />
      <div className="h-3 bg-slate-100 rounded-full w-4/5" />
    </div>
  )
}
