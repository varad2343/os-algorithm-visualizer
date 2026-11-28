# OS Algorithm Visualizer

An interactive web app for learning operating-system algorithms. Enter processes, page references or disk requests and compare how each algorithm handles them.

## Modules
| Module | Algorithms | View |
|---|---|---|
| CPU scheduling | FCFS, SJF, SRTF, Round Robin | Gantt chart, waiting and turnaround times |
| Memory management | Page replacement: FIFO, LRU, Optimal | Frame grid with hits and faults |
| Disk scheduling | FCFS, SSTF, SCAN | Seek map and total head movement |

The algorithms in `src/lib/` are checked against textbook examples. The live monitor page shows sample data, not readings from your computer.

## Tech stack
React 19, TypeScript, Vite, Tailwind CSS, D3, Recharts

## Run locally
Needs Node.js 24.
```bash
npm install
npm run dev
npm test
```

**Author:** Varad Bhoir, ENTC
