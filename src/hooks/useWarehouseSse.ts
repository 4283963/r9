import { useEffect, useRef } from 'react'
import { useWarehouse } from '@/stores/warehouse'
import { enqueueAnim } from '@/components/three/StackerCrane'

type SseEnvelope = {
  event:
    | 'connected'
    | 'task.created'
    | 'task.updated'
    | 'slot.updated'
    | 'record.created'
    | 'shelf.updated'
  data: any
}

export default function useWarehouseSse() {
  const addTask = useWarehouse((s) => s.addTask)
  const updateTask = useWarehouse((s) => s.updateTask)
  const updateSlot = useWarehouse((s) => s.updateSlot)
  const addRecord = useWarehouse((s) => s.addRecord)
  const log = useWarehouse((s) => s.log)
  const shelves = useWarehouse((s) => s.shelves)
  const slots = useWarehouse((s) => s.slots)
  const startedRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    const es = new EventSource('/api/tasks/stream')
    es.onmessage = (e) => {
      try {
        const msg: SseEnvelope = JSON.parse(e.data)
        if (msg.event === 'task.created') {
          const task = msg.data
          addTask(task)
          log(`任务派发：${task.type} → R${task.row} C${task.col} L${task.level}`, 'info')
        } else if (msg.event === 'task.updated') {
          const task = msg.data
          updateTask(task)
          if (task.status === 'running') {
            log(`任务执行中 #${task.id.slice(-4)}`, 'info')
          } else if (task.status === 'done') {
            log(`任务完成 #${task.id.slice(-4)}`, 'success')
          }
        } else if (msg.event === 'slot.updated') {
          updateSlot(msg.data)
        } else if (msg.event === 'record.created') {
          addRecord(msg.data)
        }
      } catch {}
    }
    return () => es.close()
  }, [addTask, updateTask, updateSlot, addRecord, log])

  useEffect(() => {
    if (!shelves.length || !slots.length) return
    const tasks = useWarehouse.getState().tasks
    for (const task of tasks) {
      if (startedRef.current.has(task.id)) continue
      if (task.status === 'done' || task.status === 'failed') {
        startedRef.current.add(task.id)
        continue
      }
      const shelf = shelves.find((s) => s.id === task.shelfId)
      if (!shelf) continue
      const slot = slots.find(
        (sl) =>
          sl.shelfId === task.shelfId &&
          sl.row === task.row &&
          sl.col === task.col &&
          sl.level === task.level,
      )
      if (!slot) continue
      const origin = { x: -6, y: 0, z: 0 }
      const target = slotWorldPosition(shelf, slot)
      startedRef.current.add(task.id)
      enqueueAnim(task.id, slot.id, origin, target)
      useWarehouse.getState().startPick({
        taskId: task.id,
        slotId: slot.id,
        phase: 'move-x',
        startAt: performance.now(),
        target,
        origin,
        stackerPos: origin,
      })
    }
  }, [shelves, slots])
}

export function slotWorldPosition(shelf: { position: { x: number; z: number } }, slot: { col: number; level: number; row: number }) {
  const step = 1.3
  const x = shelf.position.x - 4.5 + slot.col * step
  const y = 0.6 + slot.level * step
  const z = shelf.position.z - 0.5 + slot.row * step
  return { x, y, z }
}
