import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { SupabaseProductCard } from "@/components/SupabaseProductCard";
import { HeroSlider } from "@/components/HeroSlider";
import { ManifestoBanner } from "@/components/ManifestoBanner";
import { fetchSupabaseProducts, getFeaturedProducts, type SupabaseProductListItem } from "@/lib/supabaseProducts";
import { STYLES } from "@/lib/catalog";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";

const categories = STYLES;

const Index = () => {
  const [localProducts, setLocalProducts] = useState<SupabaseProductListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const { hash } = useLocation();
  const featuredProducts = useMemo(() => getFeaturedProducts(localProducts), [localProducts]);

  useEffect(() => {
    if (hash !== "#featured" && hash !== "#styles") return;
    const frame = requestAnimationFrame(() => {
      // On mobile the featured grid is hidden; scroll to whichever block is visible.
      const target = (hash === "#styles" ? ["styles-m", "styles"] : ["featured-m", "featured"])
        .map((id) => document.getElementById(id))
        .find((el) => el && el.offsetParent !== null);
      target?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, loading]);
  // Bumping this re-runs the fetch, which shuffles the catalog again.
  const [shuffleKey, setShuffleKey] = useState(0);

  useEffect(() => {
    let alive = true;
    fetchSupabaseProducts(undefined, 50, { randomize: true, all: true })
      .catch((e) => { console.error(e); return [] as SupabaseProductListItem[]; })
      .then((local) => { if (alive) setLocalProducts(local); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [shuffleKey]);

  const byCategory = useMemo(() => {
    const map = new Map<string, SupabaseProductListItem[]>();
    for (const cat of categories) map.set(cat.slug, []);
    for (const p of localProducts) {
      const list = map.get(p.category);
      if (list) list.push(p);
    }
    return map;
  }, [localProducts]);

  // Carrusel de un style en móvil; se reutiliza para poder intercalar el manifiesto.
  const mobileCarousel = (cat: (typeof STYLES)[number]) => {
    const items = byCategory.get(cat.slug) || [];
    if (items.length === 0) return null;
    return (
      <div key={cat.slug}>
        <div className="flex items-baseline justify-between px-4 mb-4">
          <h2 className="font-heading text-3xl tracking-wider">{cat.name.toUpperCase()}</h2>
          <Link
            to={`/category/${cat.slug}`}
            className="font-body text-xs text-muted-foreground underline underline-offset-4 uppercase tracking-wider"
          >
            Ver todo
          </Link>
        </div>
        <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory px-4 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {items.map((p) => (
            <div key={`m-${p.id}`} className="w-44 flex-shrink-0 snap-start">
              <SupabaseProductCard product={p} />
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen">
      {/* Hero — editorial full-height */}
      <section className="relative bg-secondary min-h-[85vh] md:min-h-screen flex items-center overflow-hidden">
        <div className="absolute inset-0 hero-scrim z-10" />
        <HeroSlider />
        <div className="container mx-auto px-4 relative z-20">
          <div className="max-w-2xl">
            <p className="font-body text-xs md:text-sm uppercase tracking-[0.3em] text-primary mb-4">
              Nueva colección
            </p>
            <h1 className="font-heading text-7xl sm:text-8xl md:text-[10rem] tracking-wider leading-[0.85] mb-6">
              <span className="sr-only">Yellow Men Store — Ropa masculina en Costa Rica. </span>
              LAS CALLES
              <br />
              <span className="text-primary">SON TUYAS.</span>
            </h1>
            <p className="font-body text-base sm:text-lg md:text-xl text-muted-foreground mb-8 max-w-md">
              Ropa moderna para hombres que no siguen reglas. Diseñada para destacar. Hecha para durar.
            </p>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-foreground/50 bg-transparent text-foreground hover:bg-primary hover:text-primary-foreground hover:border-primary font-body uppercase tracking-widest touch-manipulation"
            >
              <a href="#products">
                Comprar ahora <ArrowRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* Mobile: carruseles horizontales por categoría */}
      <section id="styles-m" className="md:hidden py-10 bg-background space-y-10 scroll-mt-4">
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {featuredProducts.length > 0 && (
              <div id="featured-m" className="scroll-mt-4">
                <h2 className="font-heading text-3xl tracking-wider px-4 mb-4">DESTACADOS</h2>
                <div className="flex gap-3 overflow-x-auto snap-x snap-mandatory px-4 pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {featuredProducts.map((p) => (
                    <div key={`m-feat-${p.id}`} className="w-44 flex-shrink-0 snap-start">
                      <SupabaseProductCard product={p} />
                    </div>
                  ))}
                </div>
              </div>
            )}
            {categories.slice(0, 3).map((cat) => mobileCarousel(cat))}

            <ManifestoBanner
              eyebrow="Manifiesto"
              lines={["NO SIGAS", "TENDENCIAS.", "CONSTRUYE TU", "PROPIO ESTILO."]}
              highlightIndex={3}
              support="Ropa masculina poco convencional, para quienes buscan algo más que vestir."
              ghost="YMS"
            />

            {categories.slice(3).map((cat) => mobileCarousel(cat))}

          </>
        )}
      </section>

      {/* Desktop: categorías */}
      <section id="styles" className="hidden md:block py-16 bg-background scroll-mt-20">
        <div className="container mx-auto px-4">
          <h2 className="font-heading text-5xl tracking-wider mb-10 text-center">STYLES</h2>
          <div className="grid grid-cols-3 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                to={`/category/${cat.slug}`}
                className="group bg-card text-card-foreground p-6 rounded-sm hover:bg-primary hover:text-primary-foreground transition-colors duration-200 touch-manipulation"
              >
                <h3 className="font-heading text-2xl tracking-wider mb-2">{cat.name.toUpperCase()}</h3>
                <p className="font-body text-sm opacity-70">{cat.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="featured" className="hidden md:block py-10 md:py-16 bg-background scroll-mt-4 md:scroll-mt-20">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6 md:mb-10">
            <h2 className="font-heading text-3xl md:text-5xl">DESTACADOS</h2>
            <Button asChild variant="outline" className="font-body">
              <Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: "instant" })}>
                <ArrowLeft />Volver al inicio
              </Link>
            </Button>
          </div>
          {loading ? (
            <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
          ) : featuredProducts.length === 0 ? (
            <p className="font-body text-muted-foreground">No hay productos destacados por el momento.</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
              {featuredProducts.map((product) => <SupabaseProductCard key={`featured-${product.id}`} product={product} />)}
            </div>
          )}
        </div>
      </section>

      {/* Desktop: productos organizados por style */}
      <section id="products" className="hidden md:block py-16 bg-background">
        <div className="container mx-auto px-4 space-y-16">
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : localProducts.length === 0 ? (
            <div className="text-center py-20 bg-card rounded-sm">
              <p className="font-body text-lg text-muted-foreground">No hay productos aún.</p>
              <p className="font-body text-sm text-muted-foreground mt-2">Los productos aparecerán aquí cuando se agreguen a la tienda.</p>
            </div>
          ) : (
            categories.map((cat) => {
              const items = byCategory.get(cat.slug) || [];
              if (items.length === 0) return null;
              return (
                <div key={`d-${cat.slug}`}>
                  <div className="flex items-baseline justify-between mb-8">
                    <h2 className="font-heading text-5xl tracking-wider">{cat.name.toUpperCase()}</h2>
                    <Link
                      to={`/category/${cat.slug}`}
                      className="font-body text-sm text-muted-foreground hover:text-primary uppercase tracking-wider inline-flex items-center gap-2"
                    >
                      Ver todo <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-3 lg:grid-cols-4 gap-6">
                    {items.slice(0, 4).map((p) => (
                      <SupabaseProductCard key={`local-${p.id}`} product={p} />
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      <ManifestoBanner
        eyebrow="Yellow Men Store"
        lines={["ARTÍCULOS ÚNICOS", "PARA PERSONAS", "ÚNICAS."]}
        highlightIndex={2}
        support="Rompe con lo cotidiano, deja que cada outfit hable por ti y marca la diferencia estés donde estés."
        ghost="ESTILO"
        className="mt-10 md:mt-16"
      />

      {/* Catálogo completo, después de los styles y destacados */}
      <section id="all-products" className="py-10 md:py-16 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="font-heading text-3xl md:text-5xl mb-6 md:mb-10">TODOS LOS PRODUCTOS</h2>
          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : localProducts.length === 0 ? (
            <p className="font-body text-muted-foreground">No hay productos aún.</p>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
              {localProducts.map((p) => (
                <SupabaseProductCard key={`desktop-all-${p.id}`} product={p} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* About section */}
      <section className="py-12 md:py-16 bg-card">
        <div className="container mx-auto px-4 max-w-3xl text-center">
          <h2 className="font-heading text-4xl md:text-5xl tracking-wider mb-6">NUESTRA HISTORIA</h2>
          <p className="font-body text-base md:text-lg text-muted-foreground leading-relaxed mb-6">
            Yellow Men Store nació en Instagram, vendiendo ropa de hombre que rompe esquemas.
            Después de años conectando con nuestra comunidad por mensajes directos, decidimos dar el salto
            y crear nuestra propia tienda online para ofrecerte una experiencia de compra más cómoda y directa.
          </p>
          <Button asChild variant="outline" className="border-primary text-primary hover:bg-primary hover:text-primary-foreground font-body uppercase tracking-wider touch-manipulation">
            <Link to="/about">Conoce más <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        </div>
      </section>
    </div>
  );
};

export default Index;
