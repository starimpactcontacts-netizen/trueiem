import Waitlist from "./Waitlist";

export default function Home() {
  return (
    <main className="hero">
      <p className="eyebrow">Prototype drop · Limited</p>
      <h1>EVEHOLM</h1>
      <p className="tag">In-ear monitors, tuned true.<br />Better than the buds in your pocket.</p>
      <Waitlist />
      <footer>Viral Cartel Inc · Shipping worldwide</footer>
    </main>
  );
}
