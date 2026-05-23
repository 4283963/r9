import { useMemo } from 'react'
import * as THREE from 'three'
import { useWarehouse } from '@/stores/warehouse'
import { heatColor } from '@/utils/colors'
import type { Shelf, Slot } from '@shared/types'

interface Props {
  shelf: Shelf
  slots: Slot[]
  onSlotClick?: (slot: Slot) => void
}

export default function ShelfMesh({ shelf, slots, onSlotClick }: Props) {
  const heatMode = useWarehouse((s) => s.heatMode)
  const selectedId = useWarehouse((s) => s.selectedSlotId)
  const activePick = useWarehouse((s) => s.activePick)

  const maxHeat = useMemo(
    () => slots.reduce((m, s) => Math.max(m, s.heatCount), 0),
    [slots],
  )

  return (
    <group position={[shelf.position.x, 0, shelf.position.z]}>
      <ShelfFrame shelf={shelf} />
      {slots.map((slot) => {
        const step = 1.3
        const x = -4.5 + slot.col * step
        const y = 0.6 + slot.level * step
        const z = -0.5 + slot.row * step
        const isActive = activePick?.slotId === slot.id
        const isSelected = selectedId === slot.id
        const color = heatMode ? heatColor(slot.heatCount, maxHeat) : slot.occupied ? '#93c5fd' : '#1f2937'
        return (
          <group key={slot.id} position={[x, y, z]}>
            <mesh
              castShadow
              receiveShadow
              onPointerDown={(e) => {
                e.stopPropagation()
                onSlotClick?.(slot)
              }}
            >
              <boxGeometry args={[1.1, 1.1, 1.1]} />
              <meshStandardMaterial
                color={color}
                emissive={color}
                emissiveIntensity={isActive ? 1.2 : isSelected ? 0.6 : 0.15}
                metalness={0.2}
                roughness={0.5}
                transparent
                opacity={slot.occupied ? 1 : 0.55}
              />
            </mesh>
            <lineSegments>
              <edgesGeometry args={[new THREE.BoxGeometry(1.12, 1.12, 1.12)]} />
              <lineBasicMaterial color={isSelected ? '#f59e0b' : isActive ? '#22d3ee' : '#475569'} />
            </lineSegments>
          </group>
        )
      })}
    </group>
  )
}

function ShelfFrame({ shelf }: { shelf: Shelf }) {
  const step = 1.3
  const width = shelf.columns * step
  const height = shelf.levels * step
  const depth = shelf.rows * step
  const material = (
    <meshStandardMaterial color="#1e293b" metalness={0.7} roughness={0.3} />
  )
  return (
    <group>
      <mesh position={[0, -0.05, depth / 2 - 0.5]} receiveShadow>
        <boxGeometry args={[width + 0.4, 0.1, depth + 0.4]} />
        {material}
      </mesh>
      {Array.from({ length: shelf.columns + 1 }).map((_, i) => (
        <mesh key={`col-${i}`} position={[-4.5 - 0.55 + i * step, height / 2 - 0.1, depth / 2 - 0.5]}>
          <boxGeometry args={[0.08, height, depth + 0.3]} />
          {material}
        </mesh>
      ))}
      {Array.from({ length: shelf.levels }).map((_, i) => (
        <mesh key={`row-${i}`} position={[0, 0.05 + i * step, depth / 2 - 0.5]}>
          <boxGeometry args={[width + 0.4, 0.04, depth + 0.3]} />
          {material}
        </mesh>
      ))}
    </group>
  )
}
