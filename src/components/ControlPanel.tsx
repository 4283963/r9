import { useState, useMemo } from 'react'
import { Send, Flame, Snowflake, Activity, Package, Boxes, Clock, Zap } from 'lucide-react'
import { useWarehouse } from '@/stores/warehouse'
import { heatColor } from '@/utils/colors'
import type { Shelf } from '@shared/types'

export default function ControlPanel() {
  const shelves = useWarehouse((s) => s.shelves)
  const slots = useWarehouse((s) => s.slots)
  const tasks = useWarehouse((s) => s.tasks)
  const logs = useWarehouse((s) => s.logs)
  const records = useWarehouse((s) => s.records)
  const heatMode = useWarehouse((s) => s.heatMode)
  const setHeatMode = useWarehouse((s) => s.setHeatMode)
  const log = useWarehouse((s) => s.log)
  const selectedSlotId = useWarehouse((s) => s.selectedSlotId)
  const selectedSlot = useMemo(
    () => slots.find((s) => s.id === selectedSlotId),
    [slots, selectedSlotId],
  )

  const [shelfId, setShelfId] = useState<string>('')
  const [row, setRow] = useState<number>(0)
  const [col, setCol] = useState<number>(0)
  const [level, setLevel] = useState<number>(0)
  const [type, setType] = useState<'inbound' | 'outbound'>('outbound')
  const [loading, setLoading] = useState(false)

  const currentShelf = shelves.find((s) => s.id === (shelfId || shelves[0]?.id))

  const occupied = slots.filter((s) => s.occupied).length
  const todayRecords = records.filter(
    (r) => new Date(r.createdAt).toDateString() === new Date().toDateString(),
  ).length
  const maxHeat = slots.reduce((m, s) => Math.max(m, s.heatCount), 0)
  const topSlots = [...slots].sort((a, b) => b.heatCount - a.heatCount).slice(0, 5)

  const submit = async () => {
    if (!currentShelf) return
    setLoading(true)
    try {
      await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shelfId: currentShelf.id, row, col, level, type }),
      })
      log(`${type === 'outbound' ? '出库' : '入库'}任务已派发`, 'success')
    } catch (e) {
      log('任务派发失败', 'warn')
    } finally {
      setLoading(false)
    }
  }

  return (
    <aside className="flex flex-col gap-4 w-[360px] h-full bg-slate-950/60 backdrop-blur-xl border-l border-cyan-500/20 p-4 overflow-y-auto">
      <header className="flex items-center gap-2 pb-2 border-b border-slate-800">
        <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
        <h2 className="text-cyan-300 font-semibold tracking-wider text-sm">实时调度面板</h2>
      </header>

      <section className="grid grid-cols-2 gap-2">
        <StatCard icon={<Boxes className="w-4 h-4" />} label="总库位" value={slots.length} color="cyan" />
        <StatCard icon={<Package className="w-4 h-4" />} label="占用" value={occupied} color="amber" />
        <StatCard icon={<Activity className="w-4 h-4" />} label="今日流水" value={todayRecords} color="emerald" />
        <StatCard icon={<Clock className="w-4 h-4" />} label="进行中" value={tasks.filter((t) => t.status !== 'done').length} color="rose" />
      </section>

      <section className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
        <h3 className="text-xs uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1">
          <Zap className="w-3 h-3" /> 派发任务
        </h3>
        <div className="flex flex-col gap-2 text-sm">
          <Field label="货架">
            <select
              className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-200"
              value={shelfId || shelves[0]?.id || ''}
              onChange={(e) => setShelfId(e.target.value)}
            >
              {shelves.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </Field>
          <div className="grid grid-cols-3 gap-2">
            <NumField label="行" value={row} setValue={setRow} max={(currentShelf?.rows ?? 1) - 1} />
            <NumField label="列" value={col} setValue={setCol} max={(currentShelf?.columns ?? 1) - 1} />
            <NumField label="层" value={level} setValue={setLevel} max={(currentShelf?.levels ?? 1) - 1} />
          </div>
          <div className="flex gap-1">
            <button
              className={`flex-1 py-1 rounded text-xs border ${type === 'outbound' ? 'bg-rose-500/30 border-rose-400 text-rose-200' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
              onClick={() => setType('outbound')}
            >出库</button>
            <button
              className={`flex-1 py-1 rounded text-xs border ${type === 'inbound' ? 'bg-emerald-500/30 border-emerald-400 text-emerald-200' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
              onClick={() => setType('inbound')}
            >入库</button>
          </div>
          <button
            onClick={submit}
            disabled={loading}
            className="mt-1 flex items-center justify-center gap-1 bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 text-slate-900 font-semibold py-1.5 rounded text-sm shadow-lg shadow-cyan-500/20 transition"
          >
            <Send className="w-3 h-3" /> 派发
          </button>
        </div>
      </section>

      {selectedSlot && (
        <section className="rounded-lg border border-amber-500/40 bg-amber-500/5 p-3">
          <h3 className="text-xs uppercase tracking-wider text-amber-300 mb-2">选中货位</h3>
          <div className="text-xs space-y-1 text-slate-200 font-mono">
            <div>位置: R{selectedSlot.row} C{selectedSlot.col} L{selectedSlot.level}</div>
            <div>状态: {selectedSlot.occupied ? <span className="text-emerald-400">有货</span> : <span className="text-slate-500">空置</span>}</div>
            <div>SKU: {selectedSlot.sku ?? '—'}</div>
            <div>热度: <span className="text-amber-400">{selectedSlot.heatCount}</span></div>
          </div>
        </section>
      )}

      <section className="rounded-lg border border-slate-800 bg-slate-900/60 p-3">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1">
            <Flame className="w-3 h-3" /> 货位热度
          </h3>
          <label className="flex items-center gap-1 text-xs text-slate-400 cursor-pointer">
            <input type="checkbox" checked={heatMode} onChange={(e) => setHeatMode(e.target.checked)} />
            开启
          </label>
        </div>
        <div className="h-2 rounded-full" style={{ background: 'linear-gradient(to right, #3b82f6, #eab308, #ef4444)' }} />
        <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
          <span className="flex items-center gap-1"><Snowflake className="w-3 h-3 text-blue-400" /> 冷</span>
          <span>中</span>
          <span className="flex items-center gap-1 text-rose-400"><Flame className="w-3 h-3" /> 热</span>
        </div>
        <div className="mt-2 space-y-1">
          {topSlots.map((s) => (
            <div key={s.id} className="flex items-center justify-between text-xs font-mono">
              <span className="text-slate-300">R{s.row}C{s.col}L{s.level}</span>
              <div className="flex items-center gap-2">
                <div className="w-16 h-1.5 rounded bg-slate-800 overflow-hidden">
                  <div className="h-full" style={{ width: `${(s.heatCount / Math.max(1, maxHeat)) * 100}%`, background: heatColor(s.heatCount, maxHeat) }} />
                </div>
                <span className="text-slate-400 w-6 text-right">{s.heatCount}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 flex-1 min-h-[140px]">
        <h3 className="text-xs uppercase tracking-wider text-slate-400 mb-2">事件日志</h3>
        <div className="space-y-1 text-[11px] font-mono max-h-48 overflow-y-auto">
          {logs.length === 0 && <div className="text-slate-600">暂无事件</div>}
          {logs.map((l) => (
            <div key={l.id} className="flex gap-2">
              <span className="text-slate-600">{l.time}</span>
              <span className={
                l.type === 'success' ? 'text-emerald-400' :
                l.type === 'warn' ? 'text-rose-400' :
                'text-slate-300'
              }>{l.text}</span>
            </div>
          ))}
        </div>
      </section>
    </aside>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[10px] uppercase tracking-wider text-slate-500">{label}</span>
      {children}
    </label>
  )
}

function NumField({ label, value, setValue, max }: { label: string; value: number; setValue: (n: number) => void; max: number }) {
  return (
    <Field label={label}>
      <input
        type="number"
        min={0}
        max={max}
        value={value}
        onChange={(e) => setValue(Math.max(0, Math.min(max, Number(e.target.value))))}
        className="bg-slate-800 border border-slate-700 rounded px-2 py-1 text-slate-200 w-full"
      />
    </Field>
  )
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: 'cyan' | 'amber' | 'emerald' | 'rose' }) {
  const colorMap = {
    cyan: 'from-cyan-500/20 border-cyan-500/40 text-cyan-300',
    amber: 'from-amber-500/20 border-amber-500/40 text-amber-300',
    emerald: 'from-emerald-500/20 border-emerald-500/40 text-emerald-300',
    rose: 'from-rose-500/20 border-rose-500/40 text-rose-300',
  }
  return (
    <div className={`rounded-lg border bg-gradient-to-br ${colorMap[color]} to-slate-900/10 p-2`}>
      <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider opacity-80">{icon}{label}</div>
      <div className="text-lg font-mono font-bold">{value}</div>
    </div>
  )
}
