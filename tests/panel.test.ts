import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { raisedBy, Z_FRONT } from '../src/three/panel'

interface Node {
  name: string
  mesh?: number
  translation?: number[]
  rotation?: number[]
  scale?: number[]
}

/** The front face (largest z) of every named part, read from the model the site ships. */
function fronts(): { name: string; front: number }[] {
  const file = readFileSync(new URL('../public/models/lockit.glb', import.meta.url))
  const gltf = JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12)).toString('utf8'))
  return (gltf.nodes as Node[])
    .filter((n) => n.mesh !== undefined)
    .map((n) => {
      const [sx, sy, sz] = n.scale ?? [1, 1, 1]
      const [qx, qy, qz, qw] = n.rotation ?? [0, 0, 0, 1]
      // Third row of the rotation matrix: how much of each local axis points to the front.
      const row = [2 * (qx * qz - qw * qy), 2 * (qy * qz + qw * qx), 1 - 2 * (qx * qx + qy * qy)]
      let front = -Infinity
      for (const p of gltf.meshes[n.mesh!].primitives) {
        const a = gltf.accessors[p.attributes.POSITION]
        const unit = a.normalized ? 32767 : 1
        const reach = [sx, sy, sz].map((s, i) => Math.max((a.min[i] * s * row[i]) / unit, (a.max[i] * s * row[i]) / unit))
        front = Math.max(front, reach[0] + reach[1] + reach[2] + (n.translation?.[2] ?? 0))
      }
      return { name: n.name, front }
    })
}

describe('the control panel of the 3D locker', () => {
  it('has no part level with the wall, which would flicker', () => {
    const panel = fronts().filter((p) => /^(QR_|LCD_|Keypad_|Panel_|PIR_)/.test(p.name))
    expect(panel.map((p) => p.name)).toContain('QR_Module_Board')
    for (const { name, front } of panel) {
      expect(Math.abs(front + raisedBy(name) - Z_FRONT), name).toBeGreaterThan(0.0005)
    }
  })

  it('keeps the lens of the scanner in front of its board', () => {
    const at = (name: string) => fronts().find((p) => p.name === name)!.front + raisedBy(name)
    expect(at('QR_Module_Lens')).toBeGreaterThan(at('QR_Module_Board') + 0.001)
  })
})
