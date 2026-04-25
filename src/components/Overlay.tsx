"use client";

import { motion as fmotion } from "framer-motion";

const COPY = {
  hero: {
    eyebrow: "Healthtech · 2026",
    titleA: "ARQUITECTURA GENÉTICA:",
    titleB: "EL FUTURO DE LA SALUD.",
    sub: "Medicina de precisión basada en datos para un diagnóstico hiper-personalizado.",
  },
  body: {
    eyebrow: "Datos clínicos · Tiempo real",
    titleA: "INTEGRACIÓN DE",
    titleB: "DATOS CLÍNICOS.",
    sub: "Mapeo neuronal y celular en tiempo real para optimizar tratamientos preventivos.",
  },
} as const;

type Variant = keyof typeof COPY;

export function Overlay({ variant = "hero" }: { variant?: Variant }) {
  const copy = COPY[variant];

  return (
    <div className="text-center max-w-3xl px-6">
      <fmotion.p
        key={`${variant}-eyebrow`}
        className="font-mono text-[10px] md:text-xs tracking-[0.45em] text-cyan/70 mb-6 uppercase"
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.4 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      >
        {copy.eyebrow}
      </fmotion.p>

      <fmotion.h2
        key={`${variant}-title`}
        className="text-4xl md:text-6xl lg:text-7xl font-semibold tracking-tight leading-[1.05]"
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.4 }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      >
        {copy.titleA}
        <br />
        <span className="text-cyan">{copy.titleB}</span>
      </fmotion.h2>

      <fmotion.p
        key={`${variant}-sub`}
        className="mt-8 text-base md:text-lg text-zinc-400 max-w-xl mx-auto leading-relaxed"
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.4 }}
        transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      >
        {copy.sub}
      </fmotion.p>

      {variant === "hero" && (
        <fmotion.div
          className="mt-20 font-mono text-[10px] tracking-[0.4em] text-zinc-500 uppercase"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.4, duration: 1 }}
        >
          Scroll ↓
        </fmotion.div>
      )}
    </div>
  );
}
