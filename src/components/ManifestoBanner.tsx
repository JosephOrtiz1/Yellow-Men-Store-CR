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

/** Bloque tipográfico de marca: frase grande en Bebas Neue, apoyo en Barlow. */
export function ManifestoBanner({
  eyebrow,
  lines,
  highlightIndex,
  support,
  ghost,
  className,
}: ManifestoBannerProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden border-y border-primary/25 bg-secondary px-4 py-12 md:py-16",
        className,
      )}
    >
      {ghost ? (
        <span
          aria-hidden
          className="pointer-events-none absolute -bottom-8 -right-3 select-none font-heading text-[6.5rem] leading-none text-primary/5 md:text-[11rem]"
        >
          {ghost}
        </span>
      ) : null}

      <div className="relative mx-auto max-w-2xl">
        <p className="mb-4 font-body text-[0.65rem] uppercase tracking-[0.35em] text-primary md:text-xs">
          {eyebrow}
        </p>
        <div className="mb-5 h-px w-12 bg-primary" />
        <h2 className="font-heading text-4xl leading-[0.92] tracking-wide sm:text-5xl md:text-6xl">
          {lines.map((line, i) => (
            <span
              key={line}
              className={cn("block", i === highlightIndex && "text-primary")}
            >
              {line}
            </span>
          ))}
        </h2>
        <p className="mt-5 max-w-md font-body text-sm leading-relaxed text-muted-foreground md:text-base">
          {support}
        </p>
      </div>
    </section>
  );
}
