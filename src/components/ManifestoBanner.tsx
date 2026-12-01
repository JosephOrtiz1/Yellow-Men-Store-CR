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
  return (
    <section className={cn("bg-background px-4", className)}>
      <div className="container relative mx-auto overflow-hidden rounded-sm bg-card px-5 py-8 md:px-10 md:py-8">
        <div className="absolute inset-y-0 left-0 w-1 bg-primary" />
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
            <p className="mb-3 font-body text-[0.65rem] uppercase tracking-[0.3em] text-muted-foreground md:text-xs">
              {eyebrow}
            </p>
            <h2 className="font-heading text-3xl leading-[0.95] tracking-wider sm:text-4xl md:text-5xl">
              {lines.map((line, i) => (
                <span key={line} className={cn("block md:inline", i === highlightIndex && "text-primary")}>
                  {line}
                  {i < lines.length - 1 ? <span className="hidden md:inline"> </span> : null}
                </span>
              ))}
            </h2>
          </div>
          <p className="mt-4 max-w-sm font-body text-sm leading-relaxed text-muted-foreground md:mt-0 md:shrink-0 md:text-base">
            {support}
          </p>
        </div>
      </div>
    </section>
  );
}
