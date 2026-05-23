import { useEffect } from 'react'
import { useWarehouse } from '@/stores/warehouse'
import useWarehouseSse from '@/hooks/useWarehouseSse'
import WarehouseScene from '@/components/three/WarehouseScene'
import ControlPanel from '@/components/ControlPanel'
import { Box, LayoutDashboard, Database, Settings } from 'lucide-react'
import { NavLink } from 'react-router-dom'

export default function Home() {
  const setShelves = useWarehouse((s) => s.setShelves)
  const setSlots = useWarehouse((s) => s.setSlots)
  useWarehouseSse()

  useEffect(() => {
    let cancelled = false
    async function load() {
      const [shelves, slotsRes] = await Promise.all([
        fetch('/api/shelves').then((r) => r.json()),
        Promise.resolve(),
      ])
      if (cancelled) return
      setShelves(shelves)
      const allSlots: any[] = []
      for (const s of shelves) {
        const list = await fetch(`/api/shelves/${s.id}/slots`).then((r) => r.json())
        allSlots.push(...list)
      }
      setSlots(allSlots)
    }
    load()
    return () => { cancelled = true }
  }, [setShelves, setSlots])

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-100">
      <TopBar />
      <div className="flex flex-1 min-h-0">
        <main className="flex-1 relative">
          <div className="absolute inset-0">
            <WarehouseScene />
          </div>
          <div className="absolute top-4 left-4 pointer-events-none">
            <div className="text-xs font-mono text-cyan-400/60">WAREHOUSE · 3D · LIVE</div>
            <div className="text-lg font-bold bg-gradient-to-r from-cyan-300 to-amber-300 bg-clip-text text-transparent">自动化物流仓库</div>
          </div>
          <div className="absolute bottom-4 left-4 text-[10px] font-mono text-slate-600 pointer-events-none">
            左键旋转 · 滚轮缩放 · 右键平移
          </div>
        </main>
        <ControlPanel />
      </div>
    </div>
  )
}

function TopBar() {
  return (
    <nav className="flex items-center justify-between px-6 h-12 border-b border-slate-800 bg-slate-950/80 backdrop-blur">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-md bg-gradient-to-br from-cyan-400 to-amber-400 flex items-center justify-center">
          <Box className="w-4 h-4 text-slate-950" />
        </div>
        <div className="text-sm font-semibold tracking-wide">Smart Warehouse · 智慧物流可视化平台</div>
      </div>
      <div className="flex items-center gap-1 text-sm">
        <NavLink to="/" className={({ isActive }) => `px-3 py-1.5 rounded flex items-center gap-1 ${isActive ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:bg-slate-800'}`}>
          <LayoutDashboard className="w-4 h-4" /> 3D 看板
        </NavLink>
        <NavLink to="/data" className={({ isActive }) => `px-3 py-1.5 rounded flex items-center gap-1 ${isActive ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:bg-slate-800'}`}>
          <Database className="w-4 h-4" /> 数据管理
        </NavLink>
        <button className="px-3 py-1.5 rounded text-slate-400 hover:bg-slate-800 flex items-center gap-1">
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </nav>
  )
}
