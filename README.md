# College Fest Event Scheduling and Venue Allocation

This Semester V Design and Analysis of Algorithms project finds the minimum number of venues needed for one fest day. Organizers choose fixed start and end times, and every venue can host any event.

## DAA algorithm — greedy interval partitioning

The scheduler processes events in start-time order and reuses the room that becomes free first. An event ending at 10:00 frees its room for another starting at 10:00. The implementation is in [scheduler.js](scheduler.js). Each heap entry stores a room number, its latest finish time and its last event. Earlier finish times take priority, with smaller room numbers breaking ties.

```text
Convert times to minutes and stable-sort a copy by start time
Begin with an empty min-heap and zero rooms
For each event in sorted order:
    If the earliest room finishes by the event start:
        Pop that room and reuse it
    Otherwise:
        Open the next room and record this event's start as the peak time
    Assign the venue at that room's position, or label an extra room
    Record the decision and push the room with its updated finish time
Scan events once for start <= peak time < end to explain the final peak
```

**Why the answer is optimal.** When the algorithm opens room k, even the earliest-finishing room is busy. The k−1 existing rooms therefore each hold an event overlapping the new one. Any valid timetable needs at least k rooms at that instant. The algorithm uses exactly that many at its final opening, meeting this lower bound. The final opening also gives the first time maximum overlap was reached.

**Complexity.** For n events and r rooms, sorting takes O(n log n), heap operations take O(n log r) total, and the final scan takes O(n). Overall time is O(n log n). The heap uses O(r) space and the sorted copy, assignments and trace use O(n) total space, treating names as bounded-length labels.

## Worked example

The example timetable assigns eight events to three venues.

| Event | Start | End | Assigned venue |
| --- | --- | --- | --- |
| Quiz | 09:00 | 10:00 | Auditorium |
| Debate | 09:30 | 10:30 | Seminar Hall |
| Poetry Slam | 09:45 | 10:15 | Room 101 |
| Photography Workshop | 10:00 | 11:00 | Auditorium |
| Coding Contest | 10:30 | 11:30 | Room 101 |
| Open Mic | 11:00 | 12:00 | Seminar Hall |
| Treasure Hunt Briefing | 11:30 | 12:30 | Auditorium |
| Music Finals | 12:00 | 13:00 | Room 101 |

At 09:45, Quiz, Debate and Poetry Slam overlap, so at least 3 venues are needed. Delete Room 101 and regenerate. All eight rows remain, with a shortage of one. Events in the third room now show **Extra venue needed 1** and **Unassigned**.

## Run locally

Tested with Node 22.19.0 and npm 10.9.3.

```sh
npm ci
npm run dev
```

Open the local address printed by Vite. Run `npm test` for the algorithm checks and `npm run build` for the production bundle. Use `npm run preview` to serve the build locally.

The first visit shows the example timetable. Use **Plan inputs** to add, edit or delete events and venues. Saved inputs survive a refresh in the same browser. Generate again after changes. **Load Example** restores the editable example after confirmation.
