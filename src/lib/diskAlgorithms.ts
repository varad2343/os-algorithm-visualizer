import type { DiskResult } from '../types/os';

export const calculateDiskFCFS = (requests: number[], head: number): DiskResult => {
  const sequence = [head, ...requests];
  let totalSeekTime = 0;
  const steps = [];

  for (let i = 0; i < sequence.length - 1; i++) {
    const distance = Math.abs(sequence[i + 1] - sequence[i]);
    totalSeekTime += distance;
    steps.push({ from: sequence[i], to: sequence[i + 1], distance });
  }

  return { sequence, totalSeekTime, steps };
};

export const calculateSSTF = (requests: number[], head: number): DiskResult => {
  const sequence = [head];
  let currentHead = head;
  const remaining = [...requests];
  let totalSeekTime = 0;
  const steps = [];

  while (remaining.length > 0) {
    let closestIdx = 0;
    let minDistance = Math.abs(remaining[0] - currentHead);

    for (let i = 1; i < remaining.length; i++) {
      const dist = Math.abs(remaining[i] - currentHead);
      if (dist < minDistance) {
        minDistance = dist;
        closestIdx = i;
      }
    }

    const next = remaining.splice(closestIdx, 1)[0];
    totalSeekTime += minDistance;
    steps.push({ from: currentHead, to: next, distance: minDistance });
    currentHead = next;
    sequence.push(next);
  }

  return { sequence, totalSeekTime, steps };
};

export const calculateSCAN = (requests: number[], head: number, diskSize: number, direction: 'left' | 'right' = 'right'): DiskResult => {
  const sequence = [head];
  const sorted = [...requests].sort((a, b) => a - b);
  const left = sorted.filter(r => r < head).reverse();
  const right = sorted.filter(r => r >= head);
  
  let totalSeekTime = 0;
  const steps = [];
  let currentHead = head;

  const processList = (list: number[]) => {
    list.forEach(next => {
      const distance = Math.abs(next - currentHead);
      totalSeekTime += distance;
      steps.push({ from: currentHead, to: next, distance });
      currentHead = next;
      sequence.push(next);
    });
  };

  if (direction === 'right') {
    processList(right);
    if (left.length > 0) {
      const toEnd = (diskSize - 1) - currentHead;
      totalSeekTime += toEnd;
      steps.push({ from: currentHead, to: diskSize - 1, distance: toEnd });
      currentHead = diskSize - 1;
      sequence.push(currentHead);
      processList(left);
    }
  } else {
    processList(left);
    if (right.length > 0) {
      const toStart = currentHead;
      totalSeekTime += toStart;
      steps.push({ from: currentHead, to: 0, distance: toStart });
      currentHead = 0;
      sequence.push(currentHead);
      processList(right);
    }
  }

  return { sequence, totalSeekTime, steps };
};
