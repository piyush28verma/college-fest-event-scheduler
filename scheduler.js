export function minutes(time) {
  const [hour, minute] = time.split(':').map(Number)
  return hour * 60 + minute
}

function earlier(a, b) {
  return a.finish < b.finish || (a.finish === b.finish && a.room < b.room)
}

class RoomHeap {
  entries = []

  push(entry) {
    const heap = this.entries
    let i = heap.length
    heap.push(entry)
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2)
      if (!earlier(entry, heap[parent])) break
      heap[i] = heap[parent]
      i = parent
    }
    heap[i] = entry
  }

  pop() {
    const heap = this.entries
    const first = heap[0]
    const last = heap.pop()
    if (!heap.length) return first
    let i = 0
    while (2 * i + 1 < heap.length) {
      let child = 2 * i + 1
      if (child + 1 < heap.length && earlier(heap[child + 1], heap[child])) child++
      if (!earlier(heap[child], last)) break
      heap[i] = heap[child]
      i = child
    }
    heap[i] = last
    return first
  }
}

export function schedule(events, venues) {
  const sorted = events.map(event => ({...event, begin: minutes(event.start), finish: minutes(event.end)}))
  sorted.sort((a, b) => a.begin - b.begin) // JavaScript sort preserves ties.
  const heap = new RoomHeap()
  const assignments = [], trace = []
  let minimum = 0, peak = null
  for (const event of sorted) {
    const next = heap.entries[0]
    const previous = next && next.finish <= event.begin ? heap.pop() : null
    let room
    if (previous) room = previous.room
    else {
      room = ++minimum
      peak = event
    }
    const venue = venues[room - 1]
    const label = venue?.name ?? ('Extra venue needed ' + (room - venues.length))
    const reason = previous
      ? 'Reuse ' + label + ' after ' + previous.event.name + ' ended at ' + previous.event.end + '.'
      : 'Open ' + label + (room === 1 ? ' for the first event.' : ' because all earlier rooms are occupied.')
    trace.push(event.start + ' · ' + event.name + ' — ' + reason)
    assignments.push({...event, room, venueId: venue?.id ?? null, venue: label})
    heap.push({room, finish: event.finish, event})
  }
  const names = peak ? sorted.filter(e => e.begin <= peak.begin && peak.begin < e.finish).map(e => e.name) : []
  const list = new Intl.ListFormat('en-GB').format(names)
  const explanation = !peak ? '' : minimum === 1
    ? 'At ' + peak.start + ', ' + list + ' needs one venue.'
    : 'At ' + peak.start + ', ' + list + ' overlap, so at least ' + minimum + ' venues are needed.'
  return {assignments, minimum, shortage: Math.max(0, minimum - venues.length), explanation, trace}
}
