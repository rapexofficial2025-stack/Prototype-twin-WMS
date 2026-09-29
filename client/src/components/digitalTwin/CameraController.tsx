import { OrbitControls, PointerLockControls } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import { MOUSE, Vector3 } from 'three'

const ROOM_BOUNDS = { minX: -10.7, maxX: 10.7, minY: 1.65, maxY: 15.5, minZ: -8.2, maxZ: 18 }
const TOP_TARGET = new Vector3(0, 0.2, 0)
const clamp = (value: number, minimum: number, maximum: number) => Math.max(minimum, Math.min(maximum, value))

function keepCameraInside(position: Vector3) {
  position.set(
    clamp(position.x, ROOM_BOUNDS.minX, ROOM_BOUNDS.maxX),
    clamp(position.y, ROOM_BOUNDS.minY, ROOM_BOUNDS.maxY),
    clamp(position.z, ROOM_BOUNDS.minZ, ROOM_BOUNDS.maxZ),
  )
}

function FreeExploreControls() {
  const { camera, gl } = useThree()
  const keys = useRef(new Set<string>())
  const wheelMovement = useRef(0)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => keys.current.add(event.key.toLowerCase())
    const onKeyUp = (event: KeyboardEvent) => keys.current.delete(event.key.toLowerCase())
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      wheelMovement.current += event.deltaY > 0 ? -1 : 1
    }
    const stopContextMenu = (event: Event) => event.preventDefault()
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    gl.domElement.addEventListener('wheel', onWheel, { passive: false })
    gl.domElement.addEventListener('contextmenu', stopContextMenu)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      gl.domElement.removeEventListener('wheel', onWheel)
      gl.domElement.removeEventListener('contextmenu', stopContextMenu)
    }
  }, [gl])

  useFrame((_, delta) => {
    const forward = new Vector3()
    const right = new Vector3()
    camera.getWorldDirection(forward)
    forward.y = 0
    forward.normalize()
    right.crossVectors(forward, camera.up).normalize()
    const speed = (keys.current.has('shift') ? 9 : 4.8) * delta
    if (keys.current.has('w')) camera.position.addScaledVector(forward, speed)
    if (keys.current.has('s')) camera.position.addScaledVector(forward, -speed)
    if (keys.current.has('d')) camera.position.addScaledVector(right, speed)
    if (keys.current.has('a')) camera.position.addScaledVector(right, -speed)
    if (keys.current.has('q')) camera.position.y -= speed
    if (keys.current.has('e')) camera.position.y += speed
    if (wheelMovement.current !== 0) {
      const zoomDirection = new Vector3()
      camera.getWorldDirection(zoomDirection)
      camera.position.addScaledVector(zoomDirection, wheelMovement.current * 0.85)
      wheelMovement.current = 0
    }
    keepCameraInside(camera.position)
  })

  return <PointerLockControls makeDefault />
}

export function CameraController({ topView = false }: { topView?: boolean }) {
  if (!topView) return <FreeExploreControls />
  return <OrbitControls makeDefault enableDamping={false} enablePan panSpeed={0.8} screenSpacePanning rotateSpeed={0.42} zoomSpeed={0.7} minDistance={1.35} maxDistance={32} minPolarAngle={0.01} maxPolarAngle={0.35} mouseButtons={{ LEFT: MOUSE.ROTATE, MIDDLE: MOUSE.DOLLY, RIGHT: MOUSE.PAN }} target={TOP_TARGET} />
}
