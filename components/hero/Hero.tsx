"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowDown, ShoppingBag } from "lucide-react";
import { motion } from "framer-motion";
import HeroGameScene from "./HeroGameScene";

export default function Hero() {
  const [shouldAnimate, setShouldAnimate] = useState(true);

  useEffect(() => {
    if (sessionStorage.getItem("heroAnimated")) {
      setShouldAnimate(false);
    } else {
      sessionStorage.setItem("heroAnimated", "true");
    }
  }, []);

  // Stagger animation container
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  };

  // Word variants for staggered reveal
  const wordVariants = {
    hidden: { opacity: 0, y: 40 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: [0.16, 1, 0.3, 1] as any, // Custom cubic-bezier for premium feel
      },
    },
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center pt-24 pb-16 overflow-hidden bg-brand-bg">
      {/* Decorative Grid Overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(17,17,17,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(17,17,17,0.02)_1px,transparent_1px)] bg-[size:4rem_4rem] pointer-events-none" />

      {/* Floating Ambient Blobs */}
      <div className="absolute top-1/4 left-1/10 w-96 h-96 bg-puzzle-blue/5 rounded-full blur-[120px] pointer-events-none animate-pulse-slow" />
      <div className="absolute bottom-1/4 right-1/10 w-96 h-96 bg-puzzle-red/5 rounded-full blur-[120px] pointer-events-none animate-pulse-slow [animation-delay:1.5s]" />

      <div className="max-w-7xl mx-auto w-full px-6 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
        
        {/* Left Column: Premium Cinematic Branding */}
        <motion.div
          key={shouldAnimate ? "anim" : "static"}
          variants={containerVariants}
          initial={shouldAnimate ? "hidden" : "visible"}
          animate="visible"
          className="lg:col-span-7 flex flex-col justify-center text-left"
        >
          {/* Tracking Ticker */}
          <motion.div
            variants={wordVariants}
            className="inline-flex items-center gap-2 mb-6"
          >
            <span className="w-2 h-2 rounded-full bg-puzzle-green animate-ping" />
            <span className="text-xs font-display font-black tracking-[0.3em] uppercase text-brand-text/75">
              Jigsaw Puzzles · Party Card Games
            </span>
          </motion.div>

          {/* Cinematic Large Headlines */}
          <div className="overflow-hidden mb-6">
            <motion.h1
              variants={wordVariants}
              className="text-6xl sm:text-7xl xl:text-8xl font-display font-black leading-[0.9] text-brand-text tracking-tighter"
            >
              <span className="sr-only">Mindovo party games and premium jigsaw puzzles. </span>
              PLAY.
              <br />
              THINK.
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-puzzle-blue via-puzzle-orange to-puzzle-red">
                CONNECT.
              </span>
            </motion.h1>
          </div>

          {/* Subheading */}
          <motion.p
            variants={wordVariants}
            className="text-lg md:text-xl text-brand-text/90 font-sans max-w-lg mb-10 leading-relaxed"
          >
            Premium games and puzzles meticulously designed to unplug your mind, trigger discovery, and bring family and friends together through unforgettable, screen-free experiences.
          </motion.p>

          {/* CTA Group */}
          <motion.div
            variants={wordVariants}
            className="flex flex-col sm:flex-row gap-4 items-start sm:items-center"
          >
            <a
              href="#showcase"
              className="magnetic-target w-full sm:w-auto inline-flex items-center justify-center bg-brand-text text-brand-bg font-display text-xs font-black tracking-widest uppercase px-8 py-4.5 rounded-full transition-all duration-300 shadow-md hover:shadow-xl hover:scale-105 active:scale-95 cursor-pointer"
              data-cursor-hint="Explore"
            >
              Explore Products
            </a>

            <Link
              href="/products"
              className="magnetic-target w-full sm:w-auto inline-flex items-center justify-center gap-2 border-2 border-brand-text/10 hover:border-brand-text/90 bg-transparent text-brand-text font-display text-xs font-black tracking-widest uppercase px-8 py-4.5 rounded-full transition-all duration-300 hover:bg-brand-text/5 cursor-pointer"
              data-cursor-hint="Shop"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Buy Now</span>
            </Link>
          </motion.div>
        </motion.div>

        {/* Right Column: jigsaw + card game scene (CSS 3D, no WebGL) */}
        <div className="lg:col-span-5 w-full h-[420px] md:h-[540px] relative pointer-events-none">
          <div className="absolute inset-0 lg:-inset-x-10">
            <HeroGameScene />
          </div>
        </div>
      </div>

      {/* Elegant Bottom Scroll Indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 opacity-40 hover:opacity-100 transition-opacity duration-300 pointer-events-none select-none">
        <span className="text-[10px] font-display font-bold tracking-[0.35em] uppercase text-brand-text">
          Scroll Down
        </span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
        >
          <ArrowDown className="w-4 h-4" />
        </motion.div>
      </div>
    </section>
  );
}
