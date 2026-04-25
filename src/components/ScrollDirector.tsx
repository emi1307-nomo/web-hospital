"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "@/lib/motion";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function ScrollDirector() {
  useEffect(() => {
    const triggers: ScrollTrigger[] = [];

    triggers.push(
      ScrollTrigger.create({
        trigger: "#morph-body",
        start: "top top",
        end: "bottom bottom",
        scrub: 0.8,
        onUpdate: (self) => {
          motion.morphProgress = self.progress;
          motion.cameraZ = 5.5 - self.progress * 1.5;
          motion.cameraY = self.progress * 0.15;
        },
      })
    );

    return () => {
      triggers.forEach((t) => t.kill());
    };
  }, []);

  return null;
}
