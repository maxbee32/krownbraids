"use client";
import { useEffect, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
};

export default function ScatterField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouse = useRef({ x: -9999, y: -9999 });
  const particles = useRef<Particle[]>([]);
  const raf = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let panelWidth = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isDesktop = width >= 1024;
      // Match your grid: lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] → left panel = 6/11
      panelWidth = isDesktop ? width * (6 / 11) : 0;

      if (!isDesktop) {
        particles.current = [];
        return;
      }

      // Denser field, weighted toward the right side of the panel (near content)
      const panelArea = panelWidth * height;
      const density = Math.min(Math.floor(panelArea / 9000), 110);

      const next: Particle[] = [];
      for (let i = 0; i < density; i++) {
        // Bias x toward the right 70% of the panel where the tagline lives
        const bias = 0.25 + Math.random() * 0.75;
        const x = bias * panelWidth;
        const y = Math.random() * height;
        next.push({
          x,
          y,
          baseX: x,
          baseY: y,
          vx: 0,
          vy: 0,
          size: 0.9 + Math.random() * 1.6,
          alpha: 0.35 + Math.random() * 0.35, // more visible
        });
      }
      particles.current = next;
    };

    const onMouseMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;
    };
    const onMouseLeave = () => {
      mouse.current.x = -9999;
      mouse.current.y = -9999;
    };

    const REPEL_RADIUS = 120;
    const REPEL_FORCE = 2.6;
    const SPRING = 0.035;
    const FRICTION = 0.9;

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      if (particles.current.length === 0) {
        raf.current = requestAnimationFrame(tick);
        return;
      }

      const mx = mouse.current.x;
      const my = mouse.current.y;

      for (const p of particles.current) {
        const dx = p.x - mx;
        const dy = p.y - my;
        const dist2 = dx * dx + dy * dy;
        if (dist2 < REPEL_RADIUS * REPEL_RADIUS && dist2 > 0.01) {
          const dist = Math.sqrt(dist2);
          const force = (1 - dist / REPEL_RADIUS) * REPEL_FORCE;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }

        p.vx += (p.baseX - p.x) * SPRING;
        p.vy += (p.baseY - p.y) * SPRING;
        p.vx *= FRICTION;
        p.vy *= FRICTION;
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = 0;
        if (p.x > panelWidth) p.x = panelWidth;

        const speed = Math.hypot(p.vx, p.vy);
        const glow = Math.min(speed / 5, 1);
        const alpha = p.alpha + glow * 0.25;
        const radius = p.size + glow * 0.6;

        ctx.beginPath();
        // Warm gold dust on the dark plum panel
        ctx.fillStyle = `hsla(38, 55%, 78%, ${alpha})`;
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }

      raf.current = requestAnimationFrame(tick);
    };

    resize();
    if (!reduceMotion) {
      tick();
      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseleave", onMouseLeave);
    }
    window.addEventListener("resize", resize);

    return () => {
      cancelAnimationFrame(raf.current);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseleave", onMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5]"
    />
  );
}