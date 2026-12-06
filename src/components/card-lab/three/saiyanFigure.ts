import * as THREE from 'three'

/**
 * 风格化「超级赛亚人」几何体角色：金发炸开、橙色道服、蓝色内衬/腰带/护腕。
 * 没有原画与模型时，用基础几何体换可读的剪影与配色，保证卡面里「一眼是超赛」。
 */
export function createSaiyanFigure(): THREE.Group {
  const group = new THREE.Group()

  // 三阶色阶的卡通渐变，让纯色几何体有漫画阴影层次。
  const gradient = new THREE.DataTexture(new Uint8Array([26, 96, 168, 230, 255]), 5, 1, THREE.RedFormat)
  gradient.minFilter = THREE.NearestFilter
  gradient.magFilter = THREE.NearestFilter
  gradient.generateMipmaps = false
  gradient.needsUpdate = true

  const skin = new THREE.MeshToonMaterial({ color: 0xf3c8a0, gradientMap: gradient })
  const gi = new THREE.MeshToonMaterial({ color: 0xe8781c, gradientMap: gradient })
  const giDark = new THREE.MeshToonMaterial({ color: 0xb85a15, gradientMap: gradient })
  const blue = new THREE.MeshToonMaterial({ color: 0x2f5fbf, gradientMap: gradient })
  const boot = new THREE.MeshToonMaterial({ color: 0x243150, gradientMap: gradient })
  const hair = new THREE.MeshStandardMaterial({
    color: 0xffd23f,
    metalness: 0.3,
    roughness: 0.32,
    emissive: new THREE.Color(0x8a5a00),
    emissiveIntensity: 0.7,
  })
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x121722 })

  type Vec = [number, number, number]

  const part = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    position: Vec,
    rotation: Vec = [0, 0, 0],
    scale: Vec = [1, 1, 1],
  ) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(...position)
    mesh.rotation.set(...rotation)
    mesh.scale.set(...scale)
    group.add(mesh)
    return mesh
  }

  // ---------- 腿与靴 ----------
  for (const side of [-1, 1] as const) {
    part(new THREE.CapsuleGeometry(0.11, 0.26, 6, 12), gi, [side * 0.105, -0.3, 0], [0, 0, -side * 0.05])
    part(new THREE.CapsuleGeometry(0.098, 0.26, 6, 12), gi, [side * 0.12, -0.62, 0], [0, 0, -side * 0.02])
    part(new THREE.CapsuleGeometry(0.112, 0.13, 6, 12), boot, [side * 0.12, -0.86, 0.012])
    part(new THREE.BoxGeometry(0.16, 0.07, 0.22), boot, [side * 0.12, -0.93, 0.06])
  }

  // ---------- 腰与躯干 ----------
  part(new THREE.CylinderGeometry(0.188, 0.188, 0.11, 20), blue, [0, -0.05, 0])
  part(new THREE.CapsuleGeometry(0.19, 0.3, 8, 18), gi, [0, 0.19, 0])
  // 蓝色内衬：胸前 V 领
  part(new THREE.BoxGeometry(0.15, 0.2, 0.05), blue, [0, 0.26, 0.155], [-0.14, 0, 0])
  part(new THREE.BoxGeometry(0.17, 0.05, 0.05), giDark, [0, 0.34, 0.15])

  // ---------- 手臂 ----------
  for (const side of [-1, 1] as const) {
    part(new THREE.SphereGeometry(0.102, 16, 12), gi, [side * 0.225, 0.35, 0])
    part(new THREE.CapsuleGeometry(0.072, 0.24, 6, 12), gi, [side * 0.3, 0.19, 0], [0, 0, -side * 0.45])
    part(new THREE.CapsuleGeometry(0.066, 0.22, 6, 12), skin, [side * 0.355, -0.02, 0.01], [0.1, 0, -side * 0.18])
    part(new THREE.CylinderGeometry(0.082, 0.082, 0.065, 16), blue, [side * 0.375, -0.13, 0.01], [0.1, 0, -side * 0.18])
    part(new THREE.SphereGeometry(0.078, 14, 12), skin, [side * 0.39, -0.21, 0.02])
  }

  // ---------- 头颈 ----------
  part(new THREE.CylinderGeometry(0.062, 0.07, 0.1, 16), skin, [0, 0.53, 0])
  part(new THREE.SphereGeometry(0.138, 24, 20), skin, [0, 0.66, 0])
  // 眉与眼（贴在前半球）
  for (const side of [-1, 1] as const) {
    part(new THREE.SphereGeometry(0.019, 10, 8), eyeMat, [side * 0.048, 0.675, 0.122], [0, 0, 0], [1, 1.2, 0.6])
    part(new THREE.BoxGeometry(0.058, 0.014, 0.012), hair, [side * 0.05, 0.712, 0.118], [0, 0, side * 0.28])
  }
  // 嘴
  part(new THREE.BoxGeometry(0.05, 0.012, 0.012), new THREE.MeshBasicMaterial({ color: 0x5a2c1e }), [0, 0.6, 0.128])

  // ---------- 金发：底发 + 炸开的锥形发束 ----------
  part(new THREE.SphereGeometry(0.152, 20, 16), hair, [0, 0.71, -0.006], [0, 0, 0], [1, 0.92, 1])
  const spire = new THREE.ConeGeometry(1, 1, 6)
  let seed = 20241124
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  for (let i = 0; i < 22; i += 1) {
    const theta = 0.18 + random() * 1.15
    const phi = (i / 22) * Math.PI * 2 + random() * 0.5
    const dir = new THREE.Vector3(
      Math.sin(theta) * Math.cos(phi),
      Math.cos(theta),
      Math.sin(theta) * Math.sin(phi) * 0.9,
    ).normalize()
    const length = 0.2 + random() * 0.2
    const radius = 0.036 + random() * 0.022
    const mesh = new THREE.Mesh(spire, hair)
    mesh.scale.set(radius, length, radius)
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
    mesh.position.set(0, 0.7, 0).addScaledVector(dir, 0.11 + length * 0.5)
    group.add(mesh)
  }
  // 额前碎发
  for (const [x, z, tilt] of [
    [-0.07, 0.09, 0.7],
    [0.0, 0.11, 0.2],
    [0.075, 0.08, -0.65],
  ] as const) {
    const mesh = new THREE.Mesh(spire, hair)
    mesh.scale.set(0.04, 0.19, 0.04)
    mesh.position.set(x, 0.79, z + 0.03)
    mesh.rotation.set(-0.5, 0, tilt)
    group.add(mesh)
  }

  group.scale.setScalar(0.82)
  group.position.y = -0.13
  group.rotation.y = -0.32
  return group
}
