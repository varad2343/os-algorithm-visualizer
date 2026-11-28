import type { PageReplacementResult } from '../types/os';

export const calculateFIFO = (pages: number[], capacity: number): PageReplacementResult => {
  const frames: (string | null)[][] = [];
  const currentFrames: (number | null)[] = new Array(capacity).fill(null);
  let pageFaults = 0;
  let pointer = 0;

  pages.forEach(page => {
    let hit = currentFrames.includes(page);
    if (!hit) {
      currentFrames[pointer] = page;
      pointer = (pointer + 1) % capacity;
      pageFaults++;
    }
    frames.push(currentFrames.map(f => f === null ? null : f.toString()));
  });

  return { frames, pageFaults, hits: pages.length - pageFaults };
};

export const calculateLRU = (pages: number[], capacity: number): PageReplacementResult => {
  const frames: (string | null)[][] = [];
  const currentFrames: (number | null)[] = new Array(capacity).fill(null);
  const lastUsed: Map<number, number> = new Map();
  let pageFaults = 0;

  pages.forEach((page, index) => {
    let hit = currentFrames.includes(page);
    if (!hit) {
      if (currentFrames.includes(null)) {
        const emptyIdx = currentFrames.indexOf(null);
        currentFrames[emptyIdx] = page;
      } else {
        let lruPage = -1;
        let minTime = Infinity;
        currentFrames.forEach(f => {
          if (f !== null && lastUsed.get(f)! < minTime) {
            minTime = lastUsed.get(f)!;
            lruPage = f;
          }
        });
        const lruIdx = currentFrames.indexOf(lruPage);
        currentFrames[lruIdx] = page;
      }
      pageFaults++;
    }
    lastUsed.set(page, index);
    frames.push(currentFrames.map(f => f === null ? null : f.toString()));
  });

  return { frames, pageFaults, hits: pages.length - pageFaults };
};

export const calculateOptimal = (pages: number[], capacity: number): PageReplacementResult => {
  const frames: (string | null)[][] = [];
  const currentFrames: (number | null)[] = new Array(capacity).fill(null);
  let pageFaults = 0;

  pages.forEach((page, index) => {
    let hit = currentFrames.includes(page);
    if (!hit) {
      if (currentFrames.includes(null)) {
        const emptyIdx = currentFrames.indexOf(null);
        currentFrames[emptyIdx] = page;
      } else {
        let farthest = -1;
        let replaceIdx = -1;
        
        for (let i = 0; i < capacity; i++) {
          let nextUse = Infinity;
          for (let j = index + 1; j < pages.length; j++) {
            if (currentFrames[i] === pages[j]) {
              nextUse = j;
              break;
            }
          }
          if (nextUse === Infinity) {
            replaceIdx = i;
            break;
          }
          if (nextUse > farthest) {
            farthest = nextUse;
            replaceIdx = i;
          }
        }
        currentFrames[replaceIdx] = page;
      }
      pageFaults++;
    }
    frames.push(currentFrames.map(f => f === null ? null : f.toString()));
  });

  return { frames, pageFaults, hits: pages.length - pageFaults };
};
