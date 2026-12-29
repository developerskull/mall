import { useEffect, useRef } from 'react';

interface AnimatedNumberProps {
  value: number;
  prefix?: string;
  suffix?: string;
  durationMs?: number;
  className?: string;
}

/**
 * Smoothly interpolates numeric transitions (e.g. pincode switches, live price refreshes)
 * while enforcing tabular numerals so vertical columns never jitter.
 */
export function AnimatedNumber({
  value,
  prefix = '',
  suffix = '',
  durationMs = 240,
  className = '',
}: AnimatedNumberProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const currentRef = useRef(value);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const el = spanRef.current;
    const startVal = currentRef.current;
    const endVal = value;

    if (startVal === endVal) {
      if (el) {
        el.textContent = `${prefix}${endVal.toLocaleString('en-IN')}${suffix}`;
      }
      return;
    }

    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(startVal + (endVal - startVal) * eased);
      currentRef.current = next;

      if (spanRef.current) {
        spanRef.current.textContent = `${prefix}${next.toLocaleString('en-IN')}${suffix}`;
      }

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        currentRef.current = endVal;
        if (spanRef.current) {
          spanRef.current.textContent = `${prefix}${endVal.toLocaleString('en-IN')}${suffix}`;
        }
      }
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [value, prefix, suffix, durationMs]);

  return (
    <span ref={spanRef} className={`tabular-nums ${className}`}>
      {prefix}
      {value.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}
