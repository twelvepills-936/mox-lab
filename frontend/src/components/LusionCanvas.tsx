import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, MeshDistortMaterial } from '@react-three/drei'
import * as THREE from 'three'
import type { StudioMode } from '@/types/lab'

interface SceneContentProps {
  scrollProgressRef: React.MutableRefObject<number>
  pulseRef: React.MutableRefObject<number>
  studioMode: StudioMode
}

const MODE_COLORS: Record<StudioMode, string> = {
  brand: '#3b5bdb',
  product: '#2b8a88',
  experiment: '#d9480f',
}

/**
 * Soft, matte-iridescent organic 3D forms inspired by lusion.co:
 * no harsh bloom, no wireframe clutter — just calm sculptural depth behind editorial type.
 */
function FluidForms({ scrollProgressRef, pulseRef, studioMode }: SceneContentProps) {
  const groupRef = useRef<THREE.Group>(null)
  const mainMatRef = useRef<any>(null)
  const secMatRef = useRef<any>(null)

  const targetColor = useRef(new THREE.Color(MODE_COLORS[studioMode]))
  targetColor.current.set(MODE_COLORS[studioMode])

  useFrame((state, delta) => {
    const p = scrollProgressRef.current
    pulseRef.current = THREE.MathUtils.lerp(pulseRef.current, 0, Math.min(1, delta * 3.5))
    const pulse = pulseRef.current

    // Gentle camera drift with scroll and subtle pointer parallax
    const camX = state.pointer.x * 0.35 + Math.sin(p * Math.PI * 1.5) * 0.45
    const camY = state.pointer.y * 0.25 + (0.5 - p) * 0.35
    const camZ = 6.2 - Math.sin(p * Math.PI) * 0.7 - pulse * 0.25

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, camX, 0.04)
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, camY, 0.04)
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, camZ, 0.04)
    state.camera.lookAt(0, 0, 0)

    if (groupRef.current) {
      groupRef.current.rotation.y = p * Math.PI * 1.8 + state.clock.elapsedTime * 0.06
      groupRef.current.rotation.z = Math.sin(p * Math.PI) * 0.25
    }

    if (mainMatRef.current) {
      mainMatRef.current.distort = 0.26 + Math.sin(p * Math.PI * 2) * 0.08 + pulse * 0.14
      mainMatRef.current.color.lerp(targetColor.current, 0.05)
    }

    if (secMatRef.current) {
      secMatRef.current.distort = 0.22 + pulse * 0.12
    }
  })

  return (
    <>
      <ambientLight intensity={0.9} />
      <directionalLight position={[6, 6, 5]} intensity={1.1} color="#ffffff" />
      <directionalLight position={[-5, -4, -3]} intensity={0.6} color="#a5b4fc" />

      <group ref={groupRef}>
        <Float speed={1.1} rotationIntensity={0.2} floatIntensity={0.35}>
          <mesh position={[1.7, 0.2, -0.8]}>
            <sphereGeometry args={[1.65, 64, 64]} />
            <MeshDistortMaterial
              ref={mainMatRef}
              color={MODE_COLORS[studioMode]}
              roughness={0.42}
              metalness={0.15}
              distort={0.28}
              speed={1.4}
              transparent
              opacity={0.36}
            />
          </mesh>
        </Float>

        <Float speed={0.9} rotationIntensity={0.15} floatIntensity={0.25}>
          <mesh position={[-2.1, -0.7, -1.6]}>
            <sphereGeometry args={[1.25, 48, 48]} />
            <MeshDistortMaterial
              ref={secMatRef}
              color="#94a3b8"
              roughness={0.55}
              metalness={0.1}
              distort={0.22}
              speed={1.1}
              transparent
              opacity={0.22}
            />
          </mesh>
        </Float>
      </group>
    </>
  )
}

export function LusionCanvas({
  scrollProgressRef,
  pulseRef,
  studioMode,
}: SceneContentProps) {
  return (
    <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 6.2], fov: 45 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <FluidForms
          scrollProgressRef={scrollProgressRef}
          pulseRef={pulseRef}
          studioMode={studioMode}
        />
      </Canvas>
    </div>
  )
}
