import * as THREE from 'three'

/**
 * 单图动态全息卡牌场景。
 *
 * 整卡的透视与摆动由组件用 CSS transform 完成，本场景只负责渲染卡面：
 * 一张原画纹理 + 自定义着色器，实现卡内视差、呼吸、能量流动、星芒光粒与全息镀闪。
 *
 * 单张图片没有真实分层，视差通过「边缘位移大、中心位移小」的径向权重模拟纵深；
 * 要获得遮挡变化与部件独立运动，需要拆分原画图层，详见 docs/动态全息卡牌制作指南.md。
 */

/** 卡面各级效果强度，对应参照游戏的 1～5 级卡面 */
export interface HoloCardLevels {
  /** 2 级 立体效果：卡内视差强度 */
  parallax: number
  /** 3 级 动态画面：呼吸与能量流动强度 */
  dynamic: number
  /** 4 级 专属特效：星芒与漂浮光粒强度 */
  effects: number
  /** 5 级 镀闪卡面：全息镀层与扫光强度 */
  foil: number
}

export interface HoloCardHandle {
  setLevels(levels: HoloCardLevels): void
  /** 点击脉冲：短暂增强特效与镀闪 */
  pulse(): void
  resize(): void
  dispose(): void
}

export interface HoloCardSceneOptions {
  /** 原画地址 */
  art: string
  /** 卡面宽高比（宽 / 高），用于计算原画取样窗口 */
  ratio: number
  /** 首帧绘制完成后显示画布 */
  onReady?: () => void
  /** 纹理加载失败回调 */
  onError?: () => void
}

/** 整卡摆动幅度上限（度）：CSS 侧按 tilt * 上限 旋转 */
const MAX_TILT_X_DEG = 7
const MAX_TILT_Y_DEG = 4.5
/** 像素比上限，保护高 DPR 设备的性能与发热 */
const DPR_CAP = 2
/** 取样窗口相对 cover 窗口的缩小倍数，为视差位移留出边缘余量 */
const OVERSCAN = 1.14

const vertexShader = /* glsl */ `
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

const fragmentShader = /* glsl */ `
precision highp float;

uniform sampler2D uTex;
uniform float uTime;
uniform vec2 uTilt;      // -1..1 整卡倾角
uniform vec2 uPointer;   // 0..1 指针在卡面内的位置
uniform float uParallax; // 2级 视差强度
uniform float uDynamic;  // 3级 动态强度
uniform float uEffects;  // 4级 特效强度
uniform float uFoil;     // 5级 镀闪强度
uniform float uPulse;    // 0..1 点击脉冲
uniform vec2 uUvCenter;  // 原画取样窗口中心
uniform vec2 uUvScale;   // 原画取样窗口大小（含 overscan）

varying vec2 vUv;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0) - r;
}

// 网格化星芒：随机格点亮，核心亮点 + 十字闪光
float sparkle(vec2 uv, float t, float cells) {
  vec2 g = uv * cells;
  vec2 id = floor(g);
  vec2 f = fract(g) - 0.5;
  float h = hash(id);
  float on = step(0.86, h);
  vec2 off = (vec2(hash(id + 7.31), hash(id + 3.17)) - 0.5) * 0.7;
  vec2 d = f - off;
  float tw = 0.35 + 0.65 * sin(t * (1.5 + h * 3.0) + h * 6.2831);
  float core = 1.0 - smoothstep(0.0, 0.13, length(d));
  float cross = (1.0 - smoothstep(0.0, 0.016, abs(d.x))) + (1.0 - smoothstep(0.0, 0.016, abs(d.y)));
  cross *= 1.0 - smoothstep(0.0, 0.09, length(d));
  return on * tw * (core + cross * 0.65);
}

// 缓慢上浮的蓝色光粒
float orbs(vec2 uv, float t) {
  vec2 q = uv * vec2(7.0, 11.0) + vec2(t * 0.03, -t * 0.10);
  vec2 id = floor(q);
  vec2 f = fract(q) - 0.5;
  float h = hash(id);
  float on = step(0.80, h);
  float tw = 0.45 + 0.55 * sin(t * (0.8 + h * 1.6) + h * 6.2831);
  return on * tw * (1.0 - smoothstep(0.0, 0.24, length(f)));
}

void main() {
  vec2 c = vUv - 0.5;

  // 2级 视差：边缘位移大、中心几乎不动，制造卡内纵深错觉
  float depth = smoothstep(0.06, 0.72, length(c));
  vec2 uv = uUvCenter + (vUv - 0.5) * uUvScale;
  uv += uTilt * (0.012 + 0.050 * depth) * uParallax;

  // 3级 呼吸 + 点击脉冲：极轻微缩放
  float breathe = 1.0 + 0.004 * uDynamic * sin(uTime * 0.85) + 0.006 * uPulse * sin(uTime * 9.0);
  uv = uUvCenter + (uv - uUvCenter) * breathe;

  vec3 col = texture2D(uTex, clamp(uv, vec2(0.0015), vec2(0.9985))).rgb;
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  float sat = max(max(col.r, col.g), col.b) - min(min(col.r, col.g), col.b);

  // 3级 能量流动：高饱和区域（气焰、能量光）随时间明暗呼吸
  float energy = smoothstep(0.20, 0.55, sat) * (1.0 - smoothstep(0.62, 0.92, lum));
  col *= 1.0 + 0.11 * uDynamic * energy * (0.5 + 0.5 * sin(uTime * 1.35 + (vUv.x + vUv.y) * 9.0));

  // 轻微调色：提亮、压暗部
  col = pow(max(col, vec3(0.0)), vec3(1.03)) * 1.045;

  // 4级 星芒与光粒
  if (uEffects > 0.001) {
    float s = sparkle(vUv, uTime, 26.0) + sparkle(vUv * 0.55 + 3.71, uTime * 1.25, 14.0) * 0.6;
    col += vec3(1.0, 0.99, 0.96) * s * (0.85 + 1.2 * uPulse) * uEffects;
    float o = orbs(vUv, uTime) * (1.0 + uPulse);
    col += vec3(0.42, 0.62, 1.0) * o * 0.38 * uEffects;
  }

  // 指针扫光与柔和高光：4级起生效，5级更强
  float lit = max(uFoil, uEffects * 0.55);
  if (lit > 0.001) {
    float sweep = 1.0 - smoothstep(0.0, 0.17, abs((vUv.x - uPointer.x * 0.85 - 0.075) - (vUv.y - 0.5) * 0.42));
    col += vec3(1.0, 0.97, 0.90) * sweep * (0.10 + 0.14 * uFoil) * lit;
    col += vec3(0.75, 0.85, 1.0) * (1.0 - smoothstep(0.0, 0.42, length(vUv - uPointer))) * 0.07 * lit;
  }

  // 5级 全息镀层随倾角呈现柔和的虹彩光带
  if (uFoil > 0.001) {
    float ang = uTilt.x * 2.2 + uTilt.y * 1.5 + uTime * 0.05;
    vec3 rainbow = 0.5 + 0.5 * cos(6.28318 * (vec3(0.0, 0.33, 0.67) + ang + length(c) * 1.5 + vUv.y * 0.7));
    float band = smoothstep(0.30, 0.95, sin((vUv.x * 2.0 - vUv.y * 1.25) * 4.2 + ang * 2.6) * 0.5 + 0.5);
    float viewBoost = mix(0.35, 1.0, clamp(length(uTilt) * 1.5 + uPulse * 0.8, 0.0, 1.0));
    float foilMask = band * 0.55 * viewBoost;
    // 高亮区域（面部等）减弱镀闪，保持角色可读性
    foilMask *= mix(1.0, 0.30, smoothstep(0.52, 0.85, lum));
    col += rainbow * foilMask * 0.40 * uFoil;
  }

  // 内框浮雕线：受光侧更亮，5级与脉冲时更明显
  float box = sdRoundBox(c, vec2(0.452, 0.462), 0.045);
  float frame = 1.0 - smoothstep(0.0, 0.006, abs(box));
  float frameLit = 0.5 + 0.5 * dot(normalize(uTilt + vec2(0.0001)), normalize(c + vec2(0.0001)));
  col = mix(col, vec3(1.0, 0.98, 0.93), frame * (0.06 + 0.30 * frameLit) * (0.30 + 0.70 * uFoil + 0.4 * uPulse));

  // 暗角
  col *= mix(0.80, 1.0, smoothstep(0.35, 0.92, length(c)));

  gl_FragColor = vec4(col, 1.0);
}
`

export function createHoloCardScene(host: HTMLElement, options: HoloCardSceneOptions): HoloCardHandle {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, DPR_CAP))
  renderer.setClearColor(0x000000, 1)
  renderer.domElement.className = 'holo-card-canvas'
  host.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)

  const uniforms = {
    uTex: { value: null as THREE.Texture | null },
    uTime: { value: 0 },
    uTilt: { value: new THREE.Vector2() },
    uPointer: { value: new THREE.Vector2(0.5, 0.62) },
    uParallax: { value: 1 },
    uDynamic: { value: 0 },
    uEffects: { value: 0 },
    uFoil: { value: 0 },
    uPulse: { value: 0 },
    uUvCenter: { value: new THREE.Vector2(0.5, 0.5) },
    uUvScale: { value: new THREE.Vector2(1, 1) },
  }

  const geometry = new THREE.PlaneGeometry(2, 2)
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader })
  const mesh = new THREE.Mesh(geometry, material)
  scene.add(mesh)

  let disposed = false
  let textureReady = false
  let inView = true
  let raf = 0
  let pulseValue = 0

  function computeCoverWindow(imageWidth: number, imageHeight: number) {
    const imageRatio = imageWidth / imageHeight
    const cardRatio = options.ratio
    let width: number
    let height: number
    if (imageRatio >= cardRatio) {
      // 原画相对更宽：纵向撑满，左右留余量
      height = 1 / OVERSCAN
      width = (cardRatio / imageRatio) / OVERSCAN
    } else {
      // 原画相对更高：横向撑满，上下裁切
      width = 1 / OVERSCAN
      height = (imageRatio / cardRatio) / OVERSCAN
    }
    uniforms.uUvScale.value.set(width, height)
    // 纵向裁切时窗口略偏上，保留发型与面部
    uniforms.uUvCenter.value.set(0.5, imageRatio >= cardRatio ? 0.5 : 0.52)
  }

  new THREE.TextureLoader().load(
    options.art,
    (texture) => {
      if (disposed) {
        texture.dispose()
        return
      }
      texture.minFilter = THREE.LinearFilter
      texture.generateMipmaps = false
      texture.wrapS = THREE.ClampToEdgeWrapping
      texture.wrapT = THREE.ClampToEdgeWrapping
      uniforms.uTex.value = texture
      const image = texture.image as { width: number; height: number } | undefined
      if (image && image.width > 0 && image.height > 0) {
        computeCoverWindow(image.width, image.height)
      }
      // 首帧绘制完成后再替换静态底图，避免两个取景窗口交叠。
      textureReady = true
      renderer.render(scene, camera)
      options.onReady?.()
    },
    undefined,
    () => {
      if (!disposed) options.onError?.()
    },
  )

  // —— 指针与倾角：指针优先，空闲时自动摆动 ——
  const pointerTarget = new THREE.Vector2(0, 0) // -1..1
  const pointerUvTarget = new THREE.Vector2(0.5, 0.62) // 0..1，y 轴翻转
  const smoothedPointerUv = new THREE.Vector2(0.5, 0.62)
  const tilt = new THREE.Vector2()
  const tiltTarget = new THREE.Vector2()
  let pointerActive = false

  function onPointerMove(event: PointerEvent) {
    const rect = host.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    const y = ((event.clientY - rect.top) / rect.height) * 2 - 1
    pointerTarget.set(x, y)
    pointerUvTarget.set((x + 1) / 2, 1 - (y + 1) / 2)
    pointerActive = true
  }

  function onPointerLeave() {
    pointerActive = false
    pointerUvTarget.set(0.5, 0.62)
  }

  host.addEventListener('pointermove', onPointerMove)
  host.addEventListener('pointerleave', onPointerLeave)

  // —— 渲染循环：页面隐藏或离开视口时暂停 ——
  let lastFrame: number | null = null
  let time = 0

  function tick(now: number) {
    raf = requestAnimationFrame(tick)
    const delta = Math.min((now - (lastFrame ?? now)) / 1000, 0.05)
    lastFrame = now
    time += delta

    if (pointerActive) {
      tiltTarget.copy(pointerTarget)
      tilt.lerp(tiltTarget, 1 - Math.exp(-delta * 4.2))
    } else {
      // 自动待机摆动：约 6～12 秒一组的多频叠加，避免机械往返
      tiltTarget.set(Math.sin(time * 0.52) * 0.62, Math.cos(time * 0.34) * 0.3 + Math.sin(time * 0.9) * 0.06)
      tilt.lerp(tiltTarget, 1 - Math.exp(-delta * 2.6))
    }
    smoothedPointerUv.lerp(pointerUvTarget, 1 - Math.exp(-delta * 6))

    pulseValue *= Math.exp(-delta * 2.4)

    uniforms.uTilt.value.copy(tilt)
    uniforms.uPointer.value.copy(smoothedPointerUv)
    uniforms.uTime.value = time
    uniforms.uPulse.value = pulseValue

    // 整卡旋转交给 CSS，画布保持铺满卡面
    host.style.transform = `perspective(1100px) rotateY(${(tilt.x * MAX_TILT_X_DEG).toFixed(3)}deg) rotateX(${(-tilt.y * MAX_TILT_Y_DEG).toFixed(3)}deg)`

    if (textureReady) renderer.render(scene, camera)
  }

  function startLoop() {
    if (disposed || raf || document.hidden || !inView) return
    lastFrame = null
    raf = requestAnimationFrame(tick)
  }

  function stopLoop() {
    if (raf) {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }

  function resize() {
    const width = host.clientWidth
    const height = host.clientHeight
    if (width === 0 || height === 0) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, DPR_CAP))
    renderer.setSize(width, height, false)
  }

  function onVisibilityChange() {
    if (document.hidden) stopLoop()
    else startLoop()
  }

  document.addEventListener('visibilitychange', onVisibilityChange)

  let intersectionObserver: IntersectionObserver | null = null
  if (typeof IntersectionObserver !== 'undefined') {
    intersectionObserver = new IntersectionObserver((entries) => {
      inView = entries.some((entry) => entry.isIntersecting)
      if (inView && !document.hidden) startLoop()
      else stopLoop()
    })
    intersectionObserver.observe(host)
  }

  startLoop()
  resize()

  return {
    setLevels(levels: HoloCardLevels) {
      uniforms.uParallax.value = levels.parallax
      uniforms.uDynamic.value = levels.dynamic
      uniforms.uEffects.value = levels.effects
      uniforms.uFoil.value = levels.foil
    },
    pulse() {
      pulseValue = 1
    },
    resize,
    dispose() {
      disposed = true
      stopLoop()
      document.removeEventListener('visibilitychange', onVisibilityChange)
      host.removeEventListener('pointermove', onPointerMove)
      host.removeEventListener('pointerleave', onPointerLeave)
      intersectionObserver?.disconnect()
      host.style.transform = ''
      uniforms.uTex.value?.dispose()
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
