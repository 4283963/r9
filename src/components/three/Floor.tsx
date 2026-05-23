import * as THREE from 'three'

export default function Floor({ size = 30 }: { size?: number }) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[size * 2, size * 2]} />
        <meshStandardMaterial color="#0b1020" metalness={0.1} roughness={0.9} />
      </mesh>
      <gridHelper args={[size * 2, size * 2, '#1e3a8a', '#111827']} position={[0, 0, 0]} />
      <Rail />
    </group>
  )
}

function Rail() {
  const geo = new THREE.BoxGeometry(20, 0.05, 0.25)
  return (
    <group position={[0, 0.02, -2]}>
      <mesh geometry={geo} position={[0, 0, 0]}>
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.4} metalness={0.8} roughness={0.3} />
      </mesh>
      <mesh geometry={geo} position={[0, 0, 2]}>
        <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.4} metalness={0.8} roughness={0.3} />
      </mesh>
    </group>
  )
}
