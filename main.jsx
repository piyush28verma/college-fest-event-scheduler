import React, {useState} from 'react'
import {createRoot} from 'react-dom/client'
import {example} from './example'
import {schedule} from './scheduler'
import './style.css'

const storageKey = 'ipu-fest-plan-v1'
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    if (Array.isArray(saved?.events) && Array.isArray(saved?.venues)) return saved
  } catch { /* Unavailable storage or invalid JSON. */ }
  return example
}

function Icon({type}) {
  const paths = {
    edit:'M4 16l-1 5 5-1L20 8l-4-4z M14 6l4 4',
    delete:'M3 6h18 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7',
    play:'M7 4l13 8-13 8z'
  }
  return <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round"><path d={paths[type]}/></svg>
}

function Editor({kind, rows, save}) {
  const event = kind === 'events'
  const noun = event ? 'event' : 'venue'
  const blank = {name:'',start:'',end:''}
  const [draft,setDraft] = useState(blank)
  const [errors,setErrors] = useState({})
  function reset() { setDraft(blank); setErrors({}) }
  function submit(e) {
    e.preventDefault()
    const name = draft.name.trim()
    const issues = {}
    if (!name) issues.name = 'Enter a ' + noun + ' name.'
    else if (!event && rows.some(r => r.id !== draft.id && r.name.toLowerCase() === name.toLowerCase())) issues.name = 'This venue name is already in use.'
    if (event && !draft.start) issues.start = 'Choose a start time.'
    if (event && !draft.end) issues.end = 'Choose an end time.'
    else if (event && draft.end <= draft.start) issues.end = 'End must be after start.'
    setErrors(issues)
    if (Object.keys(issues).length) return
    const item = {id:draft.id ?? crypto.randomUUID(),name}
    if (event) Object.assign(item,{start:draft.start,end:draft.end})
    save(draft.id ? rows.map(r => r.id === draft.id ? item : r) : [...rows,item])
    reset()
  }
  function field(key,label,type) {
    return <label className="min-w-0 flex-1">{label}<input type={type} value={draft[key]} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? key+'-error' : undefined} placeholder={event ? 'e.g. Film screening' : 'e.g. Main hall'} onChange={e=>setDraft({...draft,[key]:e.target.value})}/>{errors[key] && <span role="alert" id={key+'-error'}>{errors[key]}</span>}</label>
  }
  return <><form noValidate onSubmit={submit} className="space-y-3 border-b border-stone-200 pb-5">
    {field('name',event?'Event name':'Venue name','text')}
    {event && <div className="flex gap-3">{field('start','Start time','time')}{field('end','End time','time')}</div>}
    <button className="secondary">{draft.id ? 'Save changes' : 'Add '+noun}</button>
    {draft.id && <button type="button" className="ml-3" onClick={reset}>Cancel</button>}
  </form>
  <ul>{rows.map(row=><li key={row.id} className="flex items-center gap-1 border-b border-stone-200 py-2">
    <div className="min-w-0 flex-1 break-words font-medium">{row.name}{event && <small className="block font-mono text-stone-600">{row.start} – {row.end}</small>}</div>
    <button className="icon" aria-label={'Edit '+row.name} onClick={()=>{setDraft(row);setErrors({});document.querySelector('form input').focus()}}><Icon type="edit"/></button>
    <button className="icon" aria-label={'Delete '+row.name} onClick={()=>{save(rows.filter(r=>r.id!==row.id));if(draft.id===row.id) reset()}}><Icon type="delete"/></button>
  </li>)}</ul></>
}

function App() {
  const [data,setData] = useState(load)
  const [result,setResult] = useState(()=>data === example ? schedule(data.events,data.venues) : null)
  const [kind,setKind] = useState('events')
  const [revision,setRevision] = useState(0)
  const [warning,setWarning] = useState('')
  function save(next) {
    setData(next)
    setResult(null)
    try { localStorage.setItem(storageKey,JSON.stringify(next)); setWarning('') }
    catch { setWarning('Browser storage is unavailable. Changes are saved for this session only.') }
  }
  function loadExample() {
    if ((data.events.length || data.venues.length) && !confirm('Replace all saved events and venues with the example?')) return
    save(example)
    setRevision(revision+1)
  }
  return <><header className="border-b border-stone-200 bg-white"><div className="shell flex items-center justify-between py-4">
    <div className="flex items-center gap-3"><img src="/fest-pennant.svg" width="36" height="36" alt=""/><h1>College Fest Event Scheduling and Venue Allocation</h1></div>
    <span className="text-xs text-stone-600">DAA / Semester V</span>
  </div></header><main className="shell py-8 md:py-11">
    <div className="flex flex-wrap items-center justify-between gap-5 border-b border-stone-300 pb-6">
      <p className="text-stone-600">One fest day. Event times are fixed. Any venue can host any event.</p>
      <div className="flex flex-wrap gap-2"><button className="secondary" onClick={loadExample}>Load Example</button>
      <button className="primary" disabled={!data.events.length} onClick={()=>setResult(schedule(data.events,data.venues))}><Icon type="play"/>Generate Schedule</button></div>
    </div>
    {warning && <p role="alert">{warning}</p>}
    <div className="grid items-start gap-7 pt-7 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section aria-label="Timetable"><div className="mb-4 flex items-baseline justify-between"><h2>Fest timetable</h2><span className="text-sm text-stone-600">{data.events.length} events</span></div>
      {result ? <><div className="overflow-hidden rounded-xl border border-stone-300 bg-white"><table><thead><tr>{['Event','Start','End','Venue'].map(h=><th key={h}>{h}</th>)}</tr></thead>
      <tbody>{result.assignments.map(e=><tr key={e.id}><td className="font-semibold">{e.name}</td><td className="clock">{e.start}</td><td className="clock">{e.end}</td><td>{e.venueId ? e.venue : <><strong>{e.venue}</strong><small className="block text-stone-600">Unassigned</small></>}</td></tr>)}</tbody></table></div>
      <dl className="my-5 grid grid-cols-3 divide-x divide-stone-300">{[['Venues available',data.venues.length],['Minimum required',result.minimum],['Shortage',result.shortage]].map(([label,value])=><div key={label} className="px-3 first:pl-0 sm:px-5"><dt className="text-xs font-medium text-stone-600">{label}</dt><dd className="mt-1 text-2xl font-semibold tabular-nums">{value}</dd></div>)}</dl>
      <p className="rounded-lg bg-[#e1eee7] p-4 text-[#184b38]">{result.explanation}</p>
      <details className="mt-5 border-y border-stone-300 py-4"><summary className="cursor-pointer font-semibold">How were venues assigned?</summary><ol className="mt-3 list-decimal space-y-2 pl-6">{result.trace.map((line,i)=><li key={i}>{line}</li>)}</ol></details></> :
      <p role="status" className="rounded-lg border border-stone-300 bg-white p-5">{data.events.length ? 'Generate a schedule to see the updated timetable.' : 'Add an event or load the example to begin.'}</p>}</section>
      <aside className="min-w-0 rounded-xl border border-stone-300 bg-white p-5"><h2>Plan inputs</h2><div className="my-4 flex rounded-lg bg-stone-100 p-1">{['events','venues'].map(k=><button key={k} aria-pressed={kind===k} className="tab" onClick={()=>setKind(k)}>{k==='events'?'Events':'Venues'} ({data[k].length})</button>)}</div>
      <Editor key={kind+revision} kind={kind} rows={data[kind]} save={rows=>save({...data,[kind]:rows})}/></aside>
    </div></main></>
}
createRoot(document.getElementById('root')).render(<App/>)
