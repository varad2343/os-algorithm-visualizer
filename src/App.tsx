/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Cpu, 
  Database, 
  HardDrive, 
  Settings, 
  Plus, 
  Trash2, 
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { Process } from './types/os';
import { calculateFCFS, calculateSJF, calculateRoundRobin } from './lib/cpuAlgorithms';
import { calculateFIFO, calculateLRU, calculateOptimal } from './lib/memoryAlgorithms';
import { calculateDiskFCFS, calculateSSTF, calculateSCAN } from './lib/diskAlgorithms';
import { GanttChart } from './components/GanttChart';
import { FrameGrid } from './components/FrameGrid';
import { DiskSeekMap } from './components/DiskSeekMap';
import { SystemMonitor } from './components/SystemMonitor';

type Module = 'monitor' | 'cpu' | 'memory' | 'disk';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function App() {
  const [activeModule, setActiveModule] = useState<Module>('monitor');
  
  // CPU State
  const [processes, setProcesses] = useState<Process[]>([
    { id: 'P1', arrivalTime: 0, burstTime: 5, color: COLORS[0] },
    { id: 'P2', arrivalTime: 1, burstTime: 3, color: COLORS[1] },
    { id: 'P3', arrivalTime: 2, burstTime: 8, color: COLORS[2] },
  ]);
  const [quantum, setQuantum] = useState(2);

  // Memory State
  const [pageRefs, setPageRefs] = useState<number[]>([7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2]);
  const [frameCapacity, setFrameCapacity] = useState(3);

  // Disk State
  const [diskRequests, setDiskRequests] = useState<number[]>([98, 183, 37, 122, 14, 124, 65, 67]);
  const [diskHead, setDiskHead] = useState(53);
  const [diskSize, setDiskSize] = useState(200);

  // CPU Calculations
  const cpuResults = useMemo(() => ({
    fcfs: calculateFCFS(processes),
    sjf: calculateSJF(processes, false),
    srtf: calculateSJF(processes, true),
    rr: calculateRoundRobin(processes, quantum)
  }), [processes, quantum]);

  // Memory Calculations
  const memResults = useMemo(() => ({
    fifo: calculateFIFO(pageRefs, frameCapacity),
    lru: calculateLRU(pageRefs, frameCapacity),
    optimal: calculateOptimal(pageRefs, frameCapacity)
  }), [pageRefs, frameCapacity]);

  // Disk Calculations
  const diskResults = useMemo(() => ({
    fcfs: calculateDiskFCFS(diskRequests, diskHead),
    sstf: calculateSSTF(diskRequests, diskHead),
    scan: calculateSCAN(diskRequests, diskHead, diskSize, 'right')
  }), [diskRequests, diskHead, diskSize]);

  const addProcess = () => {
    const id = `P${processes.length + 1}`;
    setProcesses([...processes, { id, arrivalTime: 0, burstTime: 5, color: COLORS[processes.length % COLORS.length] }]);
  };

  const removeProcess = (id: string) => {
    setProcesses(processes.filter(p => p.id !== id));
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900 overflow-hidden">
      {/* Sidebar - Streamlit Style */}
      <aside className="w-72 bg-white border-r border-slate-200 flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Settings className="w-5 h-5 text-white" />
            </div>
            <h1 className="font-black text-xl tracking-tight text-slate-800">OS Engine</h1>
          </div>
          <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">Analysis & Visualization</p>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <button 
            onClick={() => setActiveModule('monitor')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all",
              activeModule === 'monitor' ? "bg-indigo-50 text-indigo-700 shadow-sm" : "text-slate-500 hover:bg-slate-50"
            )}
          >
            <LayoutDashboard className="w-4 h-4" />
            Live Monitor
          </button>
          
          <div className="pt-4 pb-2 px-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Modules</div>
          
          <button 
            onClick={() => setActiveModule('cpu')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all",
              activeModule === 'cpu' ? "bg-indigo-50 text-indigo-700 shadow-sm" : "text-slate-500 hover:bg-slate-50"
            )}
          >
            <Cpu className="w-4 h-4" />
            CPU Scheduling
          </button>
          
          <button 
            onClick={() => setActiveModule('memory')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all",
              activeModule === 'memory' ? "bg-indigo-50 text-indigo-700 shadow-sm" : "text-slate-500 hover:bg-slate-50"
            )}
          >
            <Database className="w-4 h-4" />
            Memory Management
          </button>
          
          <button 
            onClick={() => setActiveModule('disk')}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all",
              activeModule === 'disk' ? "bg-indigo-50 text-indigo-700 shadow-sm" : "text-slate-500 hover:bg-slate-50"
            )}
          >
            <HardDrive className="w-4 h-4" />
            Disk Scheduling
          </button>
        </nav>

        <div className="p-6 bg-slate-50 border-t border-slate-200">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Info className="w-3 h-3" />
            <span>v1.0.0 Stable</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8 relative">
        <AnimatePresence mode="wait">
          {activeModule === 'monitor' && (
            <motion.div 
              key="monitor"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-5xl mx-auto"
            >
              <div className="mb-8">
                <h2 className="text-3xl font-black text-slate-800 mb-2">System Dashboard</h2>
                <p className="text-slate-500">Real-time telemetry and hardware state analysis.</p>
              </div>
              <SystemMonitor />
              
              <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                  <h4 className="text-xs font-bold text-slate-400 uppercase mb-4">Active Modules</h4>
                  <div className="space-y-3">
                    {['CPU Scheduler', 'Memory Manager', 'Disk Controller'].map(m => (
                      <div key={m} className="flex items-center justify-between">
                        <span className="text-sm font-medium text-slate-700">{m}</span>
                        <span className="px-2 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-bold rounded">ONLINE</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm md:col-span-2">
                  <h4 className="text-xs font-bold text-slate-400 uppercase mb-4">System Log</h4>
                  <div className="font-mono text-[11px] text-slate-500 space-y-1">
                    <p>[03:48:45] Kernel initialized successfully.</p>
                    <p>[03:48:46] Polling psutil bridge for hardware data...</p>
                    <p>[03:48:47] CPU Scheduling module loaded (FCFS, SJF, RR).</p>
                    <p>[03:48:48] Memory Management module loaded (LRU, FIFO, OPT).</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeModule === 'cpu' && (
            <motion.div 
              key="cpu"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-6xl mx-auto"
            >
              <div className="flex items-end justify-between mb-8">
                <div>
                  <h2 className="text-3xl font-black text-slate-800 mb-2">CPU Scheduling</h2>
                  <p className="text-slate-500">Analyze process execution and context switching.</p>
                </div>
                <div className="flex gap-3">
                  <button onClick={addProcess} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors">
                    <Plus className="w-4 h-4" /> Add Process
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Inputs */}
                <div className="lg:col-span-1 space-y-6">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <h3 className="font-bold text-slate-800 mb-6 flex items-center gap-2">
                      <Settings className="w-4 h-4 text-indigo-500" />
                      Parameters
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Time Quantum (RR)</label>
                        <input 
                          type="number" 
                          value={quantum} 
                          onChange={e => setQuantum(Number(e.target.value))}
                          className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                        />
                      </div>
                      <div className="space-y-3">
                        <label className="block text-xs font-bold text-slate-400 uppercase">Process List</label>
                        {processes.map((p, i) => (
                          <div key={p.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-3">
                            <div className="w-2 h-8 rounded-full" style={{ backgroundColor: p.color }} />
                            <div className="flex-1">
                              <div className="text-xs font-bold text-slate-800">{p.id}</div>
                              <div className="flex gap-2 mt-1">
                                <input 
                                  type="number" 
                                  placeholder="Arr"
                                  value={p.arrivalTime}
                                  onChange={e => {
                                    const newP = [...processes];
                                    newP[i].arrivalTime = Number(e.target.value);
                                    setProcesses(newP);
                                  }}
                                  className="w-12 bg-transparent text-[10px] border-b border-slate-200 focus:border-indigo-500 outline-none"
                                />
                                <input 
                                  type="number" 
                                  placeholder="Burst"
                                  value={p.burstTime}
                                  onChange={e => {
                                    const newP = [...processes];
                                    newP[i].burstTime = Number(e.target.value);
                                    setProcesses(newP);
                                  }}
                                  className="w-12 bg-transparent text-[10px] border-b border-slate-200 focus:border-indigo-500 outline-none"
                                />
                              </div>
                            </div>
                            <button onClick={() => removeProcess(p.id)} className="p-2 text-slate-300 hover:text-red-500 transition-colors">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Visualizations */}
                <div className="lg:col-span-2 space-y-8">
                  <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-8">
                      <h3 className="text-xl font-black text-slate-800">Round Robin (Q={quantum})</h3>
                      <div className="flex gap-4">
                        <div className="text-right">
                          <div className="text-[10px] font-bold text-slate-400 uppercase">Avg Wait</div>
                          <div className="text-lg font-black text-indigo-600">{cpuResults.rr.avgWaitingTime.toFixed(2)}ms</div>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] font-bold text-slate-400 uppercase">Avg Turnaround</div>
                          <div className="text-lg font-black text-slate-800">{cpuResults.rr.avgTurnaroundTime.toFixed(2)}ms</div>
                        </div>
                      </div>
                    </div>
                    <GanttChart items={cpuResults.rr.ganttChart} />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                      <h4 className="font-bold text-slate-800 mb-4">FCFS Analysis</h4>
                      <GanttChart items={cpuResults.fcfs.ganttChart} />
                      <div className="mt-4 flex justify-between text-xs font-bold">
                        <span className="text-slate-400">Wait: {cpuResults.fcfs.avgWaitingTime.toFixed(1)}ms</span>
                        <span className="text-slate-400">TAT: {cpuResults.fcfs.avgTurnaroundTime.toFixed(1)}ms</span>
                      </div>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                      <h4 className="font-bold text-slate-800 mb-4">SJF (Non-Preemptive)</h4>
                      <GanttChart items={cpuResults.sjf.ganttChart} />
                      <div className="mt-4 flex justify-between text-xs font-bold">
                        <span className="text-slate-400">Wait: {cpuResults.sjf.avgWaitingTime.toFixed(1)}ms</span>
                        <span className="text-slate-400">TAT: {cpuResults.sjf.avgTurnaroundTime.toFixed(1)}ms</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeModule === 'memory' && (
            <motion.div 
              key="memory"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-6xl mx-auto"
            >
              <div className="mb-8">
                <h2 className="text-3xl font-black text-slate-800 mb-2">Memory Management</h2>
                <p className="text-slate-500">Page replacement simulation and fault analysis.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                <div className="lg:col-span-1 space-y-6">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <h3 className="font-bold text-slate-800 mb-6">Config</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Frame Capacity</label>
                        <input 
                          type="number" 
                          value={frameCapacity} 
                          onChange={e => setFrameCapacity(Math.max(1, Number(e.target.value)))}
                          className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Page References</label>
                        <textarea 
                          value={pageRefs.join(', ')}
                          onChange={e => {
                            const val = e.target.value.split(',').map(v => parseInt(v.trim())).filter(v => !isNaN(v));
                            setPageRefs(val);
                          }}
                          className="w-full h-32 px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none resize-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-3 space-y-8">
                  <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-8">
                      <h3 className="text-xl font-black text-slate-800">LRU (Least Recently Used)</h3>
                      <div className="flex gap-6">
                        <div className="text-center">
                          <div className="text-[10px] font-bold text-slate-400 uppercase">Faults</div>
                          <div className="text-2xl font-black text-red-500">{memResults.lru.pageFaults}</div>
                        </div>
                        <div className="text-center">
                          <div className="text-[10px] font-bold text-slate-400 uppercase">Hits</div>
                          <div className="text-2xl font-black text-emerald-500">{memResults.lru.hits}</div>
                        </div>
                      </div>
                    </div>
                    <FrameGrid pages={pageRefs} frames={memResults.lru.frames} />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                      <h4 className="font-bold text-slate-800 mb-4">FIFO Analysis</h4>
                      <div className="text-xs text-slate-500 mb-4">Total Faults: <span className="font-bold text-red-500">{memResults.fifo.pageFaults}</span></div>
                      <FrameGrid pages={pageRefs.slice(0, 8)} frames={memResults.fifo.frames.slice(0, 8)} />
                    </div >
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                      <h4 className="font-bold text-slate-800 mb-4">Optimal Analysis</h4>
                      <div className="text-xs text-slate-500 mb-4">Total Faults: <span className="font-bold text-emerald-500">{memResults.optimal.pageFaults}</span></div>
                      <FrameGrid pages={pageRefs.slice(0, 8)} frames={memResults.optimal.frames.slice(0, 8)} />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeModule === 'disk' && (
            <motion.div 
              key="disk"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-6xl mx-auto"
            >
              <div className="mb-8">
                <h2 className="text-3xl font-black text-slate-800 mb-2">Disk Scheduling</h2>
                <p className="text-slate-500">I/O optimization and seek time minimization.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                <div className="lg:col-span-1 space-y-6">
                  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                    <h3 className="font-bold text-slate-800 mb-6">Drive State</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Initial Head Position</label>
                        <input 
                          type="number" 
                          value={diskHead} 
                          onChange={e => setDiskHead(Number(e.target.value))}
                          className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Disk Size (Cylinders)</label>
                        <input 
                          type="number" 
                          value={diskSize} 
                          onChange={e => setDiskSize(Number(e.target.value))}
                          className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Request Queue</label>
                        <textarea 
                          value={diskRequests.join(', ')}
                          onChange={e => {
                            const val = e.target.value.split(',').map(v => parseInt(v.trim())).filter(v => !isNaN(v));
                            setDiskRequests(val);
                          }}
                          className="w-full h-32 px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none resize-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-3 space-y-8">
                  <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-8">
                      <h3 className="text-xl font-black text-slate-800">SSTF (Shortest Seek Time First)</h3>
                      <div className="text-right">
                        <div className="text-[10px] font-bold text-slate-400 uppercase">Total Seek Time</div>
                        <div className="text-2xl font-black text-indigo-600">{diskResults.sstf.totalSeekTime} <span className="text-xs font-normal text-slate-400">cylinders</span></div>
                      </div>
                    </div>
                    <DiskSeekMap sequence={diskResults.sstf.sequence} diskSize={diskSize} />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                      <h4 className="font-bold text-slate-800 mb-4">SCAN (Elevator)</h4>
                      <div className="text-xs text-slate-500 mb-4">Total Seek: <span className="font-bold text-indigo-600">{diskResults.scan.totalSeekTime}</span></div>
                      <DiskSeekMap sequence={diskResults.scan.sequence} diskSize={diskSize} />
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
                      <h4 className="font-bold text-slate-800 mb-4">FCFS Analysis</h4>
                      <div className="text-xs text-slate-500 mb-4">Total Seek: <span className="font-bold text-indigo-600">{diskResults.fcfs.totalSeekTime}</span></div>
                      <DiskSeekMap sequence={diskResults.fcfs.sequence} diskSize={diskSize} />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
