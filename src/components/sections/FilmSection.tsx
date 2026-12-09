"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

const COLORS = ["#C9922A", "#F0D080", "#E8B04A", "#1A6B5A", "#F8F5EF", "#FFFFFF"];

type Piece = {
  x: number; y: number; vx: number; vy: number;
  w: number; h: number; r: number; vr: number;
  flip: number; vflip: number; color: string; round: boolean; life: number;
};

function rand(a: number, b: number) {
  return a + Math.random() * (b - a);
}

export default function FilmSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burstRef = useRef<() => void>(() => {});
  const headRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, raf = 0, visible = false, last = 0, drizzle = 0;
    // Clear zone around the heading block so confetti never touches text.
    let zone = { x0: 0, y0: 0, x1: 0, y1: 0 };
    const measureZone = () => {
      const h = headRef.current;
      if (!h) return;
      const sr = section.getBoundingClientRect();
      const hr = h.getBoundingClientRect();
      const pad = 18;
      zone = { x0: hr.left - sr.left - pad, y0: hr.top - sr.top - pad, x1: hr.right - sr.left + pad, y1: hr.bottom - sr.top + pad };
    };
    const inZone = (x: number, y: number) => x > zone.x0 && x < zone.x1 && y > zone.y0 && y < zone.y1;
    const pieces: Piece[] = [];

    const make = (x: number, y: number, vx: number, vy: number): Piece => {
      const round = Math.random() < 0.25;
      const s = rand(6, 11);
      return {
        x, y, vx, vy,
        w: round ? s * 0.6 : s, h: round ? s * 0.6 : s * rand(0.4, 0.6),
        r: rand(0, Math.PI * 2), vr: rand(-0.2, 0.2),
        flip: rand(0, Math.PI * 2), vflip: rand(0.08, 0.2),
        color: COLORS[(Math.random() * COLORS.length) | 0], round, life: 1,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = section.clientWidth; H = section.clientHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.width = W + "px"; canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      measureZone();
      if (reduced) drawStatic();
    };

    const burst = () => {
      if (reduced) return;
      const n = W < 640 ? 70 : 140;
      for (let i = 0; i < n; i++) {
        const left = i % 2 === 0;
        const ang = left ? rand(-1.35, -0.75) : rand(-2.4, -1.8);
        const sp = rand(9, 17) * (H / 900 + 0.6);
        pieces.push(make(left ? 0 : W, H * 0.55, Math.cos(ang) * sp, Math.sin(ang) * sp));
      }
    };
    burstRef.current = burst;

    const drawPiece = (p: Piece) => {
      if (inZone(p.x, p.y)) return;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.r);
      ctx.scale(1, Math.cos(p.flip));
      ctx.fillStyle = p.color;
      if (p.round) {
        ctx.beginPath(); ctx.arc(0, 0, p.w, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    };

    function drawStatic() {
      ctx!.clearRect(0, 0, W, H);
      for (let i = 0; i < 60; i++) drawPiece(make(rand(0, W), rand(0, H), 0, 0));
    }

    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(2.5, last ? (t - last) / 16.67 : 1);
      last = t;
      drizzle += dt;
      if (drizzle > (W < 640 ? 9 : 5) && pieces.length < 260) {
        drizzle = 0;
        pieces.push(make(rand(0, W), -12, rand(-0.6, 0.6), rand(0.6, 1.6)));
      }
      ctx.clearRect(0, 0, W, H);
      measureZone();
      for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i];
        p.vx *= Math.pow(0.985, dt);
        p.vy = p.vy * Math.pow(0.985, dt) + 0.22 * dt;
        if (p.vy > 2.6) p.vy = 2.6;
        p.x += (p.vx + Math.sin(p.flip) * 0.4) * dt;
        p.y += p.vy * dt;
        p.r += p.vr * dt;
        p.flip += p.vflip * dt;
        if (p.y > H - 40) p.life -= 0.03 * dt;
        if (p.y > H + 20 || p.life <= 0 || p.x < -40 || p.x > W + 40) {
          pieces.splice(i, 1);
          continue;
        }
        drawPiece(p);
      }
    };

    const start = () => {
      if (reduced || raf) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(section);

    let burstDone = false;
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) {
          start();
          if (!burstDone && e.intersectionRatio > 0.25) {
            burstDone = true;
            burst();
          }
        } else {
          stop();
        }
      },
      { threshold: [0, 0.25] }
    );
    io.observe(section);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="film"
      className="relative overflow-hidden bg-[#0C0C0B]"
      style={{ padding: "clamp(64px, 9vw, 112px) 0" }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 45% at 50% 0%, rgba(201,146,42,0.22), transparent 70%)",
        }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute left-0 top-0"
        style={{
          zIndex: 1,
          opacity: playing ? 0.12 : 1,
          transition: "opacity 0.6s ease",
        }}
      />
      <div
        className="relative"
        style={{ zIndex: 10, width: "100%", maxWidth: 1152, margin: "0 auto", padding: "0 clamp(16px, 4vw, 32px)" }}
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
          ref={headRef}
          style={{ textAlign: "center", marginBottom: 40 }}
        >
          <div className="flex items-center justify-center gap-3" style={{ marginBottom: 20 }}>
            <div className="h-px w-8 bg-[#C9922A]" />
            <span className="label-caps text-[#F0D080]">The 20-Year Film</span>
            <div className="h-px w-8 bg-[#C9922A]" />
          </div>
          <h2 className="display-lg text-white" style={{ fontWeight: 800 }}>
            <span style={{ display: "inline-block" }}>
              Celebrating <span className="text-[#F0D080]">20 years</span>
            </span>{" "}
            <span style={{ display: "inline-block" }}>of White Rice</span>
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="overflow-hidden rounded-xl bg-black shadow-2xl"
        >
          <video
            controls
            playsInline
            preload="none"
            poster="/images/film/wr20-film-poster.jpg"
            className="block aspect-[2/1] w-full bg-black"
            aria-label="We Didn't Know: White Rice Impact 20-year film, with English captions"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => {
              setPlaying(false);
              burstRef.current();
            }}
          >
            <source src="/videos/wr20-film.mp4" type="video/mp4" />
            <track kind="captions" src="/videos/wr20-film.en.vtt" srcLang="en" label="English" default />
          </video>
        </motion.div>
      </div>
    </section>
  );
}
