export const example = {
  venues: ['Auditorium', 'Seminar Hall', 'Room 101'].map((name,i) => ({name,id:'v'+i})),
  events: [
    ['Quiz','09:00','10:00'],
    ['Debate','09:30','10:30'],
    ['Poetry Slam','09:45','10:15'],
    ['Photography Workshop','10:00','11:00'],
    ['Coding Contest','10:30','11:30'],
    ['Open Mic','11:00','12:00'],
    ['Treasure Hunt Briefing','11:30','12:30'],
    ['Music Finals','12:00','13:00']
  ].map(([name,start,end],i) => ({id:'e'+i,name,start,end}))
}
