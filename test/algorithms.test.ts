import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateFCFS, calculateSJF, calculateRoundRobin } from '../src/lib/cpuAlgorithms.ts';
import { calculateFIFO, calculateLRU, calculateOptimal } from '../src/lib/memoryAlgorithms.ts';
import { calculateDiskFCFS, calculateSSTF, calculateSCAN } from '../src/lib/diskAlgorithms.ts';

// Textbook examples (Silberschatz, Galvin and Gagne, Operating System Concepts)
const procs = (list: [number, number][]) =>
  list.map(([arrivalTime, burstTime], i) => ({ id: `P${i + 1}`, arrivalTime, burstTime, color: '#000' }));

test('FCFS waiting time', () => {
  assert.equal(calculateFCFS(procs([[0, 24], [0, 3], [0, 3]])).avgWaitingTime, 17);
});

test('SJF and SRTF waiting time', () => {
  assert.equal(calculateSJF(procs([[0, 6], [0, 8], [0, 7], [0, 3]])).avgWaitingTime, 7);
  assert.equal(calculateSJF(procs([[0, 8], [1, 4], [2, 9], [3, 5]]), true).avgWaitingTime, 6.5);
});

test('Round robin waiting time', () => {
  assert.equal(calculateRoundRobin(procs([[0, 24], [0, 3], [0, 3]]), 4).avgWaitingTime, 17 / 3);
});

test('Round robin queues arrivals by arrival time, not list order', () => {
  const result = calculateRoundRobin(procs([[0, 5], [2, 2], [1, 2]]), 4);
  assert.deepEqual(result.ganttChart.map(g => g.processId), ['P1', 'P3', 'P2', 'P1']);
});

test('page replacement faults', () => {
  const refs = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];
  assert.equal(calculateFIFO(refs, 3).pageFaults, 15);
  assert.equal(calculateLRU(refs, 3).pageFaults, 12);
  assert.equal(calculateOptimal(refs, 3).pageFaults, 9);
});

test('disk head movement', () => {
  const queue = [98, 183, 37, 122, 14, 124, 65, 67];
  assert.equal(calculateDiskFCFS(queue, 53).totalSeekTime, 640);
  assert.equal(calculateSSTF(queue, 53).totalSeekTime, 236);
  assert.equal(calculateSCAN(queue, 53, 200, 'left').totalSeekTime, 236);
  assert.equal(calculateSCAN(queue, 53, 200, 'right').totalSeekTime, 331);
});
