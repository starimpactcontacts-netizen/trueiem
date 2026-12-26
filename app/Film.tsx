"use client";
import { useState } from "react";
import { FILM } from "@/lib/social";

// Our own still first. Nothing loads from YouTube until someone presses play.
export default function Film() {
  const [on, setOn] = useState(false);
  return (
    <section className="made film" aria-label={FILM.title}>
      <div className="made-h"><h2>Introducing Eveholm.</h2></div>
      <div className="film-v">
        {on
          ? <iframe src={`https://www.youtube-nocookie.com/embed/${FILM.id}?autoplay=1&playsinline=1&rel=0`} title={FILM.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
          : <button type="button" onClick={() => setOn(true)} aria-label="Play the film, 26 seconds">
              <img src="/film.jpg" alt="" width={1280} height={720} loading="lazy" />
              <span aria-hidden><svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M8 5.2v13.6a.6.6 0 0 0 .92.5l10.5-6.8a.6.6 0 0 0 0-1L8.92 4.7A.6.6 0 0 0 8 5.2z" /></svg></span>
            </button>}
      </div>
    </section>
  );
}
