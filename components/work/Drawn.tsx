"use client";

import { useEffect, useRef, type ElementType, type HTMLAttributes, type ReactNode } from "react";

interface DrawnProps extends HTMLAttributes<HTMLElement> {
  as?: ElementType;
  children?: ReactNode;
}

/**
 * Marks its root `data-drawn` once it enters view, so the CSS entrance in app/styles/work.css plays (the same
 * pattern as the autonomy ladder and the regulation timeline). No React state, no re-render. Threshold 0 with a
 * bottom margin, so a figure taller than the viewport still starts drawing as soon as its top is well in view.
 */
export function Drawn({ as: Component = "div", children, ...rest }: DrawnProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const draw = () => el.setAttribute("data-drawn", "true");
    if (!("IntersectionObserver" in window)) {
      draw();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          draw();
          io.disconnect();
        }
      },
      { threshold: 0, rootMargin: "0px 0px -12% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Component ref={ref} {...rest}>
      {children}
    </Component>
  );
}
