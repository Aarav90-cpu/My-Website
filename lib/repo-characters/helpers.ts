import * as THREE from 'three';

/**
 * Attaches a Three.js Skeleton directly onto a SkinnedMesh with matrixAutoUpdate preserved
 * and frustumCulled disabled so articulated bone motion never clips.
 */
export function createBoundSkinnedMesh(
  geometry: THREE.BufferGeometry,
  material: THREE.Material | THREE.Material[],
  skeleton: THREE.Skeleton,
): THREE.SkinnedMesh {
  const mesh = new THREE.SkinnedMesh(geometry, material);
  mesh.frustumCulled = false;
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.bind(skeleton);
  return mesh;
}

/**
 * Generates a crisp procedural 128x128 monochrome + Signal Vermilion emblem CanvasTexture
 * for BasePerson's hoodie chest without external network asset dependencies.
 */
export function createHoodieDecalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);

    // Crisp monochrome diamond badge with Signal Vermilion core
    ctx.fillStyle = '#111113';
    ctx.beginPath();
    ctx.roundRect(30, 30, 68, 68, 14);
    ctx.fill();

    ctx.strokeStyle = '#ff5a26';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(64, 64, 18, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#ff5a26';
    ctx.beginPath();
    ctx.arc(64, 64, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.flipY = false;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Helper to detect software WebGL (SwiftShader / llvmpipe / softpipe) so Three.js scenes
 * degrade pixelRatio & pace animation safely without stalling Chromium screenshots.
 */
export function detectSoftwareWebGL(gl: WebGLRenderingContext | WebGL2RenderingContext | null): boolean {
  if (!gl) return false;
  try {
    const pattern = /SwiftShader|llvmpipe|softpipe|Software|Subzero|Mesa Offscreen|Chromium/i;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (ext) {
      const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? '');
      if (pattern.test(renderer)) return true;
    }
    const basic = String(gl.getParameter(gl.RENDERER) ?? '');
    return pattern.test(basic);
  } catch {
    return false;
  }
}

/**
 * Software-safe frame pacing helper: awaits GPU fence on SwiftShader/llvmpipe before queuing
 * the next render tick (~80ms pause), and uses native requestAnimationFrame on real hardware GPUs.
 */
export function scheduleNextPacedFrame(
  gl: WebGLRenderingContext | WebGL2RenderingContext,
  isSoftwareGl: boolean,
  onTick: () => void,
): () => void {
  let cancelled = false;
  let rafId = 0;
  let timerId = 0;

  if (!isSoftwareGl) {
    rafId = requestAnimationFrame(() => {
      if (!cancelled) onTick();
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
    };
  }

  // Software WebGL2 fence sync + brief yield so Chromium compositor stays responsive
  const gl2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext ? gl : null;
  if (gl2) {
    const fence = gl2.fenceSync(gl2.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (fence) {
      gl2.flush();
      const pollFence = () => {
        if (cancelled) {
          gl2.deleteSync(fence);
          return;
        }
        const status = gl2.clientWaitSync(fence, 0, 0);
        if (status === gl2.ALREADY_SIGNALED || status === gl2.CONDITION_SATISFIED) {
          gl2.deleteSync(fence);
          timerId = window.setTimeout(() => {
            if (!cancelled) onTick();
          }, 80);
        } else {
          timerId = window.setTimeout(pollFence, 16);
        }
      };
      timerId = window.setTimeout(pollFence, 16);
      return () => {
        cancelled = true;
        clearTimeout(timerId);
        try {
          gl2.deleteSync(fence);
        } catch {
          // Ignore already deleted sync
        }
      };
    }
  }

  timerId = window.setTimeout(() => {
    if (!cancelled) onTick();
  }, 85);
  return () => {
    cancelled = true;
    clearTimeout(timerId);
  };
}
