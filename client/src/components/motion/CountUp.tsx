import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { useEffect, useRef } from "react";
import { formatIndianNumber } from "../../lib/format";
import { EASE_OUT } from "./motion";

export interface CountUpProps {
  /** Final (real) value. Zero renders immediately with no animation. */
  value: number;
  duration?: number;
  className?: string;
  format?: (value: number) => string;
  /** Fraction of the value the count starts from (0–1, default 0.35). Use 1 for above-the-fold stats so no transient wrong number is ever painted. */
  startRatio?: number;
}

/**
 * Counts up to a real measured value when scrolled into view.
 *
 * The count starts part-way to the target (never from a misleading 0) and
 * renders through a MotionValue, so ticks update the DOM transform/text
 * without re-rendering React. Under prefers-reduced-motion the final
 * value is shown instantly. The final value is exposed once via aria-label
 * (role="text"), so the number is a single text node — never a hidden
 * duplicate that text extraction or mobile browsers could merge in.
 */
export function CountUp({ value, duration = 1.4, className, format = formatIndianNumber, startRatio = 0.35 }: CountUpProps) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const instant = reduceMotion || value <= 0;
  const start = Math.min(1, Math.max(0, startRatio));
  const mv = useMotionValue(instant || start >= 1 ? value : Math.max(1, Math.round(value * start)));
  const formatted = useTransform(mv, (current) => format(Math.round(current)));

  useEffect(() => {
    if (instant) {
      mv.set(value);
      return;
    }
    if (!inView) return;
    const controls = animate(mv, value, { duration, ease: EASE_OUT });
    return () => controls.stop();
  }, [inView, instant, mv, value, duration]);

  if (value <= 0) {
    return (
      <span ref={ref} className={className}>
        {format(value)}
      </span>
    );
  }

  return (
    <span ref={ref} role="text" aria-label={format(value)} className={className}>
      <motion.span aria-hidden="true">{formatted}</motion.span>
    </span>
  );
}
