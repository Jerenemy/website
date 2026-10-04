/* A trefoil, sampled as a surface rather than drawn as a solid object. */
(() => {
  'use strict';

  const TAU = Math.PI * 2;
  const initialize = (element) => {
    if (element.dataset.sculptureReady) return;

    const canvas = element.querySelector('canvas');
    const toggle = element.querySelector('.sculpture-toggle');
    if (!canvas) return;

    const context = canvas.getContext('2d', { alpha: true });
    if (!context) {
      element.dataset.sculptureUnavailable = 'true';
      if (toggle) toggle.hidden = true;
      return;
    }

    element.dataset.sculptureReady = 'true';
    canvas.style.touchAction = 'pan-y';

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const rings = 270;
    const columns = 22;
    const count = rings * columns;
    const positions = new Float32Array(count * 3);
    const normals = new Float32Array(count * 3);
    const projected = new Float32Array(count * 3);
    const layers = 24;
    const shades = 4;
    const buckets = Array.from({ length: layers * shades }, () => []);
    const accentValue = window.getComputedStyle(element).getPropertyValue('--accent').trim();
    let accentHex = /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(accentValue)
      ? accentValue.slice(1)
      : 'f05a36';
    if (accentHex.length === 3) {
      accentHex = Array.from(accentHex, (character) => character + character).join('');
    }
    const accentRGB = [0, 2, 4].map((offset) => parseInt(accentHex.slice(offset, offset + 2), 16)).join(',');
    const palette = buckets.map((_, index) => {
      const depth = Math.floor(index / shades) / (layers - 1);
      const light = (index % shades) / (shades - 1);
      const alpha = 0.22 + depth * 0.62 + light * 0.28;
      return `rgba(${accentRGB},${Math.min(0.98, alpha).toFixed(3)})`;
    });

    // A local orthogonal frame keeps the small circular sections perpendicular
    // to the curve. The stagger gives the dots a woven rhythm.
    for (let ring = 0; ring < rings; ring += 1) {
      const t = (ring / rings) * TAU;
      const c2 = Math.cos(2 * t);
      const s2 = Math.sin(2 * t);
      const c3 = Math.cos(3 * t);
      const s3 = Math.sin(3 * t);
      const orbit = 1.36 + 0.43 * c3;
      const centerX = orbit * c2;
      const centerY = orbit * s2;
      const centerZ = 0.65 * s3;
      let tx = -1.29 * s3 * c2 - 2 * orbit * s2;
      let ty = -1.29 * s3 * s2 + 2 * orbit * c2;
      let tz = 1.95 * c3;
      const tangentLength = Math.hypot(tx, ty, tz);
      tx /= tangentLength;
      ty /= tangentLength;
      tz /= tangentLength;
      const normalLength = Math.hypot(tx, ty);
      const nx = -ty / normalLength;
      const ny = tx / normalLength;
      const bx = -tz * ny;
      const by = tz * nx;
      const bz = tx * ny - ty * nx;
      const tubeRadius = 0.345 + 0.025 * Math.cos(3 * t);

      for (let column = 0; column < columns; column += 1) {
        const angle = ((column + (ring % 2) * 0.5) / columns) * TAU;
        const cosine = Math.cos(angle);
        const sine = Math.sin(angle);
        const x = nx * cosine + bx * sine;
        const y = ny * cosine + by * sine;
        const z = bz * sine;
        const index = (ring * columns + column) * 3;
        positions[index] = centerX + tubeRadius * x;
        positions[index + 1] = centerY + tubeRadius * y;
        positions[index + 2] = centerZ + tubeRadius * z;
        normals[index] = x;
        normals[index + 1] = y;
        normals[index + 2] = z;
      }
    }

    let width = 0;
    let height = 0;
    let frame = 0;
    let previousTime = 0;
    let phase = 0.31;
    let paused = reducedMotion.matches;
    let visible = true;
    let pageVisible = true;
    let dragging = false;
    let activePointer = null;
    let lastPointerX = 0;
    let lastPointerY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let smoothPointerX = 0;
    let smoothPointerY = 0;
    let dragX = 0;
    let dragY = 0;
    let smoothDragX = 0;
    let smoothDragY = 0;

    const updateToggle = () => {
      element.dataset.paused = String(paused);
      if (!toggle) return;
      const label = paused ? 'Play sculpture animation' : 'Pause sculpture animation';
      toggle.setAttribute('aria-label', label);
      toggle.setAttribute('aria-pressed', String(paused));
      toggle.title = label;
    };

    const draw = () => {
      if (!width || !height) return;
      context.clearRect(0, 0, width, height);
      for (const bucket of buckets) bucket.length = 0;

      const rotationX = 0.77 + smoothPointerY * 0.16 + smoothDragX;
      const rotationY = -0.15 + phase + smoothPointerX * 0.22 + smoothDragY;
      const rotationZ = -0.32 + Math.sin(phase * 0.7) * 0.055;
      const cx = Math.cos(rotationX);
      const sx = Math.sin(rotationX);
      const cy = Math.cos(rotationY);
      const sy = Math.sin(rotationY);
      const cz = Math.cos(rotationZ);
      const sz = Math.sin(rotationZ);

      // One rotation matrix is shared by the position and lighting normal.
      const m00 = cz * cy;
      const m01 = cz * sy * sx - sz * cx;
      const m02 = cz * sy * cx + sz * sx;
      const m10 = sz * cy;
      const m11 = sz * sy * sx + cz * cx;
      const m12 = sz * sy * cx - cz * sx;
      const m20 = -sy;
      const m21 = cy * sx;
      const m22 = cy * cx;
      const scale = Math.min(width, height) * 0.204;
      const centerX = width * 0.5;
      const centerY = height * 0.495;
      const dotScale = Math.max(0.7, Math.min(1.15, Math.min(width, height) / 550));

      for (let point = 0; point < count; point += 1) {
        const index = point * 3;
        const x = positions[index];
        const y = positions[index + 1];
        const z = positions[index + 2];
        const rx = m00 * x + m01 * y + m02 * z;
        const ry = m10 * x + m11 * y + m12 * z;
        const rz = m20 * x + m21 * y + m22 * z;
        const perspective = 6.5 / (6.5 - rz);
        const depth = Math.max(0, Math.min(layers - 1, Math.floor((rz + 2.3) / 4.6 * layers)));
        const nx = normals[index];
        const ny = normals[index + 1];
        const nz = normals[index + 2];
        const lightX = m00 * nx + m01 * ny + m02 * nz;
        const lightY = m10 * nx + m11 * ny + m12 * nz;
        const lightZ = m20 * nx + m21 * ny + m22 * nz;
        const illumination = Math.max(0, lightX * -0.35 + lightY * -0.45 + lightZ * 0.82);
        const shade = Math.min(shades - 1, Math.floor(illumination * shades));
        projected[index] = centerX + rx * scale * perspective;
        projected[index + 1] = centerY + ry * scale * perspective;
        projected[index + 2] = (0.74 + perspective * 0.3) * dotScale * 1.2;
        buckets[depth * shades + shade].push(index);
      }

      // Depth bands keep the back of the sculpture translucent and reduce
      // thousands of individual fill calls to a small set of shared paths.
      buckets.forEach((bucket, index) => {
        if (!bucket.length) return;
        context.beginPath();
        for (const point of bucket) {
          const x = projected[point];
          const y = projected[point + 1];
          const radius = projected[point + 2];
          context.moveTo(x + radius, y);
          context.arc(x, y, radius, 0, TAU);
        }
        context.fillStyle = palette[index];
        context.fill();
      });
    };

    const schedule = () => {
      if (!frame && visible && pageVisible && !document.hidden) {
        frame = window.requestAnimationFrame(tick);
      }
    };

    const tick = (time) => {
      frame = 0;
      const delta = previousTime ? Math.min(0.05, (time - previousTime) / 1000) : 1 / 60;
      previousTime = time;
      if (!paused) phase += delta * 0.085;
      const ease = 1 - Math.exp(-delta * 7);
      smoothPointerX += (pointerX - smoothPointerX) * ease;
      smoothPointerY += (pointerY - smoothPointerY) * ease;
      smoothDragX += (dragX - smoothDragX) * ease;
      smoothDragY += (dragY - smoothDragY) * ease;
      draw();

      const settling = Math.abs(pointerX - smoothPointerX)
        + Math.abs(pointerY - smoothPointerY)
        + Math.abs(dragX - smoothDragX)
        + Math.abs(dragY - smoothDragY) > 0.001;
      if (!paused || settling) schedule();
    };

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * pixelRatio));
      canvas.height = Math.max(1, Math.round(height * pixelRatio));
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      draw();
      schedule();
    };

    const stopFrame = () => {
      window.cancelAnimationFrame(frame);
      frame = 0;
      previousTime = 0;
    };

    if (toggle) {
      toggle.addEventListener('click', () => {
        paused = !paused;
        previousTime = 0;
        updateToggle();
        schedule();
      });
    }

    canvas.addEventListener('pointerdown', (event) => {
      if (!event.isPrimary || (event.pointerType === 'mouse' && event.button !== 0)) return;
      dragging = true;
      activePointer = event.pointerId;
      lastPointerX = event.clientX;
      lastPointerY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
      element.dataset.dragging = 'true';
    });

    canvas.addEventListener('pointermove', (event) => {
      if (!event.isPrimary) return;
      if (dragging && event.pointerId === activePointer) {
        dragY += (event.clientX - lastPointerX) * 0.006;
        dragX += (event.clientY - lastPointerY) * 0.006;
        lastPointerX = event.clientX;
        lastPointerY = event.clientY;
      } else if (!reducedMotion.matches && event.pointerType !== 'touch') {
        const bounds = canvas.getBoundingClientRect();
        pointerX = (event.clientX - bounds.left) / bounds.width * 2 - 1;
        pointerY = (event.clientY - bounds.top) / bounds.height * 2 - 1;
      }
      schedule();
    });

    const finishDrag = () => {
      dragging = false;
      activePointer = null;
      element.dataset.dragging = 'false';
      pointerX = 0;
      pointerY = 0;
      schedule();
    };

    canvas.addEventListener('pointerup', finishDrag);
    canvas.addEventListener('pointercancel', finishDrag);
    canvas.addEventListener('lostpointercapture', finishDrag);
    canvas.addEventListener('pointerleave', () => {
      if (!dragging) {
        pointerX = 0;
        pointerY = 0;
        schedule();
      }
    });

    const onMotionChange = () => {
      paused = reducedMotion.matches;
      pointerX = 0;
      pointerY = 0;
      if (paused) {
        smoothPointerX = 0;
        smoothPointerY = 0;
        stopFrame();
        draw();
      }
      updateToggle();
      schedule();
    };
    reducedMotion.addEventListener('change', onMotionChange);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stopFrame();
      else schedule();
    });
    window.addEventListener('pagehide', () => {
      pageVisible = false;
      stopFrame();
    });
    window.addEventListener('pageshow', () => {
      pageVisible = true;
      schedule();
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) schedule();
        else stopFrame();
      }, { rootMargin: '80px' });
      observer.observe(element);
    }

    if ('ResizeObserver' in window) {
      new ResizeObserver(resize).observe(canvas);
    } else {
      window.addEventListener('resize', resize, { passive: true });
    }

    updateToggle();
    resize();
  };

  const start = () => document.querySelectorAll('[data-sculpture]').forEach(initialize);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
