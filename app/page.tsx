import Waitlist from "./Waitlist";
import { existsSync } from "fs";
import path from "path";

function heroMedia() {
  const pub = path.join(process.cwd(), "public");
  if (existsSync(path.join(pub, "hero.mp4"))) return { kind: "video" as const, src: "/hero.mp4" };
  for (const f of ["hero.jpg", "hero.png", "hero.webp"]) if (existsSync(path.join(pub, f))) return { kind: "img" as const, src: "/" + f };
  return null;
}

export default function Home() {
  const media = heroMedia();
  return (
    <>
      <header className="nav">
        <span className="nav-side" />
        <a href="/" className="logo" aria-label="Eveholm">EVEHOLM</a>
        <a href="#join" className="nav-side nav-join">Join</a>
      </header>

      <main>
        <section className="stage" aria-hidden={!media}>
          {media?.kind === "video" && <video src={media.src} autoPlay muted loop playsInline />}
          {media?.kind === "img" && <img src={media.src} alt="Eveholm companion" />}
        </section>

        <section className="intro" id="join">
          <h1>COMPANION</h1>
          <p className="sub">Coming soon</p>
          <Waitlist />
        </section>
      </main>

      <footer className="foot">© {new Date().getFullYear()} Eveholm</footer>
    </>
  );
}
