export interface Process {
  id: string;
  arrivalTime: number;
  burstTime: number;
  priority?: number;
  color: string;
}

export interface GanttItem {
  processId: string;
  start: number;
  end: number;
  color: string;
}

export interface CPUMetrics {
  avgWaitingTime: number;
  avgTurnaroundTime: number;
  ganttChart: GanttItem[];
}

export interface PageReplacementResult {
  frames: (string | null)[][];
  pageFaults: number;
  hits: number;
}

export interface DiskResult {
  sequence: number[];
  totalSeekTime: number;
  steps: { from: number; to: number; distance: number }[];
}
