'use client';

import { useEffect, useRef } from 'react';

import { cn } from '../../lib/utils';

const WIDTH = 64;
const DEPTH = 46;

const NOISE = `
  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 cell = floor(p);
    vec2 blend = fract(p);
    blend = blend * blend * (3.0 - 2.0 * blend);
    return mix(
      mix(hash(cell), hash(cell + vec2(1.0, 0.0)), blend.x),
      mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), blend.x),
      blend.y
    );
  }

  float ridges(vec2 p) {
    float sum = 0.0;
    float amplitude = 0.55;
    for (int octave = 0; octave < 6; octave++) {
      float crest = 1.0 - abs(noise(p) * 2.0 - 1.0);
      sum += crest * crest * amplitude;
      p = mat2(1.6, 1.2, -1.2, 1.6) * p;
      amplitude *= 0.48;
    }
    return sum;
  }
`;

const TERRAIN = `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec3 uPointer;
  uniform vec3 uMuted;
  uniform vec3 uPeak;
  uniform vec3 uGlow;
  attribute float aSeed;
  varying vec3 vColor;
  varying float vAlpha;

  ${NOISE}

  void main() {
    vec3 point = position;
    float depth = clamp(-point.z / DEPTH, 0.0, 1.0);
    float range = smoothstep(0.22, 0.86, depth) * mix(0.12, 1.0, smoothstep(-WIDTH * 0.02, WIDTH * 0.34, point.x));
    float massif = ridges(point.xz * 0.06 + vec2(4.1, 1.7));
    float height = pow(massif * 1.45, 2.6) * (0.3 + range * 22.0);
    float swell = (sin(point.x * 0.42 + uTime * 0.9) + cos(point.z * 0.5 - uTime * 0.7)) * 0.09 * (1.0 - range);
    float reach = distance(point.xz, uPointer.xy);
    float ripple = uPointer.z * exp(-reach * 0.4) * sin(reach * 1.7 - uTime * 4.0) * 0.5;
    point.y = height + swell + ripple;

    float level = clamp(height / 10.0, 0.0, 1.0);
    float sweep = exp(-pow((point.x + point.z * 0.7 - mod(uTime * 5.0, 150.0) + 75.0) / 9.0, 2.0));
    vec3 color = mix(uMuted, uPeak, smoothstep(0.35, 0.85, level));
    color = mix(color, uGlow, clamp(sweep * smoothstep(0.2, 0.7, level) + smoothstep(0.8, 1.0, level) * 0.4, 0.0, 1.0));

    vec4 view = modelViewMatrix * vec4(point, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = clamp(80.0 / -view.z, 2.0, 4.5) * uPixelRatio * (0.8 + 0.2 * sin(uTime * 1.6 + aSeed * 6.2832));

    float edge = 1.0 - smoothstep(0.62, 1.0, abs(point.x) / (WIDTH * 0.5));
    float horizon = 1.0 - smoothstep(0.9, 1.0, depth);
    vColor = color;
    vAlpha = (0.12 + level * 1.4 + abs(ripple) * 1.4 + sweep * level) * edge * horizon * smoothstep(0.0, 0.08, depth);
  }
`;

const STARS = `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec3 uPeak;
  attribute float aSeed;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec4 view = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = (1.4 + aSeed * 2.2) * uPixelRatio;
    vColor = uPeak;
    vAlpha = 0.2 + 0.7 * (0.5 + 0.5 * sin(uTime * (0.4 + aSeed) + aSeed * 40.0));
  }
`;

const NETWORK = `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform vec3 uPeak;
  uniform vec3 uGlow;
  attribute vec3 aTarget;
  attribute float aSeed;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float travel = step(0.01, distance(position, aTarget));
    float progress = fract(uTime * 0.22 + aSeed);
    vec3 point = mix(position, aTarget, progress * travel);
    point.y += sin(uTime * 0.5 + point.x * 0.3) * 0.35;

    vec4 view = modelViewMatrix * vec4(point, 1.0);
    gl_Position = projectionMatrix * view;
    gl_PointSize = clamp(mix(90.0, 190.0, travel) / -view.z, 1.8, 6.5) * uPixelRatio;
    vColor = mix(uPeak, uGlow, travel);
    vAlpha = mix(0.38 + 0.12 * sin(uTime * 1.5 + aSeed * 40.0), sin(progress * 3.1416), travel);
  }
`;

const GLOW = `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    gl_FragColor = vec4(vColor, vAlpha * (1.0 - smoothstep(0.05, 0.5, length(gl_PointCoord - 0.5))));
  }
`;

export default function HeroScene({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const motion = matchMedia('(prefers-reduced-motion: no-preference)').matches;
    let live = true;
    let release = () => {};

    import('three').then(({ AdditiveBlending, BufferGeometry, Color, Float32BufferAttribute, LinearSRGBColorSpace, PerspectiveCamera, Plane, Points, Raycaster, Scene, ShaderMaterial, Vector2, Vector3, WebGLRenderer }) => {
      const context = live && canvas ? canvas.getContext('webgl2', { alpha: true, antialias: false, powerPreference: 'high-performance' }) : null;
      if (!canvas || !context) return;

      const renderer = new WebGLRenderer({ canvas, context });
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setClearColor(0x000000, 0);

      const camera = new PerspectiveCamera(48, 1, 0.1, 240);
      const eye = new Vector3(0, 3.2, 12);
      const focus = new Vector3(0, 1.6, -DEPTH);
      camera.position.copy(eye);
      camera.lookAt(focus);

      const tokens = getComputedStyle(canvas);
      const [muted, peak, glow] = ['--on-brand-muted', '--on-brand', '--highlight'].map((token) =>
        new Color().setStyle(tokens.getPropertyValue(token).trim(), LinearSRGBColorSpace)
      );
      const uniforms = {
        uTime: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uPointer: { value: new Vector3() },
        uMuted: { value: muted },
        uPeak: { value: peak },
        uGlow: { value: glow }
      };

      const columns = canvas.clientWidth < 768 ? 170 : 360;
      const rows = canvas.clientWidth < 768 ? 150 : 260;
      const terrain = new Float32Array(columns * rows * 3);
      for (let index = 0; index < columns * rows; index++) {
        terrain[index * 3] = ((index % columns) / (columns - 1) - 0.5) * WIDTH + (Math.random() - 0.5) * 0.12;
        terrain[index * 3 + 2] = -(Math.floor(index / columns) / (rows - 1)) * DEPTH + (Math.random() - 0.5) * 0.12;
      }
      const sky = new Float32Array(1400 * 3);
      for (let index = 0; index < 1400; index++) {
        sky[index * 3] = (Math.random() - 0.5) * 220;
        sky[index * 3 + 1] = 3 + Math.random() * 70;
        sky[index * 3 + 2] = -DEPTH - 10 - Math.random() * 60;
      }

      const tiers = [4, 6, 6, 3].map((count, tier) =>
        Array.from({ length: count }, (_, index) => new Vector3(6 + tier * 6.5, 12 + (index - (count - 1) / 2) * 2.2, -30 - tier * 3))
      );
      const links = tiers.slice(1).flatMap((tier, index) => tiers[index].flatMap((from) => tier.map((to) => [from, to])));
      const network = [
        ...tiers.flat().flatMap((node) =>
          Array.from({ length: 18 }, () => Array(2).fill(node.clone().add(new Vector3().randomDirection().multiplyScalar(Math.random() * 0.22))))
        ),
        ...links.flatMap(([from, to]) => [
          ...Array.from({ length: 30 }, (_, step) => Array(2).fill(from.clone().lerp(to, step / 29))),
          [from, to],
          [from, to]
        ])
      ];

      const layers = [
        { vertexShader: TERRAIN, attributes: { position: terrain } },
        { vertexShader: STARS, attributes: { position: sky } },
        {
          vertexShader: NETWORK,
          attributes: {
            position: Float32Array.from(network.flatMap(([from]) => from.toArray())),
            aTarget: Float32Array.from(network.flatMap(([, to]) => to.toArray()))
          }
        }
      ].map(({ vertexShader, attributes }) => {
        const geometry = new BufferGeometry();
        Object.entries(attributes).forEach(([name, values]) => geometry.setAttribute(name, new Float32BufferAttribute(values, 3)));
        geometry.setAttribute('aSeed', new Float32BufferAttribute(Float32Array.from({ length: attributes.position.length / 3 }, Math.random), 1));
        return new Points(
          geometry,
          new ShaderMaterial({
            uniforms,
            vertexShader,
            fragmentShader: GLOW,
            defines: { WIDTH: WIDTH.toFixed(1), DEPTH: DEPTH.toFixed(1) },
            transparent: true,
            depthWrite: false,
            blending: AdditiveBlending
          })
        );
      });
      const scene = new Scene().add(...layers);

      const pointer = new Vector2();
      const ground = new Plane(new Vector3(0, 1, 0), 0);
      const raycaster = new Raycaster();
      const touch = new Vector3();
      const drift = new Vector2();
      let energy = 0;
      let frame = 0;

      const pointerListener = (event: PointerEvent) => {
        const bounds = canvas.getBoundingClientRect();
        pointer.set(((event.clientX - bounds.left) / bounds.width) * 2 - 1, 1 - ((event.clientY - bounds.top) / bounds.height) * 2);
        raycaster.setFromCamera(pointer, camera);
        energy = raycaster.ray.intersectPlane(ground, touch) ? 1 : energy;
      };

      const loop = (now: number) => {
        const time = now / 1000;
        const rise = Math.min(scrollY / Math.max(canvas.clientHeight, 1), 1);
        const target = uniforms.uPointer.value;
        drift.x += (pointer.x * 1.6 + Math.sin(time * 0.08) * 2.4 - drift.x) * 0.025;
        drift.y += (pointer.y * 0.6 - drift.y) * 0.025;
        target.x += (touch.x - target.x) * 0.08;
        target.y += (touch.z - target.y) * 0.08;
        target.z += (energy - target.z) * 0.05;
        energy *= 0.985;
        uniforms.uTime.value = time;
        camera.position.set(eye.x + drift.x, eye.y + drift.y + rise * 2.5, eye.z - rise * 7);
        camera.lookAt(focus.x + drift.x * 0.4, focus.y, focus.z);
        renderer.render(scene, camera);
        frame = requestAnimationFrame(loop);
      };

      const sizing = new ResizeObserver(() => {
        renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
        camera.aspect = canvas.clientWidth / Math.max(canvas.clientHeight, 1);
        camera.updateProjectionMatrix();
        renderer.render(scene, camera);
        canvas.dataset.ready = '';
      });
      const visibility = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(frame);
        frame = entry.isIntersecting && motion ? requestAnimationFrame(loop) : 0;
      });

      sizing.observe(canvas);
      visibility.observe(canvas);
      if (motion) addEventListener('pointermove', pointerListener, { passive: true });

      release = () => {
        cancelAnimationFrame(frame);
        sizing.disconnect();
        visibility.disconnect();
        removeEventListener('pointermove', pointerListener);
        layers.forEach((layer) => {
          layer.geometry.dispose();
          layer.material.dispose();
        });
        renderer.dispose();
      };
    });

    return () => {
      live = false;
      release();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className={cn('opacity-0 transition-opacity duration-1500 ease-out data-ready:opacity-100', className)}
    />
  );
}
