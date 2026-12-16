import React, { useState, useEffect, useCallback } from "react";
import ContactModal from "./ContactModal";
import ProductModal from "./ProductModal";
import CatalogFilters from "./CatalogFilters";
import ProductGrid from "./ProductGrid";

interface Product {
  id: number;
  title: string;
  src: string;
  price: string;
  status: string;
  stock: number;
  category?: string;
  platform?: string;
  description?: string;
  offert?: string | number; // Ej: "20%" o 20
  discountPrice?: string | number; // Ej: "$147,604" o el valor calculado
}

interface CatalogoProps {
  searchQuery?: string;
  onClearSearch?: () => void;
  selectedCategory?: string;
  onCategoryChange?: (category: string) => void;
}

const Catalogo: React.FC<CatalogoProps> = ({ searchQuery = "", onClearSearch, selectedCategory, onCategoryChange }) => {
  const [contactOpen, setContactOpen] = useState<boolean>(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isProductModalOpen, setIsProductModalOpen] = useState<boolean>(false);

  const [tempPlatform, setTempPlatform] = useState<string>("Todas");
  const [tempCategory, setTempCategory] = useState<string>("todas");
  const [appliedPlatform, setAppliedPlatform] = useState<string>("Todas");
  const [appliedCategory, setAppliedCategory] = useState<string>("todas");

  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState<boolean>(false);
  const [isCatalogInView, setIsCatalogInView] = useState<boolean>(false);

  const scrollToCatalogoTop = useCallback(() => {
    const catalogoElement = document.getElementById("catalogo");
    if (catalogoElement) {
      catalogoElement.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const handleDesktopSelect = useCallback(
    (category: string, platform: string) => {
      setAppliedCategory(category);
      setAppliedPlatform(platform);
      setTempCategory(category);
      setTempPlatform(platform);
      scrollToCatalogoTop();
    },
    [scrollToCatalogoTop],
  );

  useEffect(() => {
    if (!selectedCategory) return;
    handleDesktopSelect(selectedCategory, appliedPlatform);
    if (onCategoryChange) {
      onCategoryChange("");
    }
  }, [selectedCategory, appliedPlatform, handleDesktopSelect, onCategoryChange]);

  useEffect(() => {
    const handleScroll = () => {
      const catalogoElement = document.getElementById("catalogo");
      if (!catalogoElement) return;

      const rect = catalogoElement.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      const isVisible = rect.top < windowHeight && rect.bottom > 0;
      setIsCatalogInView(isVisible);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    if (isMobileFilterOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileFilterOpen]);

  const SHEET_API_URL = import.meta.env.VITE_GOOGLE_SCRIPT_URL;

  useEffect(() => {
    fetch(SHEET_API_URL)
      .then((res) => {
        if (!res.ok) throw new Error("Error en la API: " + res.status);
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          setProducts(data);
        } else {
          setProducts([]);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error al cargar el catálogo:", err);
        setProducts([]);
        setLoading(false);
      });
  }, [SHEET_API_URL]);

  const hasUnappliedFilters = tempPlatform !== appliedPlatform || tempCategory !== appliedCategory;

  const handleApplyFilters = () => {
    setAppliedPlatform(tempPlatform);
    setAppliedCategory(tempCategory);
    setIsMobileFilterOpen(false);
    scrollToCatalogoTop();
  };

  const handleResetFilters = () => {
    setTempPlatform("Todas");
    setTempCategory("todas");
    setAppliedPlatform("Todas");
    setAppliedCategory("todas");
    setIsMobileFilterOpen(false);
    scrollToCatalogoTop();
  };

  const validProducts = products.filter((product) => {
    const stockNum = Number(product.stock) || 0;
    const status = (product.status || "").trim();
    const isPreventaOrPedido = status === "Preventa" || status === "Pedido";
    const hasStock = stockNum >= 1;
    const hasOffert = product.offert !== undefined && product.offert !== null && product.offert !== "";
    return (hasStock || isPreventaOrPedido || hasOffert) && product.title && product.title.trim() !== "";
  });

  const availablePlatforms = Array.from(new Set(validProducts.map((p) => p.platform?.trim()).filter((platform): platform is string => Boolean(platform && platform !== ""))));

  const filteredProducts = validProducts.filter((product) => {
    const matchesPlatform = appliedPlatform === "Todas" || (product.platform || "").trim().toLowerCase() === appliedPlatform.toLowerCase();

    const productCat = (product.category || "").trim().toLowerCase();
    const hasOffert = product.offert !== undefined && product.offert !== null && product.offert !== "";

    let matchesCategory = false;
    if (appliedCategory === "todas") {
      matchesCategory = true;
    } else if (appliedCategory === "oferta") {
      matchesCategory = hasOffert;
    } else {
      matchesCategory = productCat === appliedCategory.toLowerCase();
    }

    const matchesSearch = !searchQuery || searchQuery.trim() === "" || product.title.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesPlatform && matchesCategory && matchesSearch;
  });

  const sectionCategories = [
    {
      title: "Juegos Nuevos (Sellados)",
      icon: "🆕",
      items: filteredProducts.filter((p) => (p.category || "").toLowerCase().trim() === "juego-nuevo"),
    },
    {
      title: "Juegos Usados",
      icon: "👾",
      items: filteredProducts.filter((p) => (p.category || "").toLowerCase().trim() === "juego-usado"),
    },
    {
      title: "Consolas",
      icon: "🎮",
      items: filteredProducts.filter((p) => (p.category || "").toLowerCase().trim() === "consola"),
    },
    {
      title: "Accesorios",
      icon: "🎧",
      items: filteredProducts.filter((p) => (p.category || "").toLowerCase().trim() === "accesorio"),
    },
  ];

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setIsProductModalOpen(true);
  };

  const sharedFilterProps = {
    tempCategory,
    setTempCategory,
    tempPlatform,
    setTempPlatform,
    availablePlatforms,
    hasUnappliedFilters,
    appliedPlatform,
    appliedCategory,
    searchQuery,
    handleResetFilters,
    handleApplyFilters,
  };

  return (
    <>
      <section id="catalogo" className="relative w-full bg-[#201229] px-4 py-24 font-sans lg:px-8">
        <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-40">
          <div className="via-brand-purple/20 absolute inset-0 bg-linear-to-b from-transparent to-transparent bg-size-[100%_800px]" />
        </div>

        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(46, 188, 252, 0.4) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(249, 6, 242, 0.4) 1px, transparent 1px)
            `,
            backgroundSize: "40px 40px",
          }}
        />

        <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-center">
          <span className="mb-4 inline-block w-fit rounded-full border border-red-100 bg-red-50 px-5 py-2 text-xs font-bold tracking-widest text-red-600 uppercase shadow-sm sm:text-sm">🔥 Catálogo Oficial</span>

          <h2 className="mb-4 text-center text-3xl leading-tight font-black tracking-tight text-gray-900 md:text-5xl">
            <span className="text-brand-cyan font-orbitron font-black">Enter</span>
            <span className="text-brand-magenta font-orbitron font-black">Game</span>
          </h2>

          {searchQuery && searchQuery.trim() !== "" && (
            <div className="mb-8 flex w-full max-w-3xl items-center justify-between rounded-2xl border border-red-200 bg-red-50 px-6 py-3 text-xs font-semibold text-red-700 shadow-2xs">
              <span>
                Resultados para la búsqueda: &quot;<strong>{searchQuery}</strong>&quot;
              </span>
              {onClearSearch && (
                <button onClick={onClearSearch} className="ml-4 cursor-pointer font-bold hover:underline">
                  ✕ Limpiar búsqueda
                </button>
              )}
            </div>
          )}

          <div className="flex w-full flex-col items-start gap-8 lg:flex-row">
            <aside className="sticky top-24 hidden max-h-[calc(100vh-11rem)] w-72 shrink-0 flex-col overflow-y-auto rounded-lg border border-gray-200/80 bg-gray-50/95 p-6 shadow-xs lg:top-36 lg:flex">
              <CatalogFilters {...sharedFilterProps} isMobile={false} setTempCategory={(cat) => handleDesktopSelect(cat, appliedPlatform)} setTempPlatform={(plat) => handleDesktopSelect(appliedCategory, plat)} />
            </aside>

            <div className="w-full grow">
              <div className="mb-8 flex items-center justify-between rounded-2xl border border-gray-100 bg-gray-50/60 px-5 py-3">
                <span className="text-xs font-medium text-gray-500">
                  Mostrando <strong className="text-gray-900">{filteredProducts.length}</strong> artículos
                </span>

                <div className="flex items-center gap-3">
                  <button onClick={() => setIsMobileFilterOpen(true)} className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-gray-900 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm lg:hidden">
                    <span>🔍</span> Filtrar Categoría
                    {appliedCategory !== "todas" && <span className="h-2 w-2 rounded-full bg-red-500"></span>}
                  </button>

                  <div className="hidden items-center gap-2 sm:flex">
                    <span className="text-xs text-gray-400">Filtro aplicado:</span>
                    <span className="rounded-full border border-gray-200 bg-white px-3 py-1 text-xs font-bold text-red-600 shadow-2xs">
                      {appliedCategory === "todas" ? "General" : appliedCategory === "oferta" ? "Ofertas Especiales" : appliedCategory} {appliedPlatform !== "Todas" ? `• ${appliedPlatform}` : ""}
                    </span>
                  </div>
                </div>
              </div>

              {loading ? (
                <div className="flex flex-col items-center justify-center py-24">
                  <div className="mb-4 h-12 w-12 animate-spin rounded-full border-4 border-red-600 border-t-transparent"></div>
                  <p className="text-sm font-medium text-gray-500">Cargando catálogo en tiempo real...</p>
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-gray-200 bg-gray-50/50 py-24 text-center">
                  <p className="mb-2 text-base font-semibold text-gray-700">No se encontraron productos con estos filtros o búsqueda.</p>
                  <p className="mb-6 text-xs text-gray-400">Probá seleccionando otras categorías o limpiando la búsqueda.</p>
                  <button onClick={handleResetFilters} className="cursor-pointer rounded-xl bg-gray-900 px-6 py-3 text-xs font-bold text-white shadow-md transition-all hover:bg-black">
                    Restablecer filtros
                  </button>
                </div>
              ) : (
                <div className="flex w-full flex-col">
                  {appliedCategory !== "todas" || (searchQuery && searchQuery.trim() !== "") ? (
                    <ProductGrid items={filteredProducts} onSelectProduct={handleSelectProduct} />
                  ) : (
                    sectionCategories.map(
                      (cat) =>
                        cat.items.length > 0 && (
                          <div key={cat.title} className="mb-14 w-full">
                            <div className="mb-6 flex items-center justify-between border-b border-gray-100 pb-3">
                              <h3 className="text-shadow-brand-magenta flex items-center gap-2 text-lg font-bold tracking-tight text-white text-shadow-lg">
                                <span>{cat.icon}</span> {cat.title}
                              </h3>
                              <span className="text-xs font-semibold text-gray-400">{cat.items.length} disponibles</span>
                            </div>
                            <ProductGrid items={cat.items} onSelectProduct={handleSelectProduct} />
                          </div>
                        ),
                    )
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="mt-16 flex w-full flex-col items-center justify-between gap-6 rounded-3xl border border-gray-100 bg-gray-50/60 p-8 text-center md:flex-row md:p-10 md:text-left">
            <div>
              <h3 className="mb-2 text-xl font-bold tracking-tight text-gray-900 md:text-2xl">¿No encontrás lo que buscás?</h3>
              <p className="max-w-xl text-sm font-normal text-gray-600 md:text-base">Traemos productos a pedido todas las semanas. Escribinos para consultar por lo que quieras que nosotros nos encargamos.</p>
            </div>
            <button onClick={() => setContactOpen(true)} className="shrink-0 transform cursor-pointer rounded-xl bg-gray-900 px-8 py-3.5 text-sm font-bold text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-black">
              Consultar Stock
            </button>
          </div>
        </div>
      </section>

      {isCatalogInView && !isMobileFilterOpen && (
        <div className="animate-in fade-in fixed right-6 bottom-6 z-50 duration-300 lg:hidden">
          <button onClick={() => setIsMobileFilterOpen(true)} className="flex cursor-pointer items-center gap-2 rounded-full bg-gray-900 px-5 py-3.5 text-xs font-bold text-white shadow-xl transition-transform hover:bg-black active:scale-95">
            <span className="text-base">🔍</span> Filtrar Categoría
            {(appliedPlatform !== "Todas" || appliedCategory !== "todas") && <span className="h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white"></span>}
          </button>
        </div>
      )}

      {isMobileFilterOpen && (
        <div className="backdrop-blur-2xs fixed inset-0 z-9999 flex justify-start bg-black/30 transition-opacity">
          <div className="animate-in slide-in-from-left flex h-full w-1/2 max-w-sm min-w-65 flex-col justify-between overflow-y-auto bg-white p-6 shadow-2xl duration-300">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-bold text-gray-900">Filtrar catálogo</h3>
                <button onClick={() => setIsMobileFilterOpen(false)} className="cursor-pointer rounded-full bg-gray-100 p-1.5 text-xs font-bold text-gray-400 hover:text-gray-700">
                  ✕
                </button>
              </div>

              <CatalogFilters {...sharedFilterProps} isMobile={true} />
            </div>
          </div>
        </div>
      )}

      <ProductModal isOpen={isProductModalOpen} onClose={() => setIsProductModalOpen(false)} product={selectedProduct} />

      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </>
  );
};

export default Catalogo;
