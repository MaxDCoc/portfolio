import {
  ACESFilmicToneMapping,
  BackSide,
  Box3,
  BoxGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Quaternion,
  Raycaster,
  Scene,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { gsap } from '../lib/smooth'
import { clamp, damp, lerp, smoothstep } from '../lib/motion'
import { createLcd, type LcdDisplay } from './lcdFont'
import { raisedBy, Z_FRONT } from './panel'
import { hotspotVisible } from '../lib/hotspot'
import { latest } from '../lib/seen'

/**
 * The LockIT! locker, loaded from the GLB exported from Max's Blender file.
 * Everything is driven by one number, `timeline`, that the page scrubs with the scroll:
 *   0 -> 1  hero to the first story step, then 1 -> 6 across the six steps.
 * The scene owns no React state and renders from the shared GSAP ticker.
 */

export type DoorId = 'small1' | 'small2' | 'medium' | 'medium2' | 'large'
export type HotspotId = 'esp32' | 'lock' | 'sensor' | 'keypad' | 'scanner'
export interface HotspotPoint {
  id: HotspotId
  /** Pixels from the top left of the canvas. */
  x: number
  y: number
  visible: boolean
}

/**
 * The parts that carry a "+" in the chapter. The servo and the KY-025 sit a few millimetres apart,
 * so their anchors are nudged apart (in model units, before the scale) to keep the dots separate.
 */
const HOTSPOTS: { id: HotspotId; match: RegExp; nudge: [number, number, number] }[] = [
  { id: 'esp32', match: /^ESP32_/, nudge: [0, 0, 0] },
  { id: 'lock', match: /^(Medium_Servo|Medium_Latch)/, nudge: [0, -0.014, 0] },
  { id: 'sensor', match: /^Medium_KY025/, nudge: [0, 0.014, 0] },
  { id: 'keypad', match: /^(Keypad_|Key_)/, nudge: [0, 0, 0] },
  { id: 'scanner', match: /^QR_/, nudge: [0, 0, 0] },
]
type Focus = 'none' | 'panel' | 'electronics' | 'lock'
type GroupId = 'shell' | 'doors' | 'panel' | 'electronics' | 'lock' | 'interior' | 'cam' | 'logo' | 'misc'
type Theme = 'light' | 'dark'

interface Pose {
  yaw: number
  pitch: number
  dist: number
  shiftX: number
  shiftY: number
  lookY: number
  xray: number
  door: number
  focus: Focus
}

/** hero, then the six story steps: app, api, db, message, firmware, door. */
const POSES: Pose[] = [
  { yaw: -0.62, pitch: 0.14, dist: 3.65, shiftX: 0.2, shiftY: 0.07, lookY: 0.58, xray: 0, door: 0, focus: 'none' },
  { yaw: -0.38, pitch: 0.12, dist: 3.35, shiftX: 0.18, shiftY: 0, lookY: 0.6, xray: 0, door: 0, focus: 'panel' },
  { yaw: -0.2, pitch: 0.11, dist: 3.3, shiftX: 0.18, shiftY: 0, lookY: 0.6, xray: 0, door: 0, focus: 'none' },
  { yaw: 0.02, pitch: 0.1, dist: 3.25, shiftX: 0.18, shiftY: 0, lookY: 0.6, xray: 0.1, door: 0, focus: 'none' },
  { yaw: 0.22, pitch: 0.1, dist: 3.2, shiftX: 0.17, shiftY: 0, lookY: 0.62, xray: 0.6, door: 0, focus: 'electronics' },
  { yaw: 0.38, pitch: 0.08, dist: 2.85, shiftX: 0.16, shiftY: 0, lookY: 0.62, xray: 0.92, door: 0, focus: 'electronics' },
  { yaw: -0.14, pitch: 0.1, dist: 3.05, shiftX: 0.2, shiftY: 0, lookY: 0.56, xray: 0.42, door: 1, focus: 'lock' },
]

const NUMERIC: (keyof Pose)[] = ['yaw', 'pitch', 'dist', 'shiftX', 'shiftY', 'lookY', 'xray', 'door']

const SCALE = 4 // the real locker is 24 cm tall; scaled so the model is about one unit high
const OPEN_ANGLE = 1.75 // about 100 degrees
const ACCENT = new Color('#ff8719')

/** Door parts, hinge x position (metres, glTF space). The hinge z is the front face minus a hair. */
const DOOR_PARTS: Record<DoorId, string[]> = {
  small1: ['Door_Small1', 'Small1_Handle', 'Small1_Handle_Leg1', 'Small1_Handle_Leg2'],
  small2: ['Door_Small2', 'Small2_Handle', 'Small2_Handle_Leg1', 'Small2_Handle_Leg2'],
  medium: [
    'Door_Medium',
    'Medium_Handle',
    'Medium_Handle_Leg1',
    'Medium_Handle_Leg2',
    'Medium_Servo',
    'Medium_Servo_Horn',
    'Medium_Latch_Magnet',
  ],
  medium2: ['Door_Medium2', 'Medium2_Handle', 'Medium2_Handle_Leg1', 'Medium2_Handle_Leg2'],
  large: ['Door_Large', 'Large_Handle', 'Large_Handle_Leg1', 'Large_Handle_Leg2'],
}
const HINGE_X: Record<DoorId, number> = { small1: -0.134, small2: -0.068, medium: -0.134, medium2: -0.134, large: -0.134 }
const HINGE_Z = 0.047

/** Pockets cut into the carcass behind each door (x0, x1, y0, y1), a hair smaller than the door. */
const POCKETS: Record<DoorId, [number, number, number, number]> = {
  small1: [-0.1325, -0.0695, 0.206, 0.234],
  small2: [-0.0675, -0.0045, 0.206, 0.234],
  medium: [-0.132, -0.004, 0.145, 0.181],
  medium2: [-0.132, -0.004, 0.094, 0.13],
  large: [-0.132, -0.004, 0.023, 0.079],
}
const Z_BACK = -0.0475
const Z_INNER = -0.038

const LED_NAMES = new Set(['Panel_StatusLED', 'Medium_KY025_LED'])

function groupOf(name: string): GroupId {
  if (name === 'MainBody' || name === 'Plinth') return 'shell'
  if (/^Door_|_Handle|_FrameKnuckle_/.test(name)) return 'doors'
  if (/^(ESP32_|PowerBank|LCD_I2C)/.test(name)) return 'electronics'
  if (/^(LCD_|Keypad_|Key_|QR_|Panel_|PIR_)/.test(name)) return 'panel'
  if (/^(Medium_Servo|Medium_Latch|Medium_StrikeSocket|Medium_KY025)/.test(name)) return 'lock'
  if (/^Medium_(Platform|Shelf|BackWall|SideWall|LoadCell|Camera_Interior)/.test(name)) return 'interior'
  if (/^ExtCam_/.test(name)) return 'cam'
  if (/^(Logo_|Ardilla_)/.test(name)) return 'logo'
  return 'misc'
}

const lerpPose = (a: Pose, b: Pose, f: number): Pose => {
  const out = { ...a }
  for (const k of NUMERIC) (out[k] as number) = lerp(a[k] as number, b[k] as number, f)
  out.focus = f < 0.5 ? a.focus : b.focus
  return out
}

export interface SceneOptions {
  url: string
  theme: Theme
  reducedMotion: boolean
  initialLcd: [string, string]
  onProgress?: (ratio: number) => void
  onDoorChange?: (id: DoorId, open: boolean) => void
  /** Called once per rendered frame with where each hotspot part lands on the canvas. */
  onHotspots?: (spots: HotspotPoint[]) => void
}

export interface SceneHandle {
  setTimeline(t: number): void
  setLcd(lines: [string, string], instant?: boolean): void
  setTheme(theme: Theme): void
  /** Hero only: allows drag-to-rotate and door clicks. */
  setInteractive(on: boolean): void
  toggleDoor(id: DoorId): void
  isDoorOpen(id: DoorId): boolean
  /** Internals for tests, only present in development. */
  debug?: unknown
  dispose(): void
}

interface DoorState {
  pivot: Group
  meshes: Mesh[]
  amount: number
  target: number
  hover: number
}

export async function createLockerScene(canvas: HTMLCanvasElement, opts: SceneOptions): Promise<SceneHandle> {
  const mobile = matchMedia('(max-width: 767px)').matches
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2))
  renderer.outputColorSpace = SRGBColorSpace
  renderer.toneMapping = ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.05
  renderer.setClearColor(0x000000, 0)
  // Asking each shader for its errors makes the page wait for the graphics card, a quarter of a second on a phone.
  renderer.debug.checkShaderErrors = import.meta.env.DEV

  const scene = new Scene()
  const camera = new PerspectiveCamera(28, 1, 0.1, 60)

  // Image based lighting from a generated room, so no HDR file is downloaded.
  const pmrem = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  scene.environment = pmrem.fromScene(room, 0.04).texture
  room.dispose()
  pmrem.dispose()

  const key = new DirectionalLight('#fff3e6', 1.9)
  key.position.set(2.4, 3.4, 3.2)
  const fill = new DirectionalLight('#b9c8ff', 0.55)
  fill.position.set(-3, 1.4, 2.2)
  const rim = new DirectionalLight('#ff9a4a', 0)
  rim.position.set(-1.4, 2.2, -3)
  scene.add(key, fill, rim)

  // Load and prepare the model while still in its native units (metres, glTF space).
  const gltf = await new GLTFLoader().loadAsync(opts.url, (e) => {
    if (e.lengthComputable) opts.onProgress?.(e.loaded / e.total)
  })
  const model = gltf.scene
  const byName = new Map<string, Object3D>()
  model.traverse((o) => byName.set(o.name, o))

  const meshes: Mesh[] = []
  model.traverse((o) => {
    if (!(o as Mesh).isMesh) return
    const mesh = o as Mesh
    const mat = (mesh.material as MeshStandardMaterial).clone()
    mat.envMapIntensity = 1
    mesh.material = mat
    const group = groupOf(mesh.name)
    mesh.position.z += raisedBy(mesh.name)
    mesh.userData.group = group
    mesh.userData.led = LED_NAMES.has(mesh.name)
    mesh.userData.baseEmissive = mat.emissive.clone()
    mesh.userData.baseEmissiveIntensity = mat.emissiveIntensity
    if (/PLA_Violeta/.test(mat.name)) {
      // Brighten the very dark PLA violet so it reads like the Blender renders.
      mat.color.lerp(new Color('#7a62d6'), 0.62)
      mat.roughness = 0.5
    }
    meshes.push(mesh)
  })

  // Each hotspot follows the centre of its meshes, so it rides along with doors and the assembly.
  const anchors = HOTSPOTS.map((h) => ({
    id: h.id,
    nudge: new Vector3(...h.nudge),
    parts: meshes
      .filter((m) => h.match.test(m.name))
      .map((m) => {
        m.geometry.computeBoundingBox()
        return { mesh: m, center: m.geometry.boundingBox!.getCenter(new Vector3()) }
      }),
  })).filter((a) => a.parts.length > 0)

  const holder = new Group()
  holder.add(model)
  holder.updateMatrixWorld(true)

  // Replace the solid body with a carcass that has a real cavity behind every door.
  // (The original MainBody was hidden in the .blend and is not in the GLB, so the violet comes
  // from another PLA part and the carcass below is the body.)
  const violet = meshes.find((m) => /PLA_Violeta/.test((m.material as MeshStandardMaterial).name))
  const shellMat = ((violet?.material as MeshStandardMaterial | undefined) ?? new MeshStandardMaterial({ color: '#7a62d6', roughness: 0.5 })).clone()
  byName.get('MainBody')?.removeFromParent()
  const shellMats: MeshStandardMaterial[] = [shellMat]
  const carcass = new Group()
  const slab = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
    const m = new Mesh(new RoundedBoxGeometry(x1 - x0, y1 - y0, z1 - z0, 2, 0.0008), shellMat)
    m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
    m.userData.group = 'shell'
    carcass.add(m)
  }
  slab(-0.14, 0.09, 0.015, 0.255, Z_BACK, Z_INNER) // back
  slab(-0.14, -0.132, 0.015, 0.255, Z_INNER, Z_FRONT) // left wall
  slab(-0.004, 0.09, 0.015, 0.255, Z_INNER, Z_FRONT) // right block with the control panel
  slab(-0.132, -0.004, 0.015, 0.023, Z_INNER, Z_FRONT) // floor
  slab(-0.132, -0.004, 0.079, 0.094, Z_INNER, Z_FRONT)
  slab(-0.132, -0.004, 0.13, 0.145, Z_INNER, Z_FRONT)
  slab(-0.132, -0.004, 0.181, 0.206, Z_INNER, Z_FRONT)
  slab(-0.132, -0.004, 0.234, 0.255, Z_INNER, Z_FRONT) // top cap
  slab(-0.0695, -0.0675, 0.206, 0.234, Z_INNER, Z_FRONT) // divider between the two small doors

  const linerMat = new MeshStandardMaterial({ color: '#d4d0e6', side: BackSide, roughness: 0.92 })
  shellMats.push(linerMat)
  for (const [x0, x1, y0, y1] of Object.values(POCKETS)) {
    const liner = new Mesh(new BoxGeometry(x1 - x0 - 0.0008, y1 - y0 - 0.0008, Z_FRONT - Z_INNER - 0.0004), linerMat)
    liner.position.set((x0 + x1) / 2, (y0 + y1) / 2, (Z_FRONT + Z_INNER) / 2 - 0.0002)
    liner.userData.group = 'shell'
    carcass.add(liner)
  }
  holder.add(carcass)

  // Parcels inside the lockers: this is a parcel locker, after all.
  const kraft = new MeshStandardMaterial({ color: '#b08a5e', roughness: 0.92 })
  const tape = new MeshStandardMaterial({ color: '#e9dcc0', roughness: 0.6 })
  const parcel = (w: number, h: number, d: number, x: number, y: number, z: number) => {
    const g = new Group()
    g.add(new Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.0015), kraft))
    const strip = new Mesh(new BoxGeometry(w * 0.16, h + 0.0006, d + 0.0006), tape)
    g.add(strip)
    g.position.set(x, y, z)
    g.userData.group = 'interior'
    carcass.add(g)
  }
  parcel(0.075, 0.04, 0.05, -0.09, 0.023 + 0.02, 0.005)
  parcel(0.05, 0.022, 0.04, -0.06, 0.094 + 0.011, 0.005)
  parcel(0.04, 0.02, 0.04, -0.1, 0.1485 + 0.01, 0.0)

  // The original compartment walls are replaced by the liners; lift the platform to the new floor.
  for (const n of ['Medium_BackWall', 'Medium_SideWall_Left', 'Medium_SideWall_Right', 'Medium_LoadCell', 'Medium_LoadCell_Amp']) {
    const o = byName.get(n)
    if (o) o.visible = false
  }
  const platform = byName.get('Medium_Platform')
  if (platform) platform.position.y += 0.0085

  // Door pivots: each door and its handle swing about the hinge knuckles.
  const doors = new Map<DoorId, DoorState>()
  for (const id of Object.keys(DOOR_PARTS) as DoorId[]) {
    const pivot = new Group()
    pivot.position.set(HINGE_X[id], 0, HINGE_Z)
    holder.add(pivot)
    holder.updateMatrixWorld(true)
    const doorMeshes: Mesh[] = []
    for (const n of DOOR_PARTS[id]) {
      const o = byName.get(n)
      if (!o) continue
      pivot.attach(o)
      if ((o as Mesh).isMesh) {
        o.userData.door = id
        doorMeshes.push(o as Mesh)
      }
    }
    doors.set(id, { pivot, meshes: doorMeshes, amount: 0, target: 0, hover: 0 })
  }
  const doorMeshes = [...doors.values()].flatMap((d) => d.meshes)

  // LCD: a plane just in front of the original screen, textured from a 5x7 dot-matrix canvas.
  const lcd: LcdDisplay = createLcd(opts.initialLcd)
  const screen = byName.get('LCD_Screen')
  let lcdPlane: Mesh | null = null
  if (screen) {
    const box = new Box3().setFromObject(screen)
    const size = box.getSize(new Vector3())
    const center = box.getCenter(new Vector3())
    lcdPlane = new Mesh(
      new PlaneGeometry(size.x * 0.97, size.y * 0.97),
      new MeshBasicMaterial({ map: lcd.texture, toneMapped: false }),
    )
    lcdPlane.position.set(center.x, center.y, box.max.z + 0.0004)
    lcdPlane.userData.group = 'panel'
    carcass.add(lcdPlane)
    for (const n of ['LCD_Text_Row1', 'LCD_Text_Row2']) {
      const o = byName.get(n)
      if (o) o.visible = false
    }
  }

  // Group the meshes for per-group effects.
  const groups = {} as Record<GroupId, Mesh[]>
  for (const g of ['shell', 'doors', 'panel', 'electronics', 'lock', 'interior', 'cam', 'logo', 'misc'] as GroupId[]) groups[g] = []
  for (const m of meshes) groups[m.userData.group as GroupId].push(m)
  const ledMeshes = meshes.filter((m) => m.userData.led)

  // Place the locker: scaled up, centred, standing on y = 0.
  const bounds = new Box3().setFromObject(holder)
  const center = bounds.getCenter(new Vector3())
  const rig = new Group()
  const stand = new Group()
  stand.add(holder)
  holder.position.set(-center.x, -bounds.min.y, -center.z)
  stand.scale.setScalar(SCALE)
  rig.add(stand)
  scene.add(rig)

  // Soft contact shadow baked into a radial gradient, cheaper than shadow maps.
  const shadowCanvas = document.createElement('canvas')
  shadowCanvas.width = shadowCanvas.height = 128
  const sctx = shadowCanvas.getContext('2d')!
  const grad = sctx.createRadialGradient(64, 64, 4, 64, 64, 62)
  grad.addColorStop(0, 'rgba(0,0,0,0.85)')
  grad.addColorStop(0.55, 'rgba(0,0,0,0.28)')
  grad.addColorStop(1, 'rgba(0,0,0,0)')
  sctx.fillStyle = grad
  sctx.fillRect(0, 0, 128, 128)
  const shadowTex = new CanvasTexture(shadowCanvas)
  const shadowMat = new MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.5 })
  const shadow = new Mesh(new PlaneGeometry(2.3, 1.25), shadowMat)
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.002
  rig.add(shadow)

  // ----- State -----
  const state = {
    timeline: 0,
    cur: { ...POSES[0] } as Pose,
    interactive: true,
    visible: true,
    portrait: false,
    pointer: new Vector2(0, 0),
    pointerSmooth: new Vector2(0, 0),
    dragYaw: 0,
    dragging: false,
    dragMoved: 0,
    lastX: 0,
    hoverDoor: null as DoorId | null,
    focusWeight: { none: 0, panel: 0, electronics: 0, lock: 0 } as Record<Focus, number>,
    theme: opts.theme,
    width: 1,
    height: 1,
  }
  const raycaster = new Raycaster()
  const ndc = new Vector2()

  const setTheme = (theme: Theme) => {
    state.theme = theme
    const dark = theme === 'dark'
    scene.environmentIntensity = dark ? 0.55 : 0.95
    key.intensity = dark ? 1.5 : 1.9
    fill.intensity = dark ? 0.45 : 0.55
    rim.intensity = dark ? 1.6 : 0
    shadowMat.opacity = dark ? 0.7 : 0.38
  }
  setTheme(opts.theme)

  const resize = () => {
    const rect = canvas.parentElement?.getBoundingClientRect() ?? canvas.getBoundingClientRect()
    const w = Math.max(1, Math.floor(rect.width))
    const h = Math.max(1, Math.floor(rect.height))
    state.width = w
    state.height = h
    state.portrait = w / h < 0.9
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  resize()
  const ro = new ResizeObserver(resize)
  if (canvas.parentElement) ro.observe(canvas.parentElement)

  const poseTarget = (): Pose => {
    const t = clamp(state.timeline, 0, POSES.length - 1)
    const i = Math.min(Math.floor(t), POSES.length - 2)
    const p = lerpPose(POSES[i], POSES[i + 1], smoothstep(0, 1, t - i))
    if (!state.portrait) return p
    // Portrait phones: the locker sits in the top third, the text lives below it.
    // (When the door swings open it needs room on the left, so the locker nudges right.)
    return { ...p, shiftX: 0.1 * p.door, shiftY: 0.24, dist: p.dist * 1.85, lookY: p.lookY - 0.02 }
  }

  const applyEmissive = (m: Mesh, color: Color | null, intensity: number) => {
    const mat = m.material as MeshStandardMaterial
    if (color && intensity > 0.002) {
      mat.emissive.copy(color)
      mat.emissiveIntensity = intensity
    } else {
      mat.emissive.copy(m.userData.baseEmissive as Color)
      mat.emissiveIntensity = m.userData.baseEmissiveIntensity as number
    }
  }

  const setOpacity = (mat: MeshStandardMaterial, value: number) => {
    const solid = value > 0.985
    mat.transparent = !solid
    mat.opacity = solid ? 1 : value
    mat.depthWrite = solid
  }

  const spotPoint = new Vector3()
  const spotPart = new Vector3()
  const spotFront = new Vector3()
  const spotToCam = new Vector3()
  const modelQuat = new Quaternion()
  const modelScale = new Vector3()
  const projectHotspots = (): HotspotPoint[] => {
    model.getWorldQuaternion(modelQuat)
    model.getWorldScale(modelScale)
    // The panel, the keypad and the scanner all face the model's +Z.
    spotFront.set(0, 0, 1).applyQuaternion(modelQuat)
    return anchors.map((a) => {
      spotPoint.set(0, 0, 0)
      for (const p of a.parts) spotPoint.add(spotPart.copy(p.center).applyMatrix4(p.mesh.matrixWorld))
      spotPoint.divideScalar(a.parts.length)
      spotPoint.add(spotPart.copy(a.nudge).multiply(modelScale).applyQuaternion(modelQuat))
      const facing = spotToCam.copy(camera.position).sub(spotPoint).normalize().dot(spotFront)
      spotPoint.project(camera)
      return {
        id: a.id,
        x: ((spotPoint.x + 1) / 2) * state.width,
        y: ((1 - spotPoint.y) / 2) * state.height,
        visible: hotspotVisible(spotPoint, facing),
      }
    })
  }

  const update = (time: number, deltaMs: number) => {
    if (!state.visible || document.hidden) return
    const dt = clamp(deltaMs / 1000, 0, 0.05)
    const t = time
    const reduced = opts.reducedMotion

    // Pose easing
    const target = poseTarget()
    for (const k of NUMERIC) (state.cur[k] as number) = damp(state.cur[k] as number, target[k] as number, 6.5, dt)
    state.cur.focus = target.focus
    for (const f of ['none', 'panel', 'electronics', 'lock'] as Focus[]) {
      state.focusWeight[f] = damp(state.focusWeight[f], target.focus === f ? 1 : 0, 5, dt)
    }

    // Pointer parallax and drag
    state.pointerSmooth.x = damp(state.pointerSmooth.x, state.pointer.x, 4, dt)
    state.pointerSmooth.y = damp(state.pointerSmooth.y, state.pointer.y, 4, dt)
    if (!state.dragging) state.dragYaw = damp(state.dragYaw, 0, 1.6, dt)
    const heroness = 1 - smoothstep(0, 1, state.timeline)
    const sway = reduced ? 0 : Math.sin(t * 0.55) * 0.05
    rig.rotation.y = state.cur.yaw + sway + state.pointerSmooth.x * 0.14 * (0.4 + heroness * 0.6) + state.dragYaw
    rig.position.y = reduced ? 0 : Math.sin(t * 0.8) * 0.012

    // Camera
    const lookY = state.cur.lookY
    camera.position.set(0, lookY + Math.sin(state.cur.pitch) * state.cur.dist - state.pointerSmooth.y * 0.05, Math.cos(state.cur.pitch) * state.cur.dist)
    camera.lookAt(0, lookY, 0)
    camera.setViewOffset(
      state.width,
      state.height,
      -state.cur.shiftX * state.width,
      state.cur.shiftY * state.height,
      state.width,
      state.height,
    )

    // Doors
    for (const [id, d] of doors) {
      const goal = id === 'medium' ? Math.max(d.target, state.cur.door > 0.5 ? 1 : 0) : d.target
      d.amount = damp(d.amount, goal, 5.5, dt)
      d.pivot.rotation.y = -d.amount * OPEN_ANGLE
      d.hover = damp(d.hover, state.hoverDoor === id && state.interactive ? 1 : 0, 10, dt)
    }

    // X-ray: shell and doors fade so the electronics show through
    const x = clamp(state.cur.xray, 0, 1)
    for (const mat of shellMats) setOpacity(mat, lerp(1, 0.1, x))
    for (const m of groups.doors) setOpacity(m.material as MeshStandardMaterial, lerp(1, 0.2, x))

    // Emphasis glow on the focused group, hover glow on doors
    const pulse = reduced ? 0.7 : 0.62 + Math.sin(t * 3.4) * 0.28
    for (const f of ['panel', 'electronics', 'lock'] as const) {
      const w = state.focusWeight[f]
      for (const m of groups[f]) if (!m.userData.led) applyEmissive(m, ACCENT, w * pulse * 0.8)
    }
    for (const d of doors.values()) {
      for (const m of d.meshes) {
        // Parts that ride on the door but belong to the electronics keep their own glow.
        if (m.userData.group === 'doors') applyEmissive(m, ACCENT, d.hover * 0.45)
      }
    }
    // Status LEDs: slow pulse, steady green when the medium door is open
    const ledOn = doors.get('medium')!.amount > 0.5
    for (const m of ledMeshes) {
      const mat = m.material as MeshStandardMaterial
      mat.emissiveIntensity = ledOn ? 2.6 : reduced ? 1.2 : 1.1 + Math.sin(t * 2.2 + (m.name === 'Panel_StatusLED' ? 0 : 1.5)) * 0.7
    }

    lcd.update(dt)

    renderer.render(scene, camera)
    if (opts.onHotspots) opts.onHotspots(projectHotspots())
  }
  // Compile every shader program in parallel before the first frame, so nothing stalls mid-scroll.
  await renderer.compileAsync(scene, camera).catch(() => undefined)

  const tick = (time: number, deltaMs: number) => update(time, deltaMs)
  gsap.ticker.add(tick)

  // Assemble animation on load: every top-level part starts displaced and flies home.
  if (!opts.reducedMotion) {
    const parts: Object3D[] = [...carcass.children, ...[...doors.values()].map((d) => d.pivot), ...model.children]
    const origin = new Vector3(-0.025, 0.14, 0)
    for (const part of parts) {
      if (part === lcdPlane) continue
      const p = part.position.clone()
      const away = p.clone().sub(origin)
      if (away.lengthSq() < 1e-8) away.set(0, 0.05, 0.05)
      away.normalize().multiplyScalar(0.12 + Math.random() * 0.1)
      gsap.from(part.position, {
        x: p.x + away.x,
        y: p.y + away.y,
        z: p.z + away.z,
        duration: 1.5,
        ease: 'expo.out',
        delay: Math.random() * 0.35,
      })
    }
    gsap.from(rig.scale, { x: 0.86, y: 0.86, z: 0.86, duration: 1.6, ease: 'expo.out' })
    gsap.from(shadowMat, { opacity: 0, duration: 1.4, ease: 'power2.out' })
  }

  // ----- Interaction -----
  const setNdc = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect()
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
  }
  const pickDoor = (e: PointerEvent): DoorId | null => {
    setNdc(e)
    raycaster.setFromCamera(ndc, camera)
    const hit = raycaster.intersectObjects(doorMeshes, false)[0]
    return (hit?.object.userData.door as DoorId | undefined) ?? null
  }

  const toggleDoor = (id: DoorId) => {
    const d = doors.get(id)!
    d.target = d.target > 0.5 ? 0 : 1
    opts.onDoorChange?.(id, d.target > 0.5)
  }

  const onDown = (e: PointerEvent) => {
    if (!state.interactive) return
    state.dragging = true
    state.dragMoved = 0
    state.lastX = e.clientX
    canvas.setPointerCapture(e.pointerId)
  }
  const onMove = (e: PointerEvent) => {
    if (state.dragging) {
      const dx = e.clientX - state.lastX
      state.lastX = e.clientX
      state.dragMoved += Math.abs(dx)
      state.dragYaw = clamp(state.dragYaw + dx * 0.007, -1.1, 1.1)
      return
    }
    if (!state.interactive || e.pointerType !== 'mouse') return
    const id = pickDoor(e)
    state.hoverDoor = id
    canvas.style.cursor = id ? 'pointer' : 'grab'
  }
  const onUp = (e: PointerEvent) => {
    if (!state.dragging) return
    state.dragging = false
    if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId)
    if (state.dragMoved < 6) {
      const id = pickDoor(e)
      if (id) toggleDoor(id)
    }
  }
  const onLeave = () => {
    state.hoverDoor = null
    canvas.style.cursor = ''
  }
  const onWindowMove = (e: PointerEvent) => {
    if (opts.reducedMotion || e.pointerType !== 'mouse') return
    state.pointer.set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
  }
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointercancel', onUp)
  canvas.addEventListener('pointerleave', onLeave)
  window.addEventListener('pointermove', onWindowMove, { passive: true })

  const io = new IntersectionObserver((entries) => {
    state.visible = latest(entries).isIntersecting
  })
  io.observe(canvas)

  return {
    setTimeline(t) {
      state.timeline = t
    },
    setLcd(lines, instant) {
      lcd.setLines(lines, instant)
    },
    setTheme,
    setInteractive(on) {
      state.interactive = on
      if (!on) {
        state.hoverDoor = null
        state.dragging = false
        canvas.style.cursor = ''
      }
    },
    toggleDoor,
    isDoorOpen: (id) => (doors.get(id)?.target ?? 0) > 0.5,
    // Dev only: lets tests and the console inspect the live scene. Stripped from production builds.
    debug: import.meta.env.DEV ? { renderer, scene, camera, rig, state, doors, lcd } : undefined,
    dispose() {
      gsap.ticker.remove(tick)
      gsap.killTweensOf(shadowMat)
      ro.disconnect()
      io.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      canvas.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('pointermove', onWindowMove)
      lcd.dispose()
      shadowTex.dispose()
      scene.traverse((o) => {
        const mesh = o as Mesh
        if (!mesh.isMesh) return
        mesh.geometry.dispose()
        const mat = mesh.material
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose())
        else mat.dispose()
      })
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
