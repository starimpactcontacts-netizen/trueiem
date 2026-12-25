"use client";
import { useEffect, useRef } from "react";

// Silent clip of how a companion is built. Loads and plays only while on screen; stays a still for reduced motion.
function Clip() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    v.muted = true;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} className="made-v" src="/made.mp4" poster="/made.jpg" width={1280} height={720} muted loop playsInline preload="none" aria-label="A companion being built: alloy skeleton set in the mould, skin poured, seams trimmed by hand" />;
}

const FACTS = [
  { t: "Alloy skeleton", b: "Articulated inside, so she can be posed naturally." },
  { t: "Poured skin", b: "Medical-grade platinum silicone or soft TPE, depending on the build." },
  { t: "Trimmed by hand", b: "Seams are cut and smoothed by a person, not a machine." },
];

export default function Made({ compact }: { compact?: boolean }) {
  return (
    <section className={compact ? "made made-c" : "made"} aria-label="How she is built">
      <div className="made-h">
        <h2>Built for you, by hand.</h2>
        <p>The skeleton goes into the mould first. The skin is poured around it, then every seam is finished by hand.</p>
      </div>
      <Clip />
      {!compact && <ul>{FACTS.map((f) => <li key={f.t}>{f.t}<small>{f.b}</small></li>)}</ul>}
    </section>
  );
}
