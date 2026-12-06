import * as THREE from 'three'

/** 卡框内的能量场：地面、冲击环、碎石、气焰、电光、能量粒子。 */

const AURA_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vViewDir = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const AURA_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uBoost;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;
  varying vec3 vNormalW;
  varying vec3 vViewDir;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float value = 0.0;
    float amplitude = 0.5;
    for (int i = 0; i < 5; i++) {
      value += amplitude * noise(p);
      p *= 2.03;
      amplitude *= 0.5;
    }
    return value;
  }

  void main() {
    float n = fbm(vec2(vUv.x * 9.0, vUv.y * 3.6 - uTime * 1.3));
    float n2 = fbm(vec2(vUv.x * 17.0 + 4.0, vUv.y * 7.5 - uTime * 2.3));
    float vertical = smoothstep(0.0, 0.2, vUv.y) * smoothstep(1.0, 0.6, vUv.y);
    float fres = pow(1.0 - abs(dot(normalize(vNormalW), normalize(vViewDir))), 1.6);
    float alpha = (n * 0.62 + n2 * 0.45) * vertical * (0.32 + fres * 0.95) * (1.0 + uBoost);
    vec3 color = mix(uColorA, uColorB, clamp(n2 * 1.5, 0.0, 1.0));
    gl_FragColor = vec4(color * (0.85 + n * 1.7), alpha * 0.9);
  }
`

const DUST_VERTEX = /* glsl */ `
  attribute float aScale;
  attribute float aSpeed;
  attribute float aPhase;
  uniform float uTime;
  uniform float uSize;
  varying float vAlpha;
  void main() {
    vec3 p = position;
    float t = fract(aPhase + uTime * aSpeed);
    p.y = mix(-0.92, 1.3, t);
    p.x += sin(uTime * 1.6 + aPhase * 24.0) * 0.07;
    p.z += cos(uTime * 1.25 + aPhase * 18.0) * 0.07;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_PointSize = uSize * aScale * (240.0 / max(-mv.z, 0.001));
    gl_Position = projectionMatrix * mv;
    vAlpha = sin(t * 3.14159);
  }
`

const DUST_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    vec2 d = gl_PointCoord - 0.5;
    float r = length(d);
    float core = smoothstep(0.5, 0.0, r);
    gl_FragColor = vec4(uColor * core * 2.4, core * vAlpha * 0.95);
  }
`

export interface DioramaHandle {
  group: THREE.Group
  update: (elapsed: number, delta: number) => void
  setReveal: (progress: number) => void
  dispose: () => void
}

export function createDiorama(): DioramaHandle {
  const group = new THREE.Group()
  const disposables: Array<{ dispose: () => void }> = []
  const track = <T extends { dispose: () => void }>(item: T) => {
    disposables.push(item)
    return item
  }

  // ---------- 地面（悬浮平台，整体在卡面之后） ----------
  const groundGeo = track(new THREE.CylinderGeometry(0.86, 0.94, 0.14, 48))
  const groundMat = track(
    new THREE.MeshStandardMaterial({ color: 0x17131f, roughness: 0.92, metalness: 0.18 }),
  )
  const ground = new THREE.Mesh(groundGeo, groundMat)
  ground.position.y = -0.97
  group.add(ground)

  // 接触阴影：没有实时阴影，用一张径向渐变贴图把角色「踩」在地面上。
  const shadowCanvas = document.createElement('canvas')
  shadowCanvas.width = 128
  shadowCanvas.height = 128
  const shadowContext = shadowCanvas.getContext('2d')
  if (shadowContext) {
    const gradient = shadowContext.createRadialGradient(64, 64, 4, 64, 64, 62)
    gradient.addColorStop(0, 'rgba(0,0,0,0.9)')
    gradient.addColorStop(0.55, 'rgba(0,0,0,0.38)')
    gradient.addColorStop(1, 'rgba(0,0,0,0)')
    shadowContext.fillStyle = gradient
    shadowContext.fillRect(0, 0, 128, 128)
  }
  const shadowTexture = track(new THREE.CanvasTexture(shadowCanvas))
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 0.62),
    track(
      new THREE.MeshBasicMaterial({
        map: shadowTexture,
        transparent: true,
        depthWrite: false,
        opacity: 0.85,
      }),
    ),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.set(0, -0.895, 0.06)
  group.add(shadow)

  // ---------- 地面冲击环 ----------
  const rings: Array<{ mesh: THREE.Mesh; phase: number; speed: number }> = []
  for (let i = 0; i < 3; i += 1) {
    const geo = track(new THREE.RingGeometry(0.62, 0.66, 72))
    const mat = track(
      new THREE.MeshBasicMaterial({
        color: 0xffb347,
        transparent: true,
        opacity: 0.4,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    )
    const mesh = new THREE.Mesh(geo, mat)
    mesh.rotation.x = -Math.PI / 2
    mesh.position.set(0, -0.9, -0.4)
    group.add(mesh)
    rings.push({ mesh, phase: i / 3, speed: 0.32 + i * 0.06 })
  }

  // ---------- 碎石：悬浮石与地面碎块 ----------
  const rockGeo = track(new THREE.DodecahedronGeometry(1, 0))
  const rockMat = track(new THREE.MeshStandardMaterial({ color: 0x2a2333, roughness: 0.85, metalness: 0.25 }))
  const rockCount = 34
  const rocks = track(new THREE.InstancedMesh(rockGeo, rockMat, rockCount))
  const rockSeeds: Array<{ x: number; y: number; z: number; size: number; speed: number; phase: number }> = []
  let seed = 7
  const random = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  for (let i = 0; i < rockCount; i += 1) {
    const angle = random() * Math.PI * 2
    const radius = 0.72 + random() * 0.85
    rockSeeds.push({
      x: Math.cos(angle) * radius,
      y: -0.8 + random() * 1.35,
      z: -0.15 - random() * 0.85,
      size: 0.035 + random() * 0.075,
      speed: 0.25 + random() * 0.6,
      phase: random() * Math.PI * 2,
    })
  }
  group.add(rocks)
  rocks.frustumCulled = false

  const dummy = new THREE.Object3D()
  const updateRocks = (elapsed: number) => {
    rockSeeds.forEach((data, index) => {
      dummy.position.set(
        data.x + Math.sin(elapsed * data.speed * 0.6 + data.phase) * 0.05,
        data.y + Math.sin(elapsed * data.speed + data.phase) * 0.09,
        data.z + Math.cos(elapsed * data.speed * 0.5 + data.phase) * 0.04,
      )
      dummy.rotation.set(
        elapsed * data.speed * 0.4 + data.phase,
        elapsed * data.speed * 0.6,
        elapsed * data.speed * 0.3,
      )
      dummy.scale.setScalar(data.size)
      dummy.updateMatrix()
      rocks.setMatrixAt(index, dummy.matrix)
    })
    rocks.instanceMatrix.needsUpdate = true
  }
  updateRocks(0)

  // ---------- 气焰柱 ----------
  const auraGeo = track(new THREE.CylinderGeometry(0.34, 0.56, 2.25, 64, 1, true))
  const auraMat = track(
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uBoost: { value: 0 },
        uColorA: { value: new THREE.Color(0xffd76a) },
        uColorB: { value: new THREE.Color(0xff6a1f) },
      },
      vertexShader: AURA_VERTEX,
      fragmentShader: AURA_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    }),
  )
  const aura = new THREE.Mesh(auraGeo, auraMat)
  aura.position.y = 0.13
  group.add(aura)

  // ---------- 能量粒子 ----------
  const particleCount = 620
  const positions = new Float32Array(particleCount * 3)
  const scales = new Float32Array(particleCount)
  const speeds = new Float32Array(particleCount)
  const phases = new Float32Array(particleCount)
  for (let i = 0; i < particleCount; i += 1) {
    const angle = random() * Math.PI * 2
    const radius = Math.sqrt(random()) * 0.52
    positions[i * 3] = Math.cos(angle) * radius
    positions[i * 3 + 1] = -0.9
    positions[i * 3 + 2] = Math.sin(angle) * radius
    scales[i] = 0.4 + random() * 1.5
    speeds[i] = 0.09 + random() * 0.16
    phases[i] = random()
  }
  const particleGeo = track(new THREE.BufferGeometry())
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  particleGeo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1))
  particleGeo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1))
  particleGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1))
  const particleMat = track(
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: 14 },
        uColor: { value: new THREE.Color(0xffc247) },
      },
      vertexShader: DUST_VERTEX,
      fragmentShader: DUST_FRAGMENT,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  )
  const particles = new THREE.Points(particleGeo, particleMat)
  group.add(particles)

  // ---------- 电光 ----------
  const boltCount = 3
  const boltSegments = 16
  const bolts: THREE.Line[] = []
  for (let i = 0; i < boltCount; i += 1) {
    const geo = track(new THREE.BufferGeometry())
    geo.setAttribute(
      'position',
      new THREE.BufferAttribute(new Float32Array((boltSegments + 1) * 3), 3),
    )
    const mat = track(
      new THREE.LineBasicMaterial({
        color: 0xfff3c4,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    )
    const line = new THREE.Line(geo, mat)
    group.add(line)
    bolts.push(line)
  }

  const updateBolts = (elapsed: number) => {
    bolts.forEach((bolt, boltIndex) => {
      const attribute = bolt.geometry.getAttribute('position') as THREE.BufferAttribute
      const offset = boltIndex * 2.1
      for (let i = 0; i <= boltSegments; i += 1) {
        const t = i / boltSegments
        const angle = elapsed * 1.6 + offset + t * 2.4
        const radius = 0.3 + Math.sin(t * Math.PI) * 0.22
        attribute.setXYZ(
          i,
          Math.cos(angle) * radius + (Math.random() - 0.5) * 0.05,
          -0.85 + t * 1.95,
          Math.sin(angle) * radius + (Math.random() - 0.5) * 0.05,
        )
      }
      attribute.needsUpdate = true
    })
  }

  let revealProgress = 0

  const update = (elapsed: number, _delta: number) => {
    auraMat.uniforms.uTime.value = elapsed
    auraMat.uniforms.uBoost.value = revealProgress * 1.4
    particleMat.uniforms.uTime.value = elapsed
    updateRocks(elapsed)
    updateBolts(elapsed)

    rings.forEach(({ mesh, phase, speed }) => {
      const t = (elapsed * speed + phase) % 1
      mesh.scale.setScalar(0.35 + t * 1.5)
      const material = mesh.material as THREE.MeshBasicMaterial
      material.opacity = (1 - t) * (0.22 + revealProgress * 0.5)
    })

    aura.scale.setScalar(1 + Math.sin(elapsed * 2.1) * 0.015 + revealProgress * 0.08)
    particles.rotation.y = elapsed * 0.06
  }

  const setReveal = (progress: number) => {
    revealProgress = progress
  }

  const dispose = () => {
    disposables.forEach((item) => item.dispose())
  }

  return { group, update, setReveal, dispose }
}
