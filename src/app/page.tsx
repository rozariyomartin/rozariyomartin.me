"use client";

import dynamic from "next/dynamic";
import SmoothScroll from "@/components/providers/SmoothScroll";
import Animations from "@/components/providers/Animations";
import Hero from "@/components/sections/Hero";
import Doctrine from "@/components/sections/Doctrine";
import Work from "@/components/sections/Work";
import FieldNotes from "@/components/sections/FieldNotes";
import Arena from "@/components/sections/Arena";
import Toolkit from "@/components/sections/Toolkit";
import Contact from "@/components/sections/Contact";
import Cursor from "@/components/chrome/Cursor";
import Nav from "@/components/chrome/Nav";
import Rail from "@/components/chrome/Rail";
import s from "./page.module.css";

const Preloader = dynamic(() => import("@/components/chrome/Preloader"), {
  ssr: false,
});

export default function Page() {
  return (
    <SmoothScroll>
      {/* Skips the hero and drops you at the first real content section. */}
      <a className="skip-link" href="#doctrine">
        Skip to content
      </a>

      <Animations />
      <Preloader />
      <Cursor />
      <Nav />
      <Rail />

      <main id="top">
        <Hero />
        <Doctrine />
        <Work />
        <FieldNotes />
        <Arena />
        <Toolkit />
        <Contact />
      </main>

      <footer className={s.legal}>
        <p className="mono">
          Built by hand. All figures verified against CTFtime and the GitHub
          API at time of writing.
        </p>
      </footer>

      <div className="grain" aria-hidden="true" />
      <div className="gridlines" aria-hidden="true" />
    </SmoothScroll>
  );
}
