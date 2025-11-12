
import React, { useMemo, useState, useEffect } from 'react'
import { Node, CostMatrix, Tour, Algorithm } from './types'
import { nearestNeighbor } from './algorithms/nn'
import { twoOptDirected } from './algorithms/twoopt'
import { threeOptDirected } from './algorithms/threeopt'
import { simulatedAnnealing } from './algorithms/sa'
import { antColony } from './algorithms/aco'
import { genAsymmetricCosts, tourCost } from './cost'
import CanvasGraph from './CanvasGraph'
import { makeMercator } from './map'

const WIDTH = 1100, HEIGHT = 650

function genNodes(n=24): Node[] {
  return Array.from({length:n}, (_,i)=>({id:i, x:50+Math.random()*(WIDTH-100), y:50+Math.random()*(HEIGHT-100)}))
}

type Preset = 'Random' | 'Grid' | 'Two clusters' | 'Ring' | 'Spiral' | 'Outlier'
function genPreset(p: Preset, n: number): Node[] {
  const nodes: Node[] = []
  if (p === 'Random') return genNodes(n)
  if (p === 'Grid') {
    const cols = Math.ceil(Math.sqrt(n)), rows = Math.ceil(n/cols)
    const pad = 60
    for (let r=0; r<rows; r++) {
      for (let c=0; c<cols; c++) {
        if (nodes.length >= n) break
        const x = pad + c*((WIDTH-2*pad)/(cols-1||1))
        const y = pad + r*((HEIGHT-2*pad)/(rows-1||1))
        nodes.push({id:nodes.length, x, y})
      }
    }
    return nodes
  }
  if (p === 'Two clusters') {
    const n1 = Math.floor(n*0.6), n2 = n-n1
    const cx1=WIDTH*0.35, cy1=HEIGHT*0.45, cx2=WIDTH*0.7, cy2=HEIGHT*0.55
    const spread1=70, spread2=60
    for (let i=0;i<n1;i++) nodes.push({id:nodes.length, x:cx1+ (Math.random()-0.5)*spread1, y:cy1+ (Math.random()-0.5)*spread1})
    for (let i=0;i<n2;i++) nodes.push({id:nodes.length, x:cx2+ (Math.random()-0.5)*spread2, y:cy2+ (Math.random()-0.5)*spread2})
    return nodes
  }
  if (p === 'Ring') {
    const cx=WIDTH/2, cy=HEIGHT/2, R=Math.min(WIDTH,HEIGHT)*0.35
    for (let i=0;i<n;i++) {
      const a = (i/n)*Math.PI*2
      nodes.push({id:i, x:cx + R*Math.cos(a), y:cy + R*Math.sin(a)})
    }
    return nodes
  }
  if (p === 'Spiral') {
    const cx=WIDTH/2, cy=HEIGHT/2
    const turns = 2.5, Rmax=Math.min(WIDTH,HEIGHT)*0.4
    for (let i=0;i<n;i++) {
      const t = i/(n-1||1)
      const a = t*turns*2*Math.PI
      const R = 20 + t*Rmax
      nodes.push({id:i, x:cx + R*Math.cos(a), y:cy + R*Math.sin(a)})
    }
    return nodes
  }
  if (p === 'Outlier') {
    const base = genNodes(Math.max(4, n-1))
    const outx = WIDTH-40, outy = 40
    const all = base.map((p,i)=>({...p, id:i}))
    all.push({id:all.length, x:outx, y:outy})
    return all
  }
  return genNodes(n)
}

export default function App() {
  const [nodes, setNodes] = useState<Node[]>(()=>genNodes(28))
  const [wind, setWind] = useState(0.35)
  const [algo, setAlgo] = useState<Algorithm>('2OPT')
  const [steps, setSteps] = useState(10000)
  const [useMap, setUseMap] = useState(false) // map off by default
  const [mapPaths, setMapPaths] = useState<string[] | undefined>(undefined)
  const [preset, setPreset] = useState<Preset>('Random')

  const [runtimeMs, setRuntimeMs] = useState(0)
  const [runs, setRuns] = useState<number[]>([])

  function resize(newN: number) {
    if (!Number.isFinite(newN) || newN < 1) return
    setNodes(prev => {
      const next = prev.slice(0, newN)
      while (next.length < newN) {
        next.push({
          id: next.length,
          x: 50 + Math.random() * (WIDTH - 100),
          y: 50 + Math.random() * (HEIGHT - 100),
        })
      }
      return next.map((p, i) => ({ ...p, id: i }))
    })
  }

  function randomize() { setNodes(genNodes(nodes.length)) }
  function applyPreset(p: Preset) {
    setPreset(p)
    setNodes(genPreset(p, nodes.length))
  }

  const C: CostMatrix = useMemo(()=>genAsymmetricCosts(nodes, wind), [nodes, wind])
  const seed: Tour = useMemo(()=>nearestNeighbor(C, 0), [C])

  const result: Tour = useMemo(()=>{
    const t0 = performance.now()
    let out: Tour
    if (algo==='NN') out = seed
    else if (algo==='2OPT') out = twoOptDirected(C, seed)
    else if (algo==='3OPT') out = threeOptDirected(C, seed)
    else if (algo==='SA') out = simulatedAnnealing(C, seed, steps)
    else if (algo==='ACO') out = antColony(C, 50, 15)
    else out = seed
    const dt = performance.now() - t0
    setRuntimeMs(dt)
    setRuns(prev => [dt, ...prev].slice(0, 20))
    return out
  }, [C, seed, algo, steps])

  const costSeed = tourCost(C, seed), costBest = tourCost(C, result)

  useEffect(()=>{
    if (!useMap) { setMapPaths(undefined); return }
    fetch('/middle-east.geojson')
      .then(r=>r.text())
      .then(txt=>{
        let data:any
        try { data = JSON.parse(txt) } catch { throw new Error('Not JSON') }
        const paths:string[] = []
        const proj = makeMercator(WIDTH, HEIGHT, 40, 30, 800)
        function ringToPath(ring: any[]) {
          let s = 'M '
          for (let i=0;i<ring.length;i++) {
            const [lon, lat] = ring[i]; const [x,y] = proj(lon, lat); s += `${x} ${y} L `
          }
          return s
        }
        function geomToPaths(g:any) {
          if (!g) return
          if (g.type === 'Polygon') { for (const ring of g.coordinates) paths.push(ringToPath(ring)) }
          else if (g.type === 'MultiPolygon') { for (const poly of g.coordinates) for (const ring of poly) paths.push(ringToPath(ring)) }
          else if (g.type === 'Feature') { geomToPaths(g.geometry) }
          else if (g.type === 'FeatureCollection') { for (const f of g.features) geomToPaths(f.geometry) }
          else if (Array.isArray(g) && Array.isArray(g[0])) { paths.push(ringToPath(g as any[])) }
        }
        geomToPaths(data)
        if (paths.length === 0) throw new Error('No polygons')
        setMapPaths(paths)
      }).catch(()=>setMapPaths(undefined))
  }, [useMap])

  function addNodeAt(x:number,y:number) {
    setNodes(prev => [...prev, { id: prev.length, x, y }])
  }

  return (
    <div className="container modern-ui">
      <header className="topbar">
        <div className="brand">ATSP Visualization Pro</div>
        <div className="subtitle">Directed TSP · Baselines + Presets</div>
      </header>

      <div className="layout">
        <div className="canvasWrap">
          <div className="canvas card">
            <CanvasGraph
              nodes={nodes}
              tour={result}
              width={WIDTH}
              height={HEIGHT}
              onClick={addNodeAt}
              onNodeMove={(id,x,y)=>setNodes(prev=>prev.map(p=>p.id===id?{...p,x,y}:p))}
              mapPaths={mapPaths}
            />
            <div className="mapAttribution">{useMap? "Using /public/middle-east.geojson" : ""}</div>
          </div>
        </div>

        <aside className="sidebar panel card">
          <div className="title">Controls</div>
          <div className="col">

            <label className="field">Preset
              <select value={preset} onChange={e=>applyPreset(e.target.value as Preset)}>
                <option>Random</option>
                <option>Grid</option>
                <option>Two clusters</option>
                <option>Ring</option>
                <option>Spiral</option>
                <option>Outlier</option>
              </select>
            </label>

            <label className="field">Algorithm
              <select value={algo} onChange={e=>setAlgo(e.target.value as Algorithm)}>
                <option>NN</option>
                <option>2OPT</option>
                <option>3OPT</option>
                <option>SA</option>
                <option>ACO</option>
              </select>
            </label>

            <div className="grid2">
              <label className="field">Nodes
                <input type="number" min={4} max={400} value={nodes.length} onChange={e=>resize(parseInt(e.target.value||'0',10))} />
              </label>
              <label className="field">Wind
                <input type="number" step={0.05} min={-2} max={2} value={wind} onChange={e=>setWind(parseFloat(e.target.value || '0'))} />
              </label>
            </div>

            {algo==='SA' && (
              <label className="field">SA steps
                <input type="number" min={100} max={2000000} value={steps} onChange={e=>setSteps(parseInt(e.target.value || '1000',10))} />
              </label>
            )}

            <div className="row buttons">
              <button className="btn" onClick={()=>randomize()}>Randomize</button>
              <button className="btn primary" onClick={()=>setNodes(nodes.slice())}>Re‑solve</button>
            </div>

            <label className="toggle">
              <input type="checkbox" checked={useMap} onChange={e=>setUseMap(e.target.checked)} />
              <span>Middle East map</span>
            </label>

            <div className="metrics">
              <div className="title small">Performance</div>
              <div className="statsRow">
                <div><div className="statLabel">Runtime</div><div className="statVal">{runtimeMs.toFixed(2)} ms</div></div>
                <div><div className="statLabel">Seed cost</div><div className="statVal">{costSeed.toFixed(1)}</div></div>
                <div><div className="statLabel">Best cost</div><div className="statVal">{costBest.toFixed(1)}</div></div>
              </div>
              {runs.length>0 && (
                <div className="metricsList">
                  <div className="subtitle">Recent runs (ms)</div>
                  <ul>{runs.slice(0,10).map((r,i)=>(<li key={i}>{r.toFixed(2)}</li>))}</ul>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
; // ---- SAFE FALLBACKS (appended once) ----
try { /* no-op, placeholder so file ends cleanly */ } catch {}
