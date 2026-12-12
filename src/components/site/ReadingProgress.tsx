import { useEffect, useState } from "react";

export function ReadingProgress({ slug }: { slug: string }) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const element = document.getElementById("article-body");
    if (!element) return;
    const update = () => {
      const rect = element.getBoundingClientRect();
      const distance = Math.max(1, rect.height - window.innerHeight + 80);
      setProgress(Math.max(0, Math.min(100, Math.round(((80 - rect.top) / distance) * 100))));
    };
    const observer = new ResizeObserver(update);
    observer.observe(element);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [slug]);

  return (
    <div
      className="pointer-events-none fixed inset-x-0 top-16 z-50 h-0.5"
      role="progressbar"
      aria-label="Article reading progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={progress}
    >
      <div className="h-full bg-ember" style={{ width: `${progress}%` }} />
    </div>
  );
}
