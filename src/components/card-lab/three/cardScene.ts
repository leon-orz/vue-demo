import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js'
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js'

import { createDiorama } from './diorama'
import { createSaiyanFigure } from './saiyanFigure'

export interface CardSceneHandle {
  readonly canvas: HTMLCanvasElement
  setPointer: (x: number, y: number) => void
  reveal: () => void
  resize: () => void
  dispose: () => void
}

const CARD_WIDTH = 1.44
const CARD_HEIGHT = 1.92
const BASE_CAMERA_Z = 3.35

const HOLO_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vViewDir;
  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    vViewDir = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const HOLO_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vViewDir;

  vec3 hsv2rgb(vec3 c) {
    vec4 k = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
    vec3 p = abs(fract(c.xxx + k.xyz) * 6.0 - k.www);
    return c.z * mix(k.xxx, clamp(p - k.xxx, 0.0, 1.0), c.y);
  }

  void main() {
    float angle = atan(vViewDir.y, vViewDir.x);
    float band = vUv.x * 0.85 + vUv.y * 0.55 + angle * 0.4 + uTime * 0.16;
    vec3 rainbow = hsv2rgb(vec3(fract(band * 1.7), 0.5, 1.0));
    float scan = 0.5 + 0.5 * sin((vUv.x + vUv.y) * 170.0 - uTime * 2.2);
    float sparkle = smoothstep(0.88, 1.0, sin(uTime * 5.0 + vUv.x * 240.0 + vUv.y * 170.0));
    float edge = smoothstep(0.0, 0.12, min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)));
    float alpha = (0.03 + scan * 0.02 + sparkle * 0.2) * (0.25 + edge * 0.75) * uOpacity;
    gl_FragColor = vec4(rainbow * (0.8 + sparkle * 1.6), alpha);
  }
`

function traceRoundedRect(
  target: THREE.Shape | THREE.Path,
  width: number,
  height: number,
  radius: number,
) {
  const halfWidth = width / 2
  const halfHeight = height / 2
  target.moveTo(-halfWidth + radius, -halfHeight)
  target.lineTo(halfWidth - radius, -halfHeight)
  target.quadraticCurveTo(halfWidth, -halfHeight, halfWidth, -halfHeight + radius)
  target.lineTo(halfWidth, halfHeight - radius)
  target.quadraticCurveTo(halfWidth, halfHeight, halfWidth - radius, halfHeight)
  target.lineTo(-halfWidth + radius, halfHeight)
  target.quadraticCurveTo(-halfWidth, halfHeight, -halfWidth, halfHeight - radius)
  target.lineTo(-halfWidth, -halfHeight + radius)
  target.quadraticCurveTo(-halfWidth, -halfHeight, -halfWidth + radius, -halfHeight)
}

function createEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer)
  const envScene = new THREE.Scene()

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(8, 32, 32),
    new THREE.MeshBasicMaterial({ color: 0x0b0918, side: THREE.BackSide }),
  )
  envScene.add(dome)

  const panel = (color: number, position: [number, number, number], size: [number, number]) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(size[0], size[1]),
      new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }),
    )
    mesh.position.set(...position)
    mesh.lookAt(0, 0, 0)
    envScene.add(mesh)
  }
  panel(0xffe2a0, [-3.2, 2.6, 2.4], [3.4, 3.4])
  panel(0xa06cff, [3.6, 1.2, -1.4], [3.2, 4.2])
  panel(0xff8a3c, [0.2, -2.8, 2.8], [4.2, 1.8])
  panel(0x63c7ff, [0.4, 2.4, -4.2], [5, 2.2])

  const target = pmrem.fromScene(envScene, 0.06)

  envScene.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.geometry.dispose()
      const material = object.material as THREE.Material
      material.dispose()
    }
  })
  pmrem.dispose()
  return target.texture
}

export function createCardScene(container: HTMLElement): CardSceneHandle {
  const canvas = document.createElement('canvas')
  canvas.style.display = 'block'
  canvas.style.width = '100%'
  canvas.style.height = '100%'
  container.appendChild(canvas)

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.setClearColor(0x06050d, 1)
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.12

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x06050d)

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 40)
  camera.position.set(0, 0.14, BASE_CAMERA_Z)
  camera.lookAt(0, 0.02, 0)

  const envTexture = createEnvironment(renderer)
  scene.environment = envTexture

  // ---------- 灯光 ----------
  const key = new THREE.DirectionalLight(0xffe6b8, 2.6)
  key.position.set(-2.4, 3.2, 3.4)
  scene.add(key)

  const warmRim = new THREE.PointLight(0xffa53c, 22, 9, 2)
  warmRim.position.set(1.4, 1.5, -2.1)
  scene.add(warmRim)

  const coolFill = new THREE.PointLight(0x5aa9ff, 9, 9, 2)
  coolFill.position.set(2.6, 0.2, 2.2)
  scene.add(coolFill)

  scene.add(new THREE.AmbientLight(0x2c2540, 0.8))

  // ---------- 背景光晕 ----------
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uColor: { value: new THREE.Color(0x5a3a12) } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying vec2 vUv;
        void main() {
          float d = distance(vUv, vec2(0.5));
          float glow = smoothstep(0.5, 0.0, d);
          gl_FragColor = vec4(uColor * glow * 0.7, glow * 0.55);
        }
      `,
    }),
  )
  backdrop.position.set(0, 0.2, -7)
  scene.add(backdrop)

  // ---------- 卡框 ----------
  const cardGroup = new THREE.Group()
  scene.add(cardGroup)

  const frameShape = new THREE.Shape()
  traceRoundedRect(frameShape, CARD_WIDTH, CARD_HEIGHT, 0.1)
  const frameHole = new THREE.Path()
  traceRoundedRect(frameHole, CARD_WIDTH - 0.16, CARD_HEIGHT - 0.16, 0.075)
  frameShape.holes.push(frameHole)

  const frameGeometry = new THREE.ExtrudeGeometry(frameShape, {
    depth: 0.07,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 28,
  })
  frameGeometry.translate(0, 0, -0.035)

  const frameMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xd9a441,
    metalness: 1,
    roughness: 0.26,
    envMapIntensity: 1.5,
    clearcoat: 0.85,
    clearcoatRoughness: 0.18,
    iridescence: 0.75,
    iridescenceIOR: 1.3,
    iridescenceThicknessRange: [140, 620],
  })
  const frame = new THREE.Mesh(frameGeometry, frameMaterial)
  cardGroup.add(frame)

  // 内圈暗金压边，增加层次
  const innerShape = new THREE.Shape()
  traceRoundedRect(innerShape, CARD_WIDTH - 0.1, CARD_HEIGHT - 0.1, 0.085)
  const innerHole = new THREE.Path()
  traceRoundedRect(innerHole, CARD_WIDTH - 0.17, CARD_HEIGHT - 0.17, 0.078)
  innerShape.holes.push(innerHole)
  const innerGeometry = new THREE.ExtrudeGeometry(innerShape, {
    depth: 0.012,
    bevelEnabled: false,
    curveSegments: 24,
  })
  const innerFrame = new THREE.Mesh(
    innerGeometry,
    new THREE.MeshPhysicalMaterial({
      color: 0x6e4a16,
      metalness: 1,
      roughness: 0.36,
      envMapIntensity: 1.2,
    }),
  )
  innerFrame.position.z = 0.052
  cardGroup.add(innerFrame)

  // ---------- 框内场景 ----------
  const diorama = createDiorama()
  diorama.group.position.z = -0.95
  cardGroup.add(diorama.group)

  const figure = createSaiyanFigure()
  figure.scale.setScalar(0.9)
  figure.position.set(0, -0.03, -0.95)
  cardGroup.add(figure)

  // ---------- 卡面镀闪玻璃 ----------
  const holoMaterial = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uOpacity: { value: 1 } },
    vertexShader: HOLO_VERTEX,
    fragmentShader: HOLO_FRAGMENT,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const holoPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(CARD_WIDTH - 0.18, CARD_HEIGHT - 0.18),
    holoMaterial,
  )
  holoPlane.position.z = 0.058
  cardGroup.add(holoPlane)

  // ---------- 后处理 ----------
  const composer = new EffectComposer(renderer)
  composer.addPass(new RenderPass(scene, camera))

  const bokeh = new BokehPass(scene, camera, { focus: BASE_CAMERA_Z, aperture: 0.0009, maxblur: 0.007 })
  composer.addPass(bokeh)

  const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.85, 0.55, 0.72)
  composer.addPass(bloom)

  composer.addPass(new OutputPass())

  // ---------- 状态 ----------
  const pointer = { x: 0, y: 0 }
  const smooth = { x: 0, y: 0 }
  const clock = new THREE.Clock()
  let elapsed = 0
  let raf = 0
  let revealStart = -1
  let disposed = false
  const bokehUniforms = bokeh.uniforms as { focus: { value: number } }

  const getSize = () => {
    const width = Math.max(container.clientWidth, 1)
    const height = Math.max(container.clientHeight, 1)
    return { width, height }
  }

  const resize = () => {
    const { width, height } = getSize()
    const dpr = Math.min(window.devicePixelRatio || 1, width < 720 ? 1.5 : 2)
    renderer.setPixelRatio(dpr)
    renderer.setSize(width, height, false)
    composer.setPixelRatio(dpr)
    composer.setSize(width, height)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }
  resize()

  const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)
  const easeOutBack = (t: number) => {
    const c1 = 1.4
    const c3 = c1 + 1
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
  }

  const tick = () => {
    if (disposed) return
    const delta = Math.min(clock.getDelta(), 0.05)
    elapsed += delta

    smooth.x += (pointer.x - smooth.x) * 0.08
    smooth.y += (pointer.y - smooth.y) * 0.08

    // 揭晓时间线
    let reveal = 0
    if (revealStart >= 0) {
      reveal = Math.min((elapsed - revealStart) / 2.6, 1)
      if (reveal >= 1) revealStart = -1
    }
    const eased = reveal > 0 ? easeOutCubic(Math.min(reveal / 0.55, 1)) : 0

    const idleYaw = Math.sin(elapsed * 0.21) * 0.02
    const idlePitch = Math.sin(elapsed * 0.16 + 1.1) * 0.015
    const yaw =
      smooth.x * 0.12 + idleYaw + (reveal > 0 ? THREE.MathUtils.lerp(-0.42, 0, eased) : 0)
    const pitch =
      -smooth.y * 0.08 + idlePitch + (reveal > 0 ? THREE.MathUtils.lerp(0.1, 0, eased) : 0)
    const radius = reveal > 0 ? THREE.MathUtils.lerp(5.6, BASE_CAMERA_Z, eased) : BASE_CAMERA_Z

    camera.position.set(
      Math.sin(yaw) * radius,
      0.08 + Math.sin(pitch) * radius,
      Math.cos(yaw) * radius,
    )
    camera.lookAt(0, 0.02, 0)

    cardGroup.rotation.y = reveal > 0 ? THREE.MathUtils.lerp(-0.65, 0, easeOutBack(Math.min(reveal / 0.7, 1))) : 0
    cardGroup.rotation.x = reveal > 0 ? THREE.MathUtils.lerp(0.12, 0, eased) : 0
    cardGroup.scale.setScalar(reveal > 0 ? THREE.MathUtils.lerp(0.9, 1, eased) : 1)
    cardGroup.position.y = reveal > 0 ? THREE.MathUtils.lerp(-0.12, 0, eased) : 0

    // 呼吸感
    figure.position.y = -0.03 + Math.sin(elapsed * 1.6) * 0.012
    figure.rotation.z = Math.sin(elapsed * 0.9) * 0.012

    const pulse = reveal > 0 ? Math.sin(reveal * Math.PI) : 0
    diorama.setReveal(pulse * 1.2)
    diorama.update(elapsed, delta)

    holoMaterial.uniforms.uTime.value = elapsed
    holoMaterial.uniforms.uOpacity.value = 0.85 + pulse * 1.6

    bloom.strength = 0.85 + pulse * 1.5
    bokehUniforms.focus.value = camera.position.distanceTo(new THREE.Vector3(0, 0.02, -0.95))

    composer.render()
    raf = requestAnimationFrame(tick)
  }

  const onVisibility = () => {
    if (document.hidden) {
      cancelAnimationFrame(raf)
      raf = 0
    } else if (!raf && !disposed) {
      clock.getDelta()
      raf = requestAnimationFrame(tick)
    }
  }
  document.addEventListener('visibilitychange', onVisibility)

  const onWindowResize = () => resize()
  window.addEventListener('resize', onWindowResize)

  raf = requestAnimationFrame(tick)

  const autoRevealTimer = window.setTimeout(() => {
    if (revealStart < 0) revealStart = elapsed
  }, 700)

  return {
    canvas,
    setPointer: (x, y) => {
      pointer.x = THREE.MathUtils.clamp(x, -1, 1)
      pointer.y = THREE.MathUtils.clamp(y, -1, 1)
    },
    reveal: () => {
      revealStart = elapsed
    },
    resize,
    dispose: () => {
      disposed = true
      window.clearTimeout(autoRevealTimer)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('resize', onWindowResize)
      cancelAnimationFrame(raf)
      diorama.dispose()
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.Line) {
          object.geometry.dispose()
          const material = object.material
          if (Array.isArray(material)) material.forEach((item) => item.dispose())
          else material.dispose()
        }
      })
      envTexture.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
      canvas.remove()
    },
  }
}
