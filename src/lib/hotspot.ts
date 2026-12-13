/**
 * Whether a projected point on the LockIT! model can carry a "+": it must land inside the view,
 * in front of the far plane, and on a side of the model that faces the camera.
 *
 * `ndc` is the point after `Vector3.project(camera)`; `facing` is the dot product between the
 * part's outward normal and the direction to the camera, so a negative value means it looks away.
 */
export function hotspotVisible(ndc: { x: number; y: number; z: number }, facing: number): boolean {
  const inside = Math.abs(ndc.x) <= 1 && Math.abs(ndc.y) <= 1 && ndc.z >= -1 && ndc.z <= 1
  return inside && facing >= 0
}
