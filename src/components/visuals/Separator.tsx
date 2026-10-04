"use client";

import BinaryStrip from "./BinaryStrip";
import s from "./Separator.module.css";

/**
 * A section break that states where you are. Sits between every major
 * section so the page has rhythm rather than one continuous wall.
 */
export default function Separator({ seed }: { seed: number }) {
  return (
    <div className={s.sep} aria-hidden="true">
      <BinaryStrip seed={seed} />
    </div>
  );
}
