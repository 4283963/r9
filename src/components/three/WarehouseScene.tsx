import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { useWarehouse } from '@/stores/warehouse'
import ShelfMesh from './ShelfMesh'
import StackerCrane from './StackerCrane'
import Floor from './Floor'

export default function WarehouseScene() {
  const shelves = useWarehouse((s) => s.shelves)
  const slots = useWarehouse((s) => s.slots)
  const setSelectedSlot = useWarehouse((s) => s.setSelectedSlot)

  return (
    <Canvas shadows dpr={[1, 2]} gl={{ antialias: true }}>
      <color attach="background" args={['#070912']} />
      <fog attach="fog" args={['#070912', 15, 45]} />
      <PerspectiveCamera makeDefault position={[12, 10, 14]} fov={50} />
      <OrbitControls
        enableDamping
        dampingFactor={0.08}
        minDistance={6}
        maxDistance={35}
        maxPolarAngle={Math.PI / 2.1}
      />
      <ambientLight intensity={0.35} color="#6b7280" />
      <directionalLight
        castShadow
        position={[8, 14, 10]}
        intensity={0.9}
        color="#e0f2fe"
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[-6, 4, 6]} intensity={1.2} color="#22d3ee" distance={18} />
      <pointLight position={[6, 5, -6]} intensity={1.2} color="#f59e0b" distance={18} />
      <Floor />
      {shelves.map((shelf) => (
        <ShelfMesh
          key={shelf.id}
          shelf={shelf}
          slots={slots.filter((s) => s.shelfId === shelf.id)}
          onSlotClick={(slot) => setSelectedSlot(slot.id)}
        />
      ))}
      <StackerCrane />
      <EffectComposer multisampling={0}>
        <Bloom luminanceThreshold={0.4} luminanceSmoothing={0.3} mipmapBlur intensity={0.6} />
      </EffectComposer>
    </Canvas>
  )
}
