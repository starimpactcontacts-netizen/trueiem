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
  { t: "Lifelike skin", b: "Medical-grade platinum silicone or soft TPE, with fine skin texture." },
  { t: "Natural poses", b: "An articulated alloy skeleton, so she moves into natural poses and holds them." },
  { t: "AI voice and movement", b: "Optional add-ons let her talk back, turn her head and move her eyes and mouth. A more advanced series is coming soon." },
];

export default function Made({ compact, name }: { compact?: boolean; name?: string }) {
  return (
    <section className={compact ? "made made-c" : "made"} aria-label="Newest models and technology">
      <div className="made-h">
        <h2>The newest in realistic AI companion figures.</h2>
        <p>{name ? `${name} is chosen for one thing: being as real as possible.` : "We choose every model for one thing: being as real as possible."} The latest materials, lifelike skin and optional AI voice and movement, all in one companion.</p>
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
