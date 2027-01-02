import { FILM } from "@/lib/social";

// YouTube's own player, as is. Loads only when the visitor scrolls near it.
export default function Film() {
  return (
    <section className="made film" aria-label={FILM.title}>
      <div className="made-h"><h2>Introducing Eveholm.</h2></div>
      <div className="film-v">
        <iframe src={`https://www.youtube-nocookie.com/embed/${FILM.id}?playsinline=1&rel=0`} title={FILM.title} loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
      </div>
    </section>
  );
}
