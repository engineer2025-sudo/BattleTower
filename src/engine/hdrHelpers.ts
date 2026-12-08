import * as THREE from 'three';

/**
 * Physically-calibrated linear HDR Reflector shader for use inside EffectComposer + OutputPass.
 * Avoids Three.js default ReflectorShader's two HDR bugs:
 *  1) `blendOverlay` explodes wildly when linear HDR pixels exceed 1.0.
 *  2) Inline `<tonemapping_fragment>` + `<colorspace_fragment>` double-gamma encodes reflections
 *     inside a HalfFloatType EffectComposer pipeline, causing blinding milky-white floors.
 */
export function createLinearReflectorShader() {
  return {
    name: 'BattleTowerLinearReflector',
    uniforms: {
      color: { value: null },
      tDiffuse: { value: null },
      textureMatrix: { value: null },
    },
    vertexShader: /* glsl */ `
      uniform mat4 textureMatrix;
      varying vec4 vUv;
      #include <common>
      #include <logdepthbuf_pars_vertex>
      void main() {
        vUv = textureMatrix * vec4(position, 1.0);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        #include <logdepthbuf_vertex>
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 color;
      uniform sampler2D tDiffuse;
      varying vec4 vUv;
      #include <logdepthbuf_pars_fragment>
      void main() {
        #include <logdepthbuf_fragment>
        vec4 base = texture2DProj(tDiffuse, vUv);
        // Soft-compress specular highlights before tinting so reflections stay deep, rich & never flashbang
        vec3 clamped = base.rgb / (vec3(1.0) + base.rgb * 0.55);
        vec3 tinted = clamped * color;
        gl_FragColor = vec4(tinted, 1.0);
      }
    `,
  };
}

/**
 * Generates a rich, calibrated Golden-Hour / Twilight Luxury IBL cubemap via PMREMGenerator.
 * Replaces Three.js RoomEnvironment (which contains a blinding 900-intensity pure white studio PointLight
 * that washes out outdoor metallic gold, marble, glass, and water into blinding white glare).
 */
export function buildGoldenHourEnvTexture(pmrem: THREE.PMREMGenerator): THREE.Texture {
  const envScene = new THREE.Scene();

  // Smooth twilight-to-amber sky hemisphere dome
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float y = d.y;
        vec3 ground = vec3(0.04, 0.03, 0.06);
        vec3 horizon = vec3(0.46, 0.24, 0.16);
        vec3 mid = vec3(0.22, 0.11, 0.24);
        vec3 zenith = vec3(0.06, 0.06, 0.16);

        vec3 col = y < 0.0
          ? mix(horizon * 0.45, ground, smoothstep(0.0, -0.45, y))
          : mix(horizon, mid, smoothstep(0.0, 0.35, y));
        if (y > 0.25) {
          col = mix(col, zenith, smoothstep(0.25, 0.9, y));
        }

        // Focused warm golden sun glint (gives metallic gold & supercar hoods realistic highlights!)
        vec3 sunDir = normalize(vec3(-0.4, 0.28, -0.87));
        float sunDot = max(dot(d, sunDir), 0.0);
        col += vec3(1.4, 0.95, 0.52) * pow(sunDot, 22.0);
        col += vec3(0.35, 0.18, 0.10) * pow(sunDot, 4.0);

        // Subtle cool Vice-City cyan/violet bounce panel on opposite side
        vec3 coolDir = normalize(vec3(0.7, 0.22, 0.65));
        col += vec3(0.16, 0.32, 0.48) * pow(max(dot(d, coolDir), 0.0), 6.0);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const skyGeo = new THREE.SphereGeometry(20, 24, 16);
  envScene.add(new THREE.Mesh(skyGeo, skyMat));

  // Subtle architectural light cards for crisp car-paint specular lines
  const warmGeo = new THREE.PlaneGeometry(10, 1.4);
  const warmMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 0.78, 0.42), side: THREE.DoubleSide });
  const warmStrip = new THREE.Mesh(warmGeo, warmMat);
  warmStrip.position.set(-8, 5, -6);
  warmStrip.lookAt(0, 0, 0);
  envScene.add(warmStrip);

  const coolGeo = new THREE.PlaneGeometry(8, 1.2);
  const coolMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.28, 0.58, 0.82), side: THREE.DoubleSide });
  const coolStrip = new THREE.Mesh(coolGeo, coolMat);
  coolStrip.position.set(9, 4, 7);
  coolStrip.lookAt(0, 0, 0);
  envScene.add(coolStrip);

  const rt = pmrem.fromScene(envScene, 0.035);
  skyGeo.dispose();
  skyMat.dispose();
  warmGeo.dispose();
  warmMat.dispose();
  coolGeo.dispose();
  coolMat.dispose();
  return rt.texture;
}

/**
 * Throttles a Three.js planar Reflector's expensive full-scene re-render to once every `everyNFrames`
 * frames (reusing its cached GPU reflection texture on skipped frames). Cuts mirror CPU/GPU cost
 * dramatically while preserving crisp wet-asphalt and La Boutique dressing-room reflections.
 */
export function throttleReflector(reflector: THREE.Object3D, everyNFrames = 3): void {
  const orig = reflector.onBeforeRender;
  let frame = 0;
  let hasRenderedOnce = false;
  reflector.onBeforeRender = function (
    renderer,
    scene,
    camera,
    geometry,
    material,
    group
  ) {
    frame += 1;
    if (!hasRenderedOnce || frame % everyNFrames === 0) {
      hasRenderedOnce = true;
      orig.call(this, renderer, scene, camera, geometry, material, group);
    }
  };
}

/**
 * Detects integrated desktop GPUs (e.g. Intel UHD / Iris Plus on MacBook Air), software renderers,
 * or mobile touch devices so the engine picks bandwidth-friendly FBO/MSAA/shadow defaults.
 */
export function detectLowBandwidthGpu(renderer: THREE.WebGLRenderer): boolean {
  try {
    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (dbg) {
      const name = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
      if (/Intel|SwiftShader|llvmpipe|Software|Mesa|Microsoft Basic/i.test(name)) {
        return true;
      }
    }
  } catch {
    // Ignore restricted WebGL contexts
  }
  if (typeof navigator !== 'undefined') {
    if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) return true;
  }
  return false;
}
