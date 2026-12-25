import { useEffect, useRef } from 'react';

export type LiquidThemeId = 'sanctuary' | 'classic' | 'sky' | 'midnight' | 'vision' | 'prism' | 'ocean';

interface LiquidBackdropProps {
  theme: LiquidThemeId;
}

interface OrbSpec {
  x: number;
  y: number;
  r: number;
  stops: [string, string, string];
}

/**
 * Interactive high-DPI multi-theme background stage.
 * Completely still at idle (zero continuous background loop) and wakes on
 * pointer movement, clicks, or scrolling, settling smoothly back to rest.
 */
export function LiquidBackdrop({ theme }: LiquidBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const photoRef = useRef<HTMLImageElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    let targetScrollY = window.scrollY;
    let smoothScrollY = window.scrollY;

    const pointer = {
      x: width * 0.55,
      y: height * 0.35,
      tx: width * 0.55,
      ty: height * 0.35,
      energy: 0,
      active: false,
    };

    const drawOrbList = (orbs: OrbSpec[]) => {
      for (const orb of orbs) {
        const span = height + orb.r * 1.4;
        const drawY = (((orb.y % span) + span) % span) - orb.r * 0.7;
        const grad = ctx.createRadialGradient(orb.x, drawY, orb.r * 0.04, orb.x, drawY, orb.r);
        grad.addColorStop(0, orb.stops[0]);
        grad.addColorStop(0.55, orb.stops[1]);
        grad.addColorStop(1, orb.stops[2]);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x, drawY, orb.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const paintSanctuaryScene = (scrollShift: number, pxShift: number, pyShift: number) => {
      // Photo is rendered via <img> underneath; apply smooth scroll/pointer parallax + sunlit golden rays & dust motes
      if (photoRef.current && !motionQuery.matches) {
        const shiftX = (-pxShift * 10).toFixed(2);
        const shiftY = (Math.max(-34, -scrollShift * 0.06) - pyShift * 6).toFixed(2);
        photoRef.current.style.transform = `translate3d(${shiftX}px, ${shiftY}px, 0) scale(1.06)`;
      }

      // Warm diagonal sunlit mist beam reactive to pointer & scroll
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const sunGrad = ctx.createRadialGradient(
        width * (0.44 + pxShift * 0.04),
        height * (0.28 - (scrollShift * 0.08) % 120 + pyShift * 0.03),
        12,
        width * 0.46,
        height * 0.34,
        Math.max(width, height) * 0.56,
      );
      sunGrad.addColorStop(0, 'rgba(255, 224, 178, 0.22)');
      sunGrad.addColorStop(0.45, 'rgba(232, 168, 88, 0.1)');
      sunGrad.addColorStop(1, 'rgba(20, 12, 7, 0)');
      ctx.fillStyle = sunGrad;
      ctx.fillRect(0, 0, width, height);

      // Subtle warm golden dust motes in the sunbeam
      const moteCount = 16;
      for (let i = 0; i < moteCount; i += 1) {
        const mx = width * (0.25 + ((i * 0.093) % 0.58)) + pxShift * (8 + (i % 4) * 3);
        const my =
          ((height * (0.12 + ((i * 0.13) % 0.78)) - scrollShift * (0.18 + (i % 3) * 0.08)) %
            height +
            height) %
          height;
        const r = 1.1 + (i % 3) * 0.75;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(253, 224, 171, 0.58)' : 'rgba(255, 244, 224, 0.42)';
        ctx.beginPath();
        ctx.arc(mx, my, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const paintSkyScene = (scrollShift: number, pxShift: number, pyShift: number) => {
      const bg = ctx.createLinearGradient(0, 0, width * 0.5, height);
      bg.addColorStop(0, '#d6e6ff');
      bg.addColorStop(0.5, '#e0e7ff');
      bg.addColorStop(1, '#cff5ea');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      const scale = Math.max(width, height);
      drawOrbList([
        {
          x: width * 0.86 + pxShift * 18,
          y: height * 0.14 - scrollShift * 0.22 + pyShift * 14,
          r: scale * 0.34,
          stops: ['rgba(96, 165, 250, 0.58)', 'rgba(37, 99, 235, 0.34)', 'rgba(30, 64, 175, 0)'],
        },
        {
          x: width * 0.08 - pxShift * 16,
          y: height * 0.46 - scrollShift * 0.14 + pyShift * 12,
          r: scale * 0.3,
          stops: ['rgba(52, 211, 153, 0.5)', 'rgba(6, 182, 212, 0.3)', 'rgba(2, 132, 199, 0)'],
        },
        {
          x: width * 0.78 + pxShift * 12,
          y: height * 0.84 - scrollShift * 0.18 - pyShift * 10,
          r: scale * 0.28,
          stops: ['rgba(192, 132, 252, 0.44)', 'rgba(99, 102, 241, 0.26)', 'rgba(55, 48, 163, 0)'],
        },
        {
          x: width * 0.34 - pxShift * 14,
          y: height * 0.92 - scrollShift * 0.12,
          r: scale * 0.24,
          stops: ['rgba(110, 231, 183, 0.44)', 'rgba(16, 185, 129, 0.22)', 'rgba(4, 120, 87, 0)'],
        },
      ]);
    };

    const paintMidnightScene = (scrollShift: number, pxShift: number, pyShift: number) => {
      const bg = ctx.createRadialGradient(
        width * 0.22,
        height * 0.12,
        20,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.9,
      );
      bg.addColorStop(0, '#0e1e47');
      bg.addColorStop(0.58, '#060b19');
      bg.addColorStop(1, '#040711');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      const scale = Math.max(width, height);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      drawOrbList([
        {
          x: width * 0.88 + pxShift * 22,
          y: height * 0.12 - scrollShift * 0.24 + pyShift * 14,
          r: scale * 0.32,
          stops: ['rgba(96, 165, 250, 0.64)', 'rgba(37, 99, 235, 0.38)', 'rgba(30, 58, 138, 0)'],
        },
        {
          x: width * 0.06 - pxShift * 18,
          y: height * 0.48 - scrollShift * 0.16 + pyShift * 12,
          r: scale * 0.28,
          stops: ['rgba(52, 211, 153, 0.56)', 'rgba(6, 182, 212, 0.34)', 'rgba(2, 132, 199, 0)'],
        },
        {
          x: width * 0.72 + pxShift * 14,
          y: height * 0.88 - scrollShift * 0.18 - pyShift * 10,
          r: scale * 0.25,
          stops: ['rgba(167, 139, 250, 0.52)', 'rgba(79, 70, 229, 0.3)', 'rgba(49, 46, 129, 0)'],
        },
      ]);
      ctx.restore();
    };

    const paintVisionScene = (scrollShift: number, pxShift: number, pyShift: number) => {
      const bg = ctx.createLinearGradient(0, 0, width * 0.35, height);
      bg.addColorStop(0, '#040712');
      bg.addColorStop(0.55, '#090f22');
      bg.addColorStop(1, '#03060f');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      const step = 36;
      const offsetY = -((scrollShift * 0.25) % step);
      ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
      for (let gx = (width % step) * 0.5; gx < width; gx += step) {
        for (let gy = offsetY; gy < height + step; gy += step) {
          ctx.fillRect(gx, gy, 1.5, 1.5);
        }
      }

      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      const arcCenterX = width * (0.62 + pxShift * 0.05);
      const arcCenterY = height * 0.45 - ((scrollShift * 0.12) % (height * 0.4));
      const r1 = Math.max(width, height) * 0.48;
      const r2 = Math.max(width, height) * 0.64;

      const halo = ctx.createRadialGradient(
        width * 0.68 + pxShift * 28,
        height * 0.22 - ((scrollShift * 0.14) % 180) + pyShift * 20,
        20,
        width * 0.68,
        height * 0.28,
        Math.max(width, height) * 0.45,
      );
      halo.addColorStop(0, 'rgba(226, 232, 240, 0.22)');
      halo.addColorStop(0.45, 'rgba(56, 189, 248, 0.18)');
      halo.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(226, 232, 240, 0.22)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(arcCenterX, arcCenterY, r1, Math.PI * 0.85, Math.PI * 1.85);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(width * (0.28 - pxShift * 0.04), height * 0.65, r2, -Math.PI * 0.45, Math.PI * 0.35);
      ctx.stroke();

      ctx.restore();
    };

    const paintPrismScene = (scrollShift: number, pxShift: number, pyShift: number) => {
      const bg = ctx.createLinearGradient(0, 0, width * 0.45, height);
      bg.addColorStop(0, '#eef4ff');
      bg.addColorStop(0.5, '#f8faff');
      bg.addColorStop(1, '#ecf4ff');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      const facets: Array<{
        pts: Array<[number, number]>;
        stops: [string, string];
        edge: string;
      }> = [
        {
          pts: [
            [width * 0.52 + pxShift * 20, -40],
            [width + 40, -40],
            [width * 0.78 - pxShift * 14, height * 0.72 - ((scrollShift * 0.16) % 240)],
            [width * 0.34 + pxShift * 16, height * 0.42 + pyShift * 12],
          ],
          stops: ['rgba(56, 189, 248, 0.16)', 'rgba(167, 139, 250, 0.14)'],
          edge: 'rgba(255, 255, 255, 0.92)',
        },
        {
          pts: [
            [-40, height * 0.24 - ((scrollShift * 0.12) % 180)],
            [width * 0.44 + pxShift * 14, height * 0.52 + pyShift * 10],
            [width * 0.22 - pxShift * 12, height + 40],
            [-40, height + 40],
          ],
          stops: ['rgba(129, 140, 248, 0.14)', 'rgba(45, 212, 191, 0.13)'],
          edge: 'rgba(255, 255, 255, 0.88)',
        },
        {
          pts: [
            [width * 0.48, height * 0.55 - ((scrollShift * 0.1) % 160)],
            [width + 40, height * 0.34 + pyShift * 16],
            [width + 40, height + 40],
            [width * 0.35 + pxShift * 16, height + 40],
          ],
          stops: ['rgba(244, 114, 182, 0.1)', 'rgba(56, 189, 248, 0.15)'],
          edge: 'rgba(255, 255, 255, 0.85)',
        },
      ];

      for (const f of facets) {
        ctx.save();
        ctx.beginPath();
        f.pts.forEach(([px, py], idx) => {
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.closePath();

        const grad = ctx.createLinearGradient(f.pts[0][0], f.pts[0][1], f.pts[2][0], f.pts[2][1]);
        grad.addColorStop(0, f.stops[0]);
        grad.addColorStop(1, f.stops[1]);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = f.edge;
        ctx.stroke();
        ctx.restore();
      }
    };

    const paintOceanScene = (scrollShift: number, pxShift: number, pyShift: number) => {
      const bg = ctx.createLinearGradient(0, 0, width * 0.4, height);
      bg.addColorStop(0, '#021119');
      bg.addColorStop(0.55, '#04222d');
      bg.addColorStop(1, '#020f16');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.globalCompositeOperation = 'screen';

      const shafts = [
        { x: width * (0.18 + pxShift * 0.04), w: width * 0.24, c: 'rgba(45, 212, 191, 0.24)' },
        { x: width * (0.52 - pxShift * 0.03), w: width * 0.28, c: 'rgba(16, 185, 129, 0.22)' },
        { x: width * (0.82 + pxShift * 0.05), w: width * 0.22, c: 'rgba(6, 182, 212, 0.22)' },
      ];

      const shift = (scrollShift * 0.14) % 240;
      for (const s of shafts) {
        const grad = ctx.createLinearGradient(s.x - 140, 0, s.x + s.w, height);
        grad.addColorStop(0, 'rgba(45, 212, 191, 0)');
        grad.addColorStop(0.35, s.c);
        grad.addColorStop(0.7, 'rgba(16, 185, 129, 0.08)');
        grad.addColorStop(1, 'rgba(2, 18, 27, 0)');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(s.x - s.w * 0.4 + shift * 0.3, -40);
        ctx.lineTo(s.x + s.w * 0.5 + shift * 0.3, -40);
        ctx.lineTo(s.x + s.w * 0.85 - shift * 0.25 + pyShift * 20, height + 40);
        ctx.lineTo(s.x - s.w * 0.1 - shift * 0.25 + pyShift * 20, height + 40);
        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    };

    const renderFrame = (interactiveStep: boolean): boolean => {
      let hasMotion = false;
      ctx.clearRect(0, 0, width, height);

      if (interactiveStep) {
        const scrollDiff = targetScrollY - smoothScrollY;
        if (Math.abs(scrollDiff) > 0.2) {
          smoothScrollY += scrollDiff * 0.14;
          hasMotion = true;
        } else {
          smoothScrollY = targetScrollY;
        }

        const pxDiff = pointer.tx - pointer.x;
        const pyDiff = pointer.ty - pointer.y;
        if (Math.abs(pxDiff) > 0.2 || Math.abs(pyDiff) > 0.2) {
          pointer.x += pxDiff * 0.14;
          pointer.y += pyDiff * 0.14;
          hasMotion = true;
        } else {
          pointer.x = pointer.tx;
          pointer.y = pointer.ty;
        }

        if (pointer.energy > 0.01) {
          pointer.energy *= 0.91;
          hasMotion = true;
        } else {
          pointer.energy = 0;
        }
      }

      if (reticleRef.current && theme === 'sanctuary') {
        if (pointer.active && !motionQuery.matches) {
          reticleRef.current.style.opacity = '1';
          reticleRef.current.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0)`;
        } else {
          reticleRef.current.style.opacity = '0';
        }
      }

      const pxShift = pointer.active ? (pointer.x / Math.max(width, 1) - 0.5) * 2 : 0;
      const pyShift = pointer.active ? (pointer.y / Math.max(height, 1) - 0.5) * 2 : 0;
      const scrollShift = smoothScrollY * 0.35;

      if (theme === 'sanctuary') {
        paintSanctuaryScene(scrollShift, pxShift, pyShift);
      } else if (theme === 'sky') {
        paintSkyScene(scrollShift, pxShift, pyShift);
      } else if (theme === 'midnight') {
        paintMidnightScene(scrollShift, pxShift, pyShift);
      } else if (theme === 'vision') {
        paintVisionScene(scrollShift, pxShift, pyShift);
      } else if (theme === 'prism') {
        paintPrismScene(scrollShift, pxShift, pyShift);
      } else {
        paintOceanScene(scrollShift, pxShift, pyShift);
      }

      if (pointer.active && pointer.energy > 0.01 && theme !== 'sanctuary') {
        const glow = ctx.createRadialGradient(pointer.x, pointer.y, 4, pointer.x, pointer.y, 230);
        const alpha = (0.24 * pointer.energy).toFixed(3);
        if (theme === 'prism' || theme === 'sky') {
          glow.addColorStop(0, `rgba(56, 189, 248, ${alpha})`);
          glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
        } else if (theme === 'ocean') {
          glow.addColorStop(0, `rgba(45, 212, 191, ${alpha})`);
          glow.addColorStop(1, 'rgba(2, 18, 27, 0)');
        } else if (theme === 'vision') {
          glow.addColorStop(0, `rgba(226, 232, 240, ${alpha})`);
          glow.addColorStop(1, 'rgba(4, 7, 18, 0)');
        } else {
          glow.addColorStop(0, `rgba(96, 165, 250, ${alpha})`);
          glow.addColorStop(1, 'rgba(4, 7, 17, 0)');
        }
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(pointer.x, pointer.y, 230, 0, Math.PI * 2);
        ctx.fill();
      }

      return hasMotion;
    };

    let rafId = 0;

    const wakeLoop = () => {
      if (motionQuery.matches) {
        renderFrame(false);
        return;
      }
      if (rafId) return;
      const step = () => {
        rafId = 0;
        if (document.hidden) return;
        const keepRunning = renderFrame(true);
        if (keepRunning) {
          rafId = window.requestAnimationFrame(step);
        }
      };
      rafId = window.requestAnimationFrame(step);
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      renderFrame(false);
    };

    const handleScroll = () => {
      targetScrollY = window.scrollY;
      wakeLoop();
    };

    const handlePointerMove = (e: PointerEvent) => {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      pointer.active = e.pointerType === 'mouse' || e.pointerType === 'pen';
      pointer.energy = 1;
      wakeLoop();
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
      pointer.energy = 1;
      wakeLoop();
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      wakeLoop();
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, [theme]);

  return (
    <div className="liquid-ambient-stage" aria-hidden="true">
      {theme === 'sanctuary' && (
        <>
          <img
            ref={photoRef}
            src="/images/sanctuary-bg.jpg"
            alt=""
            className="sanctuary-bg-photo"
          />
          <div className="sanctuary-bg-scrim" />
          <div ref={reticleRef} className="sanctuary-cursor-reticle" />
        </>
      )}
      <canvas ref={canvasRef} className="liquid-fluid-canvas" />
    </div>
  );
}
