import { useEffect } from "react";

/**
 * Fades [data-reveal] elements in as they scroll into view.
 * Anything already on screen stays put, so the page never blinks after loading,
 * and visitors who prefer reduced motion get everything immediately.
 */
export function useReveal() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.documentElement;
    const items = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const viewport = window.innerHeight;
    for (const item of items) {
      if (item.getBoundingClientRect().top < viewport) item.classList.add("is-visible");
    }
    root.classList.add("reveal-ready");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    for (const item of items) {
      if (!item.classList.contains("is-visible")) observer.observe(item);
    }

    return () => {
      observer.disconnect();
      root.classList.remove("reveal-ready");
    };
  }, []);
}
