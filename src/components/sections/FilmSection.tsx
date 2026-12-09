"use client";

import { motion } from "framer-motion";

export default function FilmSection() {
  return (
    <section
      id="film"
      className="relative bg-[#0C0C0B]"
      style={{ padding: "clamp(64px, 9vw, 112px) 0" }}
    >
      <div style={{ width: "100%", maxWidth: 1152, margin: "0 auto", padding: "0 clamp(16px, 4vw, 32px)" }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7 }}
          style={{ textAlign: "center", marginBottom: 40 }}
        >
          <div className="flex items-center justify-center gap-3" style={{ marginBottom: 20 }}>
            <div className="h-px w-8 bg-[#C9922A]" />
            <span className="label-caps text-[#F0D080]">The 20-Year Film</span>
            <div className="h-px w-8 bg-[#C9922A]" />
          </div>
          <h2 className="display-lg text-white">We Didn&apos;t Know.</h2>
          <p
            className="text-lg font-light leading-relaxed text-white/70"
            style={{ maxWidth: 640, margin: "16px auto 0" }}
          >
            Twenty years of discovering what matters.
          </p>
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
          >
            <source src="/videos/wr20-film.mp4" type="video/mp4" />
            <track
              kind="captions"
              src="/videos/wr20-film.en.vtt"
              srcLang="en"
              label="English"
              default
            />
          </video>
        </motion.div>
      </div>
    </section>
  );
}
