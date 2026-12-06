import test from 'node:test'
import assert from 'node:assert/strict'
import {schedule} from './scheduler.js'
import {example} from './example.js'

function events(pairs) {
  return pairs.map(([start,end],i)=>({id:'e'+i,name:'Event '+i,start,end}))
}

// Independent sweep: an end point precedes a start point at the same time.
function peakOverlap(events) {
  const points = events.flatMap(e=>[[e.start,1],[e.end,-1]])
  points.sort((a,b)=>a[0].localeCompare(b[0]) || a[1]-b[1])
  let active = 0, peak = 0
  for (const [,delta] of points) {
    active += delta
    peak = Math.max(peak,active)
  }
  return peak
}

function verify(input,venues) {
  const original = structuredClone(input)
  const result = schedule(input,venues)
  assert.deepEqual(input,original)
  assert.deepEqual(result.assignments.map(e=>e.id).sort(),input.map(e=>e.id).sort())
  assert.equal(result.minimum,peakOverlap(input))
  const lastEnd = new Map()
  for (const row of result.assignments) {
    assert.ok(!lastEnd.has(row.room) || lastEnd.get(row.room)<=row.start)
    lastEnd.set(row.room,row.end)
    assert.equal(row.venueId,venues[row.room-1]?.id ?? null)
  }
  assert.equal(lastEnd.size,result.minimum)
  assert.equal(result.trace.length,input.length)
  return result
}

test('empty input',()=>assert.equal(verify([],[]).minimum,0))
test('zero venues keep all assignments visible',()=>{
  const result = verify(example.events,[])
  assert.equal(result.shortage,3)
  assert.equal(result.assignments[2].venue,'Extra venue needed 3')
})
test('identical starts retain input order and equal finish times prefer the lower room',()=>{
  const input = events([['10:00','11:00'],['09:00','10:00'],['09:00','10:00']])
  const result = verify(input,example.venues)
  assert.deepEqual(result.assignments.map(e=>e.id),['e1','e2','e0'])
  assert.deepEqual(result.assignments.map(e=>e.room),[1,2,1])
})
test('nested overlaps',()=>assert.equal(verify(events([['08:00','13:00'],['09:00','12:00'],['10:00','11:00']]),example.venues).minimum,3))
test('back-to-back events reuse one room',()=>assert.equal(verify(events([['09:00','10:00'],['10:00','11:00']]),example.venues).minimum,1))
test('worked example and first peak',()=>{
  const result = verify(example.events,example.venues)
  assert.equal(result.minimum,3)
  assert.equal(result.explanation,'At 09:45, Quiz, Debate and Poetry Slam overlap, so at least 3 venues are needed.')
})
test('one venue short preserves all eight events',()=>{
  const result = verify(example.events,example.venues.slice(0,2))
  assert.equal(result.shortage,1)
  assert.equal(result.assignments.length,8)
  assert.ok(result.assignments.some(e=>e.venue==='Extra venue needed 1'))
})
