import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type ManifestoBannerProps = {
  eyebrow: string;
  lines: string[];
  /** Index of the line rendered in the brand yellow. */
  highlightIndex?: number;
  support: string;
  /** Oversized decorative word behind the text. */
  ghost?: string;
  className?: string;
};

/** Bloque tipográfico de marca integrado al flujo de la home: tarjeta sobria, compacta en PC. */
export function ManifestoBanner({
  eyebrow,
  lines,
  highlightIndex,
  support,
  ghost,
  className,
}: ManifestoBannerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  // Revela el bloque una sola vez cuando entra en pantalla.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const reveal = (delay: number) => ({
    className: cn(
      "transition-all duration-700 ease-out motion-reduce:transition-none",
      shown ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0 motion-reduce:translate-y-0 motion-reduce:opacity-100",
    ),
    style: { transitionDelay: `${delay}ms` },
  });

  return (
    <section className={cn("bg-background px-4", className)}>
      <div ref={ref} className="container relative mx-auto overflow-hidden rounded-sm bg-card px-5 py-8 md:px-10 md:py-8">
        <div className={cn("absolute inset-y-0 left-0 w-1 origin-top bg-primary transition-transform duration-700 ease-out motion-reduce:transition-none", shown ? "scale-y-100" : "scale-y-0 motion-reduce:scale-y-100")} />
        {ghost ? (
          <span
            aria-hidden
            className="pointer-events-none absolute -bottom-6 -right-2 select-none font-heading text-[5.5rem] leading-none text-foreground/[0.04] md:text-[8rem]"
          >
            {ghost}
          </span>
        ) : null}

        <div className="relative md:flex md:items-center md:justify-between md:gap-12">
          <div>
            <p {...reveal(100)} className={cn(reveal(100).className, "mb-3 font-body text-[0.65rem] uppercase tracking-[0.3em] text-muted-foreground md:text-xs")}>
              {eyebrow}
            </p>
            <h2 className="font-heading text-3xl leading-[0.95] tracking-wider sm:text-4xl md:text-5xl">
              {lines.map((line, i) => (
                <span key={line} style={reveal(200 + i * 120).style} className={cn(reveal(0).className, "block md:mr-[0.25em] md:inline-block", i === highlightIndex && "text-primary")}>
                  {line}
                </span>
              ))}
            </h2>
          </div>
          <p style={reveal(200 + lines.length * 120).style} className={cn(reveal(0).className, "mt-4 max-w-sm font-body text-sm leading-relaxed text-muted-foreground md:mt-0 md:shrink-0 md:text-base")}>
            {support}
          </p>
        </div>
      </div>
    </section>
  );
}
