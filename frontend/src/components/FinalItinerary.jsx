export default function FinalItinerary({ text, isStreaming }) {
  if (!text && !isStreaming) return null

  const lines = text.split('\n')

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Heading strip */}
      <div className="bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 rounded-t-3xl px-8 py-5 flex items-center gap-3">
        <span className="text-2xl">🎯</span>
        <h2 className="text-xl font-extrabold text-white">Your Perfect Itinerary</h2>
        {isStreaming && <Spinner />}
      </div>

      {/* Body */}
      <div className="bg-white rounded-b-3xl border border-slate-200 border-t-0 shadow-xl px-8 py-7">
        {isStreaming && !text && (
          <div className="flex items-center gap-3 text-slate-400">
            <Spinner colored />
            <span className="text-sm font-medium">Opus is crafting your trip…</span>
          </div>
        )}

        <div className="space-y-0.5 text-sm leading-relaxed">
          {lines.map((line, i) => <Line key={i} text={line} />)}
          {isStreaming && (
            <span className="inline-block w-0.5 h-4 bg-violet-500 animate-pulse ml-0.5 rounded" />
          )}
        </div>
      </div>
    </div>
  )
}

function Line({ text }) {
  if (!text.trim()) return <div className="h-3" />

  if (text.startsWith('## ')) {
    return (
      <h3 className="text-lg font-extrabold text-slate-800 mt-7 mb-2 first:mt-0 flex items-center gap-2">
        {text.slice(3)}
      </h3>
    )
  }
  if (text.startsWith('### ')) {
    return (
      <h4 className="text-base font-bold text-slate-700 mt-4 mb-1">
        {text.slice(4)}
      </h4>
    )
  }
  if (text.startsWith('- ') || text.startsWith('* ')) {
    return (
      <div className="flex gap-2.5 ml-2 py-0.5">
        <span className="text-fuchsia-400 shrink-0 font-bold mt-0.5">•</span>
        <span className="text-slate-600">{renderInline(text.slice(2))}</span>
      </div>
    )
  }

  return <p className="text-slate-600">{renderInline(text)}</p>
}

function renderInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="text-slate-800 font-bold">{part.slice(2, -2)}</strong>
    }
    return part
  })
}

function Spinner({ colored }) {
  return (
    <svg
      className={`animate-spin w-4 h-4 shrink-0 ml-auto ${colored ? 'text-violet-500' : 'text-white/70'}`}
      fill="none" viewBox="0 0 24 24"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  )
}
