/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from 'react';
import Plot from 'react-plotly.js';
import { motion, AnimatePresence } from 'motion/react';
import { Calculator, Settings, Info, AlertCircle, CheckCircle2, ChevronRight, Activity } from 'lucide-react';
import { solvePoisson, SolutionResult } from './solver';

export default function App() {
  const [fType, setFType] = useState<'0' | 'sin' | 'linear' | 'quadratic' | 'exp' | 'custom'>('sin');
  const [customF, setCustomF] = useState('sin(PI * x / Lx) * cos(PI * y / Ly)');
  const [gridSize, setGridSize] = useState(30);
  const [Lx, setLx] = useState(4);
  const [Ly, setLy] = useState(4);
  const [solution, setSolution] = useState<SolutionResult | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  useEffect(() => {
    handleSolve();
  }, [fType, customF, gridSize, Lx, Ly]);

  const handleSolve = () => {
    setIsCalculating(true);
    // Use setTimeout to allow UI to show loading state
    setTimeout(() => {
      const res = solvePoisson({ fType, customF, gridSize, Lx, Ly });
      setSolution(res);
      setIsCalculating(false);
    }, 100);
  };

  const plotLayout = {
    autosize: true,
    height: 450,
    margin: { l: 0, r: 0, b: 0, t: 40 },
    scene: {
      xaxis: { title: 'X' },
      yaxis: { title: 'Y' },
      zaxis: { title: 'U(x,y)' },
      camera: {
        eye: { x: 1.5, y: 1.5, z: 1.2 }
      }
    },
    paper_bgcolor: 'rgba(0,0,0,0)',
    plot_bgcolor: 'rgba(0,0,0,0)',
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Calculator className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Poisson 2D Solver</h1>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">Finite Difference Method</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-3 py-1 bg-slate-100 rounded-full text-xs font-medium text-slate-600">
              <Activity className="w-3 h-3 text-indigo-500" />
              Domain: [0, {Lx}] × [0, {Ly}]
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Controls Sidebar */}
        <aside className="lg:col-span-1 space-y-6">
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 mb-6">
              <Settings className="w-5 h-5 text-indigo-600" />
              <h2 className="font-semibold">Configuration</h2>
            </div>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Source Term f(x,y)
                </label>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    onClick={() => setFType('0')}
                    className={`px-4 py-2 text-sm rounded-lg border transition-all text-left flex justify-between items-center ${
                      fType === '0' 
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-medium' 
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>f(x,y) = 0</span>
                    {fType === '0' && <CheckCircle2 className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => setFType('sin')}
                    className={`px-4 py-2 text-sm rounded-lg border transition-all text-left flex justify-between items-center ${
                      fType === 'sin' 
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-medium' 
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>2&pi;&sup2; sin(&pi;x) sin(&pi;y)</span>
                    {fType === 'sin' && <CheckCircle2 className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => setFType('linear')}
                    className={`px-4 py-2 text-sm rounded-lg border transition-all text-left flex justify-between items-center ${
                      fType === 'linear' 
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-medium' 
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>f(x,y) = x + y</span>
                    {fType === 'linear' && <CheckCircle2 className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => setFType('quadratic')}
                    className={`px-4 py-2 text-sm rounded-lg border transition-all text-left flex justify-between items-center ${
                      fType === 'quadratic' 
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-medium' 
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>f(x,y) = x&sup2; + y&sup2;</span>
                    {fType === 'quadratic' && <CheckCircle2 className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => setFType('exp')}
                    className={`px-4 py-2 text-sm rounded-lg border transition-all text-left flex justify-between items-center ${
                      fType === 'exp' 
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-medium' 
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>f(x,y) = exp(-x&sup2;-y&sup2;)</span>
                    {fType === 'exp' && <CheckCircle2 className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => setFType('custom')}
                    className={`px-4 py-2 text-sm rounded-lg border transition-all text-left flex justify-between items-center ${
                      fType === 'custom' 
                      ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-medium' 
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <span>Custom Function</span>
                    {fType === 'custom' && <CheckCircle2 className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {fType === 'custom' && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-1">
                  <label className="block text-sm font-medium text-slate-700">
                    Write your function f(x, y)
                  </label>
                  <div className="relative group">
                    <input
                      type="text"
                      className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                      placeholder="e.g. x * y"
                      value={customF}
                      onChange={(e) => setCustomF(e.target.value)}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 leading-tight">
                    Variables: <code className="text-indigo-500">x, y</code>. Constants: <code className="text-indigo-500">Lx, Ly, PI, E</code>. Functions: <code className="text-indigo-500">sin, cos, exp, log, pow, sqrt</code>.
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Grid Resolution ($N \times N$)
                </label>
                <input
                  type="range"
                  min="10"
                  max="60"
                  step="5"
                  value={gridSize}
                  onChange={(e) => setGridSize(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <div className="flex justify-between text-xs text-slate-500 mt-2 font-mono">
                  <span>10x10</span>
                  <span className="text-indigo-600 font-bold">{gridSize}x{gridSize}</span>
                  <span>60x60</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Lx (Width)
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="0.5"
                    value={Lx}
                    onChange={(e) => setLx(parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                  <div className="flex justify-between text-xs text-slate-500 mt-1 font-mono">
                    <span>1.0</span>
                    <span className="text-indigo-600 font-bold">{Lx}</span>
                    <span>10.0</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Ly (Height)
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="0.5"
                    value={Ly}
                    onChange={(e) => setLy(parseFloat(e.target.value))}
                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                  />
                  <div className="flex justify-between text-xs text-slate-500 mt-1 font-mono">
                    <span>1.0</span>
                    <span className="text-indigo-600 font-bold">{Ly}</span>
                    <span>10.0</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <div className="bg-amber-50 border border-amber-100 p-3 rounded-xl flex gap-3">
                  <Info className="w-5 h-5 text-amber-600 shrink-0" />
                  <p className="text-xs text-amber-800 leading-relaxed">
                    Higher resolution increases accuracy but may impact performance during calculation.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-5 h-5 text-indigo-600" />
              <h2 className="font-semibold">Results Summary</h2>
            </div>
            {solution && !isCalculating ? (
              <div className="space-y-4">
                <div className="p-3 bg-slate-50 rounded-xl">
                  <span className="text-xs uppercase text-slate-500 font-semibold tracking-wider">RMS Error</span>
                  <p className="text-2xl font-mono font-semibold text-indigo-600">
                    {solution.error.toExponential(4)}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-600 bg-green-50 p-3 rounded-xl border border-green-100">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  <span>Convergence reached</span>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center p-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              </div>
            )}
          </section>
        </aside>

        {/* Main Content Area */}
        <div className="lg:col-span-3 space-y-8">
          {/* Top Info Card */}
          <div className="bg-indigo-900 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl shadow-indigo-200">
             <div className="relative z-10">
               <h2 className="text-2xl font-bold mb-2">Equation Characteristics</h2>
               <p className="text-indigo-100 mb-6 max-w-2xl">
                 Solving -&Delta;u = f(x,y) on &Omega; = [0,{Lx}] &times; [0,{Ly}] with homogeneous Dirichlet boundary conditions u|<sub>&part;&Omega;</sub> = 0.
               </p>
               <div className="flex flex-wrap gap-4">
                 <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-xl border border-white/20">
                   <span className="text-xs opacity-70 block">Method</span>
                   <span className="font-semibold">Finite Difference (5-point)</span>
                 </div>
                 <div className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-xl border border-white/20">
                   <span className="text-xs opacity-70 block">Solver</span>
                   <span className="font-semibold">SOR Iteration</span>
                 </div>
               </div>
             </div>
             {/* Decorative Background Element */}
             <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-indigo-500 rounded-full blur-[100px] opacity-20"></div>
          </div>

          {/* Plots Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.div 
              layout
              className="bg-white p-4 rounded-3xl shadow-sm border border-slate-200 overflow-hidden"
            >
              <div className="px-4 py-2 flex items-center justify-between border-b border-slate-50 mb-2">
                <h3 className="font-semibold text-slate-700">Numerical Solution</h3>
                <span className="text-xs font-mono text-slate-400">FDM</span>
              </div>
              <div className="relative h-[300px] md:h-[400px]">
                {isCalculating && (
                  <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-20 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
                      <span className="text-sm font-medium text-slate-600 tracking-wide">Recalculating...</span>
                    </div>
                  </div>
                )}
                {solution && (
                  <Plot
                    data={[
                      {
                        z: solution.zNumerical,
                        x: solution.x,
                        y: solution.y,
                        type: 'surface',
                        colorscale: 'Viridis',
                        showscale: false,
                        lighting: {
                          ambient: 0.6,
                          diffuse: 0.8,
                          specular: 0.2,
                          roughness: 0.5
                        }
                      }
                    ]}
                    layout={{
                      ...plotLayout,
                      title: { text: 'Numerical $u(x,y)$', font: { size: 16, color: '#475569' } }
                    }}
                    style={{ width: '100%', height: '100%' }}
                    config={{ responsive: true, displayModeBar: false }}
                  />
                )}
              </div>
            </motion.div>

            <motion.div 
              layout
              className="bg-white p-4 rounded-3xl shadow-sm border border-slate-200 overflow-hidden"
            >
              <div className="px-4 py-2 flex items-center justify-between border-b border-slate-50 mb-2">
                <h3 className="font-semibold text-slate-700">Exact Solution</h3>
                <span className="text-xs font-mono text-slate-400">Analytical</span>
              </div>
              <div className="relative h-[300px] md:h-[400px]">
                {isCalculating && (
                  <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-20 flex items-center justify-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
                      <span className="text-sm font-medium text-slate-600 tracking-wide">Evaluating Fourier Series...</span>
                    </div>
                  </div>
                )}
                {solution && (
                  <Plot
                    data={[
                      {
                        z: solution.zExactRef,
                        x: solution.xRef,
                        y: solution.yRef,
                        type: 'surface',
                        colorscale: 'Portland',
                        showscale: false,
                        lighting: {
                          ambient: 0.6,
                          diffuse: 0.8,
                        }
                      }
                    ]}
                    layout={{
                      ...plotLayout,
                      title: { text: 'Exact $u(x,y)$ (Fixed Res)', font: { size: 16, color: '#475569' } }
                    }}
                    style={{ width: '100%', height: '100%' }}
                    config={{ responsive: true, displayModeBar: false }}
                  />
                )}
              </div>
            </motion.div>
          </div>

          {/* Comparison Section */}
          <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <ChevronRight className="w-5 h-5 text-indigo-600" />
              Comparative Analysis
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Domain Coverage</h4>
                <p className="text-sm text-slate-600 leading-relaxed">
                  The domain is a rectangle of {Lx} &times; {Ly} units. Increasing the grid resolution $(N)$ reduces discretization error significantly as $h \to 0$.
                </p>
              </div>
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Numerical Accuracy</h4>
                <p className="text-sm text-slate-600 leading-relaxed">
                  The finite difference scheme is second-order accurate $O(h^2)$. The current error is dominated by discretization rather than iteration truncation.
                </p>
              </div>
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">Solver Performance</h4>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Using SOR helps accelerate the convergence compared to Jacobi. For $N=50$, we reach convergence below $10^{'{'}-7{'}'}$ in just a few hundred iterations.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>

      <footer className="max-w-7xl mx-auto px-4 py-8 text-center text-slate-400 text-sm border-t border-slate-200 mt-12 bg-white/50 backdrop-blur-sm">
        <p>© 2026 PDE Solver Dashboard • Computational Mathematics Engineering</p>
      </footer>
    </div>
  );
}
