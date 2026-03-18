import { Process, CPUMetrics, GanttItem } from '../types/os';

export const calculateFCFS = (processes: Process[]): CPUMetrics => {
  const sorted = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
  let currentTime = 0;
  const gantt: GanttItem[] = [];
  let totalWait = 0;
  let totalTurnaround = 0;

  sorted.forEach(p => {
    if (currentTime < p.arrivalTime) currentTime = p.arrivalTime;
    const start = currentTime;
    currentTime += p.burstTime;
    const end = currentTime;
    
    gantt.push({ processId: p.id, start, end, color: p.color });
    
    const turnaround = end - p.arrivalTime;
    const wait = turnaround - p.burstTime;
    totalWait += wait;
    totalTurnaround += turnaround;
  });

  return {
    avgWaitingTime: totalWait / processes.length,
    avgTurnaroundTime: totalTurnaround / processes.length,
    ganttChart: gantt
  };
};

export const calculateSJF = (processes: Process[], preemptive = false): CPUMetrics => {
  const n = processes.length;
  const remainingBurst = processes.map(p => p.burstTime);
  const isCompleted = new Array(n).fill(false);
  const gantt: GanttItem[] = [];
  
  let currentTime = 0;
  let completedCount = 0;
  let totalWait = 0;
  let totalTurnaround = 0;
  let lastProcessId = "";

  while (completedCount < n) {
    let idx = -1;
    let minBurst = Infinity;

    for (let i = 0; i < n; i++) {
      if (processes[i].arrivalTime <= currentTime && !isCompleted[i]) {
        if (remainingBurst[i] < minBurst) {
          minBurst = remainingBurst[i];
          idx = i;
        }
        if (remainingBurst[i] === minBurst) {
          if (processes[i].arrivalTime < processes[idx].arrivalTime) {
            idx = i;
          }
        }
      }
    }

    if (idx !== -1) {
      const p = processes[idx];
      const duration = preemptive ? 1 : p.burstTime;
      
      if (lastProcessId === p.id && gantt.length > 0) {
        gantt[gantt.length - 1].end += duration;
      } else {
        gantt.push({ processId: p.id, start: currentTime, end: currentTime + duration, color: p.color });
      }
      
      remainingBurst[idx] -= duration;
      currentTime += duration;
      lastProcessId = p.id;

      if (remainingBurst[idx] === 0) {
        isCompleted[idx] = true;
        completedCount++;
        const turnaround = currentTime - p.arrivalTime;
        const wait = turnaround - p.burstTime;
        totalWait += wait;
        totalTurnaround += turnaround;
      }
    } else {
      currentTime++;
      lastProcessId = "IDLE";
    }
  }

  return {
    avgWaitingTime: totalWait / n,
    avgTurnaroundTime: totalTurnaround / n,
    ganttChart: gantt
  };
};

export const calculateRoundRobin = (processes: Process[], quantum: number): CPUMetrics => {
  const n = processes.length;
  const remainingBurst = processes.map(p => p.burstTime);
  const arrivalSorted = [...processes].sort((a, b) => a.arrivalTime - b.arrivalTime);
  const queue: number[] = [];
  const gantt: GanttItem[] = [];
  
  let currentTime = 0;
  let completedCount = 0;
  let totalWait = 0;
  let totalTurnaround = 0;
  let visited = new Array(n).fill(false);

  // Initial processes
  arrivalSorted.forEach((p, i) => {
    if (p.arrivalTime <= currentTime) {
      queue.push(processes.indexOf(p));
      visited[processes.indexOf(p)] = true;
    }
  });

  while (completedCount < n) {
    if (queue.length > 0) {
      const idx = queue.shift()!;
      const p = processes[idx];
      const executeTime = Math.min(remainingBurst[idx], quantum);
      
      gantt.push({ 
        processId: p.id, 
        start: currentTime, 
        end: currentTime + executeTime, 
        color: p.color 
      });
      
      currentTime += executeTime;
      remainingBurst[idx] -= executeTime;

      // Add newly arrived processes
      processes.forEach((proc, i) => {
        if (proc.arrivalTime <= currentTime && !visited[i] && i !== idx) {
          queue.push(i);
          visited[i] = true;
        }
      });

      if (remainingBurst[idx] > 0) {
        queue.push(idx);
      } else {
        completedCount++;
        const turnaround = currentTime - p.arrivalTime;
        const wait = turnaround - p.burstTime;
        totalWait += wait;
        totalTurnaround += turnaround;
      }
    } else {
      currentTime++;
      processes.forEach((proc, i) => {
        if (proc.arrivalTime <= currentTime && !visited[i]) {
          queue.push(i);
          visited[i] = true;
        }
      });
    }
  }

  return {
    avgWaitingTime: totalWait / n,
    avgTurnaroundTime: totalTurnaround / n,
    ganttChart: gantt
  };
};
