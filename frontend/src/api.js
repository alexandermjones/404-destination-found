/**
 * Stream a trip plan from the backend via SSE over a POST request.
 * Native EventSource only supports GET, so we use fetch + ReadableStream.
 */
export async function streamPlan(request, callbacks) {
  const response = await fetch('/api/plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      destination: request.destination,
      start_date: request.startDate,
      end_date: request.endDate,
      vibes: request.vibes,
      travel_style: request.travelStyle || null,
      notes: request.notes || null,
    }),
  })

  if (!response.ok) {
    const text = await response.text()
    throw new Error(`Server error ${response.status}: ${text}`)
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })

    // SSE lines end with \n\n — split and process complete events
    const parts = buffer.split('\n\n')
    buffer = parts.pop() // keep the last (possibly incomplete) chunk

    for (const part of parts) {
      for (const line of part.split('\n')) {
        if (!line.startsWith('data: ')) continue
        try {
          const event = JSON.parse(line.slice(6))
          switch (event.type) {
            case 'agent_done':
              callbacks.onAgentDone?.(event.vibe, event.plan)
              break
            case 'agent_error':
              callbacks.onAgentError?.(event.vibe, event.error)
              break
            case 'synthesis_chunk':
              callbacks.onSynthesisChunk?.(event.text)
              break
            case 'done':
              callbacks.onDone?.()
              break
          }
        } catch {
          // ignore malformed SSE lines
        }
      }
    }
  }
}
