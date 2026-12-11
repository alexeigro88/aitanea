import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutlinePass } from 'three/examples/jsm/postprocessing/OutlinePass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { State, type Quality } from '../core/State';

// Colour grading + vignette, applied in linear space before tone mapping.
const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTint: { value: new THREE.Color(1.06, 1.0, 0.9) },
    uShadowTint: { value: new THREE.Color(0.06, 0.02, 0.07) },
    uSaturation: { value: 1.18 },
    uContrast: { value: 1.06 },
    uVignette: { value: 0.42 },
  },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform vec3 uTint; uniform vec3 uShadowTint;
    uniform float uSaturation; uniform float uContrast; uniform float uVignette;
    varying vec2 vUv;
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      vec3 col = c.rgb * uTint;
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(l), col, uSaturation);
      col = (col - 0.18) * uContrast + 0.18;
      col += uShadowTint * (1.0 - smoothstep(0.0, 0.35, l));
      vec2 d = vUv - 0.5;
      float v = smoothstep(0.35, 0.95, length(d * vec2(1.0, 0.9)) * 1.25);
      col *= 1.0 - v * uVignette;
      gl_FragColor = vec4(max(col, 0.0), c.a);
    }`,
};

export interface Grade {
  tint: [number, number, number];
  shadow: [number, number, number];
  saturation: number;
  contrast: number;
  vignette: number;
  exposure: number;
  bloom: number;
}

export class Renderer {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(68, 1, 0.05, 60);
  overlayScene = new THREE.Scene();
  overlayCamera = new THREE.PerspectiveCamera(40, 1, 0.05, 20);
  overlayActive = false;
  private composer!: EffectComposer;
  private bloom!: UnrealBloomPass;
  private outline!: OutlinePass;
  private gtao: GTAOPass | null = null;
  private grade!: ShaderPass;
  private quality: Quality = 'medium';
  particleScale = 1;

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.info.autoReset = false;
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.28;
    this.overlayScene.environment = this.scene.environment;
    this.overlayScene.environmentIntensity = 0.6;
    this.scene.add(this.camera);
    this.build(State.settings.quality);
    window.addEventListener('resize', () => this.resize());
    State.on((ev) => {
      if (ev === 'settings' && State.settings.quality !== this.quality) this.build(State.settings.quality);
    });
  }

  private build(q: Quality) {
    this.quality = q;
    const scale = q === 'low' ? 0.75 : q === 'medium' ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    this.particleScale = q === 'low' ? 0.3 : q === 'medium' ? 0.6 : 1;
    this.renderer.setPixelRatio(scale);
    const w = window.innerWidth,
      h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.renderer.shadowMap.enabled = true;
    const size = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: q === 'low' ? 0 : 4 });
    this.composer?.dispose();
    this.composer = new EffectComposer(this.renderer, rt);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.gtao = null;
    if (q !== 'low') {
      const g = new GTAOPass(this.scene, this.camera, w, h);
      // Smoke, light beams, glass and secret ink must not take part in ambient occlusion.
      const hidden: THREE.Object3D[] = [];
      const anyG = g as any;
      const origHide = anyG._overrideVisibility.bind(g);
      const origShow = anyG._restoreVisibility.bind(g);
      anyG._overrideVisibility = () => {
        origHide();
        this.scene.traverse((o) => {
          const m = (o as THREE.Mesh).material as THREE.Material | undefined;
          if (o.visible && ((o as any).isSprite || (m && !Array.isArray(m) && m.transparent && !m.depthWrite))) {
            o.visible = false;
            hidden.push(o);
          }
        });
      };
      anyG._restoreVisibility = () => {
        origShow();
        for (const o of hidden) o.visible = true;
        hidden.length = 0;
      };
      g.updateGtaoMaterial({ radius: 0.35, distanceExponent: 1.5, thickness: 1.2, scale: 1.1, samples: q === 'high' ? 16 : 8 });
      g.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 4, rings: 2, samples: q === 'high' ? 16 : 8 });
      g.blendIntensity = 0.9;
      this.gtao = g;
      this.composer.addPass(g);
    }
    this.bloom = new UnrealBloomPass(new THREE.Vector2(w, h), q === 'low' ? 0.45 : 0.6, 0.5, 1.25);
    this.composer.addPass(this.bloom);
    this.outline = new OutlinePass(new THREE.Vector2(w, h), this.scene, this.camera);
    this.outline.edgeStrength = 2.6;
    this.outline.edgeGlow = 0.25;
    this.outline.edgeThickness = 1.1;
    this.outline.pulsePeriod = 1.6;
    this.outline.visibleEdgeColor.set('#ffe9a8');
    this.outline.hiddenEdgeColor.set('#6b5320');
    this.composer.addPass(this.outline);
    const oldGrade = this.grade;
    this.grade = new ShaderPass(GradeShader);
    if (oldGrade) for (const k of Object.keys(GradeShader.uniforms)) if (k !== 'tDiffuse') this.grade.uniforms[k].value = oldGrade.uniforms[k].value;
    this.composer.addPass(this.grade);
    this.composer.addPass(new OutputPass());
    this.resize();
  }

  setGrade(g: Grade) {
    const u = this.grade.uniforms;
    u.uTint.value = new THREE.Color(...g.tint);
    u.uShadowTint.value = new THREE.Color(...g.shadow);
    u.uSaturation.value = g.saturation;
    u.uContrast.value = g.contrast;
    u.uVignette.value = g.vignette;
    this.renderer.toneMappingExposure = g.exposure;
    this.bloom.strength = g.bloom * (this.quality === 'low' ? 0.8 : 1);
  }

  setOutlined(objs: THREE.Object3D[]) {
    this.outline.selectedObjects = objs;
  }

  resize() {
    const w = window.innerWidth,
      h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.composer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.overlayCamera.aspect = w / h;
    this.overlayCamera.updateProjectionMatrix();
  }

  render(dt: number) {
    this.renderer.info.reset();
    this.composer.render(dt);
    if (this.overlayActive) {
      const r = this.renderer;
      const auto = r.autoClear;
      r.autoClear = false;
      r.clearDepth();
      r.render(this.overlayScene, this.overlayCamera);
      r.autoClear = auto;
    }
  }

  get info() {
    return this.renderer.info;
  }
}
