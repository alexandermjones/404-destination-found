# Next Steps & Feature Roadmap

Ideas for taking 404: Destination Found beyond the hackathon.

---

## Demo wow factor

- [ ] **Live map** — plot each day's activities on a Leaflet / OpenStreetMap map as the itinerary streams in. As Opus names a venue, geocode it and drop a pin. Colour-coded by vibe. Zero API cost (OpenStreetMap is free). The single highest-impact visual addition.

- [ ] **Agent debate mode** — before synthesis, give each agent 2 sentences to argue for their single best suggestion. Display the debate as a live chat thread, then show Opus arbitrating. Makes the multi-agent concept immediately legible to an audience.

- [ ] **Shareable link** — store the completed itinerary in a KV store (Redis, Upstash, or even a JSON file) keyed by a short random ID. Generate a URL the user can send. Judges and friends can pull it up on their phones without running the app.

---

## UX quality-of-life

- [ ] **Regenerate individual days** — a "🔄 redo this day" button per day section in the final itinerary. Re-runs just that day with a targeted prompt, asking Opus to replace it with a fresh take in a different vibe.

- [ ] **Duration presets** — Weekend Escape (2 days) / City Break (4 days) / One Week / Fortnight buttons alongside the date pickers. Quicker to fill in during a demo.

- [ ] **"Surprise me" destination** — a dice button that picks a destination at random from a curated list. Great for demo audiences who don't want to decide.

- [ ] **Copy to clipboard** — a 📋 button that copies the full synthesis as plain text.

---

## AI pipeline improvements

- [ ] **Pacing agent** — a post-synthesis Haiku pass that checks day-by-day logistics: travel time between activities, neighbourhood clustering, which venues to book in advance, opening hours. Appended as a "Before you go" section.

- [ ] **Cost summary table** — parse cost estimates from all agent plans and produce a per-day budget table (low / mid / splurge) displayed below the vibe cards.

- [ ] **Streaming vibe cards** — switch Haiku agents from single-shot JSON to streaming with incremental JSON parsing, so activities appear in the cards token by token rather than all at once.

- [ ] **More vibes** — Wellness & Spa, Slow Travel, Digital Detox, Instagrammable, Weird & Wonderful, Photography, Music Scene. Each is a one-file addition to `backend/agents/`.

---

## Sharing & export

- [ ] **Google Calendar export** — parse the day-by-day itinerary into `.ics` format and offer a download. One click adds the full trip to the user's calendar.

- [ ] **WhatsApp / iMessage share card** — generate an OG image (via `satori` or `html2canvas`) with the destination, dates, and top three activities. Makes sharing look great in messaging apps.

- [ ] **Dark mode** — the gradient background already suits a dark palette well. A Tailwind dark-mode toggle with a `prefers-color-scheme` default.

---

## Infrastructure (if taking beyond hackathon)

- [ ] **Rate limiting** — per-IP request throttling on the `/api/plan` endpoint to control API costs.
- [ ] **Request timeout & cancellation** — cancel upstream Anthropic requests if the SSE client disconnects.
- [ ] **Itinerary history** — local browser storage of past trips with a "My trips" sidebar.
- [ ] **Auth** — simple magic-link email auth so users can save and revisit itineraries.

---

## Recommended build order

If you have one more sprint, do these three in order:

1. **Live map** — highest visual impact, ~3 hours with Leaflet + Nominatim geocoding
2. **Shareable link** — makes every demo interactive, ~2 hours with Upstash Redis
3. **Duration presets** — tiny effort, noticeably improves the form UX, ~30 minutes
