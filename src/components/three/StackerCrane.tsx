import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useWarehouse } from '@/stores/warehouse'
import { easeInOutCubic, lerp3 } from '@/utils/colors'

export type Phase =
  | 'move-x'
  | 'move-z'
  | 'move-y'
  | 'return-y'
  | 'return-z'
  | 'return-x'

const PHASES: Phase[] = ['move-x', 'move-z', 'move-y', 'return-y', 'return-z', 'return-x']
const PHASE_DURATION = 1200

interface AnimState {
  taskId: string
  slotId: string
  phase: Phase
  phaseStart: number
  origin: { x: number; y: number; z: number }
  target: { x: number; y: number; z: number }
}

let currentAnim: AnimState | null = null
const animQueue: AnimState[] = []
const completedTasks = new Set<string>()

export function enqueueAnim(taskId: string, slotId: string, origin: { x: number; y: number; z: number }, target: { x: number; y: number; z: number }) {
  if (completedTasks.has(taskId)) return
  animQueue.push({
    taskId,
    slotId,
    phase: 'move-x',
    phaseStart: 0,
    origin,
    target,
  })
}

function nextPhase(state: AnimState): Phase | null {
  const idx = PHASES.indexOf(state.phase)
  if (idx >= PHASES.length - 1) return null
  return PHASES[idx + 1]
}

function phaseFromTo(state: AnimState): { from: { x: number; y: number; z: number }; to: { x: number; y: number; z: number } } {
  const { origin, target, phase } = state
  switch (phase) {
    case 'move-x':
      return { from: origin, to: { x: target.x, y: origin.y, z: origin.z } }
    case 'move-z':
      return { from: { x: target.x, y: origin.y, z: origin.z }, to: { x: target.x, y: target.y, z: origin.z } }
    case 'move-y':
      return { from: { x: target.x, y: target.y, z: origin.z }, to: { x: target.x, y: target.y, z: target.z - 0.8 } }
    case 'return-y':
      return { from: { x: target.x, y: target.y, z: target.z - 0.8 }, to: { x: target.x, y: target.y, z: origin.z } }
    case 'return-z':
      return { from: { x: target.x, y: target.y, z: origin.z }, to: { x: target.x, y: origin.y, z: origin.z } }
    case 'return-x':
      return { from: { x: target.x, y: origin.y, z: origin.z }, to: origin }
  }
}

export default function StackerCrane() {
  const groupRef = useRef<THREE.Group>(null)
  const forksRef = useRef<THREE.Group>(null)
  const finishPick = useWarehouse((s) => s.finishPick)

  useFrame(() => {
    if (!groupRef.current) return

    if (!currentAnim && animQueue.length > 0) {
      currentAnim = animQueue.shift()!
      currentAnim.phaseStart = performance.now()
    }

    if (!currentAnim) return

    const now = performance.now()
    const elapsed = now - currentAnim.phaseStart
    const t = Math.min(1, elapsed / PHASE_DURATION)
    const { from, to } = phaseFromTo(currentAnim)
    const pos = lerp3(from, to, easeInOutCubic(t))
    groupRef.current.position.set(pos.x, pos.y, pos.z)

    if (t >= 1) {
      const next = nextPhase(currentAnim)
      if (next === null) {
        completedTasks.add(currentAnim.taskId)
        finishPick()
        currentAnim = null
      } else {
        currentAnim.phase = next
        currentAnim.phaseStart = now
      }
    }
  })

  return (
    <group ref={groupRef} position={[-6, 0, 0]}>
      <mesh castShadow>
        <boxGeometry args={[1.2, 1.5, 1]} />
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.3} metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.1, 0]} castShadow>
        <boxGeometry args={[1, 0.6, 0.9]} />
        <meshStandardMaterial color="#78350f" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0.8, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.4, 16]} />
        <meshStandardMaterial color="#111827" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[-0.8, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.18, 0.18, 0.4, 16]} />
        <meshStandardMaterial color="#111827" metalness={0.9} roughness={0.2} />
      </mesh>
      <mesh position={[0.6, 0.2, 0]}>
        <boxGeometry args={[0.2, 0.2, 0.2]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.5} />
      </mesh>
      <group ref={forksRef} position={[0, 0.3, 0.55]}>
        <mesh>
          <boxGeometry args={[0.8, 0.08, 0.6]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh position={[0.25, 0.05, 0.2]}>
          <boxGeometry args={[0.08, 0.06, 0.4]} />
          <meshStandardMaterial color="#cbd5e1" />
        </mesh>
        <mesh position={[-0.25, 0.05, 0.2]}>
          <boxGeometry args={[0.08, 0.06, 0.4]} />
          <meshStandardMaterial color="#cbd5e1" />
        </mesh>
      </group>
    </group>
  )
}
