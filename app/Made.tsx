"use client";
import { useEffect, useRef } from "react";

// Silent clip. Loads and plays only while on screen; stays a still for reduced motion.
function Clip({ name, w, h, label }: { name: string; w: number; h: number; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || matchMedia("(prefers-reduced-motion:reduce)").matches) return;
    v.muted = true;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { threshold: 0.25 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} className="made-v" src={`/${name}.mp4`} poster={`/${name}.jpg`} width={w} height={h} style={{ aspectRatio: `${w}/${h}` }} muted loop playsInline preload="none" aria-label={label} />;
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
      <Clip name="made" w={1280} h={720} label="A companion being built: alloy skeleton set in the mould, skin poured, seams trimmed by hand" />
      {!compact && <ul>{FACTS.map((f) => <li key={f.t}>{f.t}<small>{f.b}</small></li>)}</ul>}
    </section>
  );
}

export function Skin({ compact, ruby = "/shop/ruby" }: { compact?: boolean; ruby?: string | null }) {
  return (
    <section className={compact ? "made made-c" : "made made-s"} aria-label="Skin">
      <div className="made-h">
        <h2>Skin that feels real.</h2>
        <p>Press it and it gives, then settles back. Look closer and you see fine texture, freckles and natural tone.</p>
        {ruby && <a href={ruby}>Shown: Ruby</a>}
      </div>
      <Clip name="skin" w={1080} h={1080} label="A hand pressing soft, lifelike skin, then a close-up of Ruby's face" />
    </section>
  );
}
