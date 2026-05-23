import { useEffect, useState } from 'react'
import { Package, Layers, ListOrdered, RefreshCw, Plus, Trash2 } from 'lucide-react'
import type { Shelf, Slot, Task, Record } from '@shared/types'

export default function DataPage() {
  const [tab, setTab] = useState<'shelves' | 'slots' | 'tasks' | 'records'>('shelves')
  const [shelves, setShelves] = useState<Shelf[]>([])
  const [slots, setSlots] = useState<Slot[]>([])
  const [tasks, setTasks] = useState<Task[]>([])
  const [records, setRecords] = useState<Record[]>([])

  const load = async () => {
    const [s, t, r] = await Promise.all([
      fetch('/api/shelves').then((x) => x.json()),
      fetch('/api/tasks').then((x) => x.json()),
      fetch('/api/records').then((x) => x.json()),
    ])
    setShelves(s)
    setTasks(t)
    setRecords(r)
    const all: Slot[] = []
    for (const sh of s) {
      const list = await fetch(`/api/shelves/${sh.id}/slots`).then((x) => x.json())
      all.push(...list)
    }
    setSlots(all)
  }

  useEffect(() => { load() }, [])

  return (
    <div className="flex flex-col h-screen bg-slate-950 text-slate-100">
      <div className="flex items-center justify-between px-6 h-12 border-b border-slate-800 bg-slate-950/80 backdrop-blur">
        <div className="text-sm font-semibold tracking-wide">数据管理</div>
        <button onClick={load} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300">
          <RefreshCw className="w-3 h-3" /> 刷新
        </button>
      </div>
      <div className="flex gap-1 px-4 pt-3 border-b border-slate-800 bg-slate-950">
        {[
          { id: 'shelves', icon: <Layers className="w-3 h-3" />, label: '货架' },
          { id: 'slots', icon: <Package className="w-3 h-3" />, label: '货位' },
          { id: 'tasks', icon: <ListOrdered className="w-3 h-3" />, label: '任务' },
          { id: 'records', icon: <ListOrdered className="w-3 h-3" />, label: '流水' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as any)}
            className={`flex items-center gap-1 px-3 py-2 text-xs rounded-t ${tab === t.id ? 'bg-slate-900 text-cyan-300 border-x border-t border-slate-800' : 'text-slate-500 hover:text-slate-300'}`}
          >
            {t.icon}{t.label}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-auto p-4">
        {tab === 'shelves' && <ShelfTable shelves={shelves} onDelete={async (id) => { await fetch(`/api/shelves/${id}`, { method: 'DELETE' }); load() }} />}
        {tab === 'slots' && <SlotTable slots={slots} />}
        {tab === 'tasks' && <TaskTable tasks={tasks} />}
        {tab === 'records' && <RecordTable records={records} />}
      </div>
    </div>
  )
}

function ShelfTable({ shelves, onDelete }: { shelves: Shelf[]; onDelete: (id: string) => void }) {
  return (
    <table className="w-full text-xs font-mono">
      <thead>
        <tr className="text-left text-slate-500 border-b border-slate-800">
          <th className="py-2 px-2">ID</th>
          <th className="py-2 px-2">名称</th>
          <th className="py-2 px-2">行</th>
          <th className="py-2 px-2">列</th>
          <th className="py-2 px-2">层</th>
          <th className="py-2 px-2">位置</th>
          <th className="py-2 px-2"></th>
        </tr>
      </thead>
      <tbody>
        {shelves.map((s) => (
          <tr key={s.id} className="border-b border-slate-900 hover:bg-slate-900/50">
            <td className="py-2 px-2 text-slate-400">{s.id}</td>
            <td className="py-2 px-2 text-cyan-300">{s.name}</td>
            <td className="py-2 px-2">{s.rows}</td>
            <td className="py-2 px-2">{s.columns}</td>
            <td className="py-2 px-2">{s.levels}</td>
            <td className="py-2 px-2">({s.position.x}, {s.position.z})</td>
            <td className="py-2 px-2"><button onClick={() => onDelete(s.id)} className="text-rose-400 hover:text-rose-300"><Trash2 className="w-3 h-3" /></button></td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function SlotTable({ slots }: { slots: Slot[] }) {
  return (
    <table className="w-full text-xs font-mono">
      <thead>
        <tr className="text-left text-slate-500 border-b border-slate-800">
          <th className="py-2 px-2">ID</th>
          <th className="py-2 px-2">货架</th>
          <th className="py-2 px-2">R/C/L</th>
          <th className="py-2 px-2">占用</th>
          <th className="py-2 px-2">SKU</th>
          <th className="py-2 px-2">热度</th>
        </tr>
      </thead>
      <tbody>
        {slots.slice(0, 200).map((s) => (
          <tr key={s.id} className="border-b border-slate-900 hover:bg-slate-900/50">
            <td className="py-1 px-2 text-slate-500">{s.id}</td>
            <td className="py-1 px-2">{s.shelfId}</td>
            <td className="py-1 px-2 text-cyan-300">{s.row}/{s.col}/{s.level}</td>
            <td className="py-1 px-2">{s.occupied ? <span className="text-emerald-400">●</span> : <span className="text-slate-600">○</span>}</td>
            <td className="py-1 px-2 text-amber-300">{s.sku ?? '—'}</td>
            <td className="py-1 px-2 text-amber-400">{s.heatCount}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function TaskTable({ tasks }: { tasks: Task[] }) {
  return (
    <table className="w-full text-xs font-mono">
      <thead>
        <tr className="text-left text-slate-500 border-b border-slate-800">
          <th className="py-2 px-2">ID</th>
          <th className="py-2 px-2">类型</th>
          <th className="py-2 px-2">目标</th>
          <th className="py-2 px-2">状态</th>
          <th className="py-2 px-2">创建时间</th>
        </tr>
      </thead>
      <tbody>
        {tasks.map((t) => (
          <tr key={t.id} className="border-b border-slate-900 hover:bg-slate-900/50">
            <td className="py-1 px-2 text-slate-500">{t.id.slice(-8)}</td>
            <td className="py-1 px-2">{t.type === 'outbound' ? <span className="text-rose-400">出库</span> : <span className="text-emerald-400">入库</span>}</td>
            <td className="py-1 px-2 text-cyan-300">R{t.row} C{t.col} L{t.level}</td>
            <td className="py-1 px-2">
              <span className={
                t.status === 'done' ? 'text-emerald-400' :
                t.status === 'running' ? 'text-amber-400' :
                t.status === 'failed' ? 'text-rose-400' : 'text-slate-400'
              }>{t.status}</span>
            </td>
            <td className="py-1 px-2 text-slate-500">{new Date(t.createdAt).toLocaleTimeString()}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function RecordTable({ records }: { records: Record[] }) {
  return (
    <table className="w-full text-xs font-mono">
      <thead>
        <tr className="text-left text-slate-500 border-b border-slate-800">
          <th className="py-2 px-2">ID</th>
          <th className="py-2 px-2">类型</th>
          <th className="py-2 px-2">货位</th>
          <th className="py-2 px-2">SKU</th>
          <th className="py-2 px-2">时间</th>
        </tr>
      </thead>
      <tbody>
        {records.map((r) => (
          <tr key={r.id} className="border-b border-slate-900 hover:bg-slate-900/50">
            <td className="py-1 px-2 text-slate-500">{r.id.slice(-8)}</td>
            <td className="py-1 px-2">{r.type === 'outbound' ? <span className="text-rose-400">出库</span> : <span className="text-emerald-400">入库</span>}</td>
            <td className="py-1 px-2 text-cyan-300">{r.slotId}</td>
            <td className="py-1 px-2 text-amber-300">{r.sku ?? '—'}</td>
            <td className="py-1 px-2 text-slate-500">{new Date(r.createdAt).toLocaleTimeString()}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
