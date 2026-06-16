import { useState } from 'react'

const ALL_VIBES = [
  { id: 'budget',        label: 'Shoestring Sherpa',  emoji: '💸', description: 'Max fun, minimal spend',      activeColor: 'border-green-400 bg-green-50 text-green-800' },
  { id: 'authentic',     label: 'Local Whisperer',    emoji: '🏛️', description: 'Hidden gems, real locals',    activeColor: 'border-amber-400 bg-amber-50 text-amber-800' },
  { id: 'adventure',     label: 'Adrenaline Junkie',  emoji: '🧗', description: 'Thrills & outdoor action',    activeColor: 'border-orange-400 bg-orange-50 text-orange-800' },
  { id: 'luxury',        label: 'Champagne Dreams',   emoji: '✨', description: 'Only the finest things',      activeColor: 'border-violet-400 bg-violet-50 text-violet-800' },
  { id: 'foodie',        label: 'Stomach First',      emoji: '🍜', description: 'Eat your way through it',     activeColor: 'border-pink-400 bg-pink-50 text-pink-800' },
  { id: 'urban_explorer',label: 'City Detective',     emoji: '🔍', description: 'Streets, murals & rooftops',  activeColor: 'border-sky-400 bg-sky-50 text-sky-800' },
  { id: 'nature',        label: 'Wild Child',         emoji: '🌿', description: 'Trails, wild swims & sky',    activeColor: 'border-emerald-400 bg-emerald-50 text-emerald-800' },
  { id: 'history',       label: 'Time Traveller',     emoji: '⏳', description: 'Ruins, museums & lost eras',  activeColor: 'border-yellow-400 bg-yellow-50 text-yellow-800' },
  { id: 'nightlife',     label: 'Night Owl',          emoji: '🦉', description: 'After dark adventures',       activeColor: 'border-purple-400 bg-purple-50 text-purple-800' },
]

const TRAVEL_STYLES = [
  { id: 'solo',    label: 'Solo Explorer', emoji: '🎒' },
  { id: 'couple',  label: 'Lovebirds',    emoji: '💑' },
  { id: 'friends', label: 'Squad Goals',  emoji: '👯' },
  { id: 'family',  label: 'Family Pack',  emoji: '👨‍👩‍👧' },
]

const today    = new Date().toISOString().split('T')[0]
const nextWeek = new Date(Date.now() + 7  * 86400000).toISOString().split('T')[0]
const twoWeeks = new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0]

export default function TripForm({ onSubmit }) {
  const [destination,    setDestination]    = useState('')
  const [startDate,      setStartDate]      = useState(nextWeek)
  const [endDate,        setEndDate]        = useState(twoWeeks)
  const [selectedVibes,  setSelectedVibes]  = useState(ALL_VIBES.map(v => v.id))
  const [travelStyle,    setTravelStyle]    = useState(null)
  const [notes,          setNotes]          = useState('')

  const toggleVibe = (id) =>
    setSelectedVibes(prev => prev.includes(id) ? prev.filter(v => v !== id) : [...prev, id])

  const toggleStyle = (id) =>
    setTravelStyle(prev => prev === id ? null : id)

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!destination.trim() || selectedVibes.length === 0) return
    onSubmit({
      destination:  destination.trim(),
      startDate,
      endDate,
      vibes:        selectedVibes,
      travelStyle:  travelStyle,
      notes:        notes.trim(),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto">
      <div className="bg-white rounded-3xl shadow-xl border border-white/80 p-8 space-y-7">

        {/* Destination */}
        <div>
          <label className="block text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">
            Where to? 🌍
          </label>
          <input
            type="text"
            value={destination}
            onChange={e => setDestination(e.target.value)}
            placeholder="e.g. Lisbon, Tokyo, Buenos Aires…"
            required
            className="w-full border-2 border-slate-200 rounded-2xl px-5 py-3.5 text-lg font-semibold text-slate-800 placeholder-slate-300 focus:outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100 transition-all"
          />
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">
              From 📅
            </label>
            <input
              type="date" value={startDate} min={today}
              onChange={e => setStartDate(e.target.value)} required
              className="w-full border-2 border-slate-200 rounded-2xl px-4 py-3.5 font-semibold text-slate-700 focus:outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100 transition-all"
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">
              To 🏁
            </label>
            <input
              type="date" value={endDate} min={startDate}
              onChange={e => setEndDate(e.target.value)} required
              className="w-full border-2 border-slate-200 rounded-2xl px-4 py-3.5 font-semibold text-slate-700 focus:outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100 transition-all"
            />
          </div>
        </div>

        {/* Travel style */}
        <div>
          <label className="block text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">
            Who's going? <span className="font-normal normal-case text-slate-400">(optional)</span>
          </label>
          <div className="grid grid-cols-4 gap-3">
            {TRAVEL_STYLES.map(style => {
              const active = travelStyle === style.id
              return (
                <button
                  key={style.id}
                  type="button"
                  onClick={() => toggleStyle(style.id)}
                  className={`flex flex-col items-center gap-1.5 py-3 px-2 rounded-2xl border-2 transition-all ${
                    active
                      ? 'border-fuchsia-400 bg-fuchsia-50 text-fuchsia-800'
                      : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                  }`}
                >
                  <span className="text-2xl">{style.emoji}</span>
                  <span className="text-xs font-bold leading-tight text-center">{style.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Vibes */}
        <div>
          <label className="block text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">
            Planning vibes 🎨 <span className="font-normal normal-case text-slate-400">(pick at least one)</span>
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {ALL_VIBES.map(vibe => {
              const active = selectedVibes.includes(vibe.id)
              return (
                <button
                  key={vibe.id}
                  type="button"
                  onClick={() => toggleVibe(vibe.id)}
                  className={`flex items-start gap-3 p-3.5 rounded-2xl border-2 text-left transition-all font-medium ${
                    active ? vibe.activeColor : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                  }`}
                >
                  <span className="text-xl leading-none mt-0.5">{vibe.emoji}</span>
                  <div>
                    <div className="text-sm font-bold">{vibe.label}</div>
                    <div className="text-xs mt-0.5 opacity-70">{vibe.description}</div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Travel notes */}
        <div>
          <label className="block text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">
            Travel notes 📝 <span className="font-normal normal-case text-slate-400">(optional)</span>
          </label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value.slice(0, 500))}
            placeholder="e.g. vegetarian, hate early mornings, must see street art, allergic to shellfish…"
            rows={3}
            className="w-full border-2 border-slate-200 rounded-2xl px-5 py-3.5 text-sm font-medium text-slate-700 placeholder-slate-300 focus:outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100 transition-all resize-none"
          />
          <div className={`text-right text-xs mt-1 ${notes.length >= 450 ? 'text-orange-400' : 'text-slate-300'}`}>
            {notes.length} / 500
          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={!destination.trim() || selectedVibes.length === 0}
          className="w-full py-4 rounded-2xl font-extrabold text-lg text-white bg-gradient-to-r from-violet-500 via-fuchsia-500 to-pink-500 hover:from-violet-600 hover:via-fuchsia-600 hover:to-pink-600 shadow-lg shadow-violet-200 hover:shadow-violet-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-[0.98]"
        >
          Find My Destination ✈️
        </button>
      </div>
    </form>
  )
}
