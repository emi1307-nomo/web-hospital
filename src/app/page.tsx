import { Experience } from "@/components/Experience";
import { Overlay } from "@/components/Overlay";
import { ScrollDirector } from "@/components/ScrollDirector";

export default function Home() {
  return (
    <main className="relative">
      <Experience />
      <ScrollDirector />

      {/* Hero — DNA helix */}
      <section className="relative z-10 h-screen flex flex-col items-center justify-center">
        <Overlay variant="hero" />
      </section>

      {/* Morph — DNA → human body */}
      <section id="morph-body" className="relative z-10 h-[220vh]">
        <div className="sticky top-0 h-screen flex flex-col items-center justify-center">
          <Overlay variant="body" />
        </div>
      </section>
    </main>
  );
}
