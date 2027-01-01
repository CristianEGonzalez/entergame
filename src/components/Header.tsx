import React, { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import Button from "./Button";
import ContactModal from "./ContactModal";
import SearchBar from "./SearchBar";
import enterGameIcon from "/favicon.png";

interface HeaderProps {
  onSearchSubmit?: (query: string) => void;
  onCategorySelect?: (categoryId: string) => void;
}

const CATALOG_DROPDOWN_ITEMS = [
  { id: "todas", label: "✨ Todas las categorías" },
  { id: "juego-nuevo", label: "🆕 Juegos Nuevos" },
  { id: "juego-usado", label: "👾 Juegos Usados" },
  { id: "consola", label: "🎮 Consolas" },
  { id: "accesorio", label: "🎧 Accesorios" },
  { id: "oferta", label: "🔥 Ofertas Especiales" },
] as const;

const Header: React.FC<HeaderProps> = ({ onSearchSubmit, onCategorySelect }) => {
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [contactOpen, setContactOpen] = useState<boolean>(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState<boolean>(false);
  const [desktopQuery, setDesktopQuery] = useState<string>("");
  const [catalogDropdownOpen, setCatalogDropdownOpen] = useState<boolean>(false);

  const location = useLocation();
  const navigate = useNavigate();
  const isFirstType = useRef<boolean>(true);
  const catalogDropdownRef = useRef<HTMLDivElement>(null);

  const hamburgerLine: string = `h-1 w-6 my-1 rounded-full bg-gray-100 transition ease transform duration-300`;
  const links: string[] = ["Catalogo", "Comprar", "Vender", "Canje", "FAQ"];

  useEffect(() => {
    if (menuOpen || mobileSearchOpen) {
      document.body.style.overflow = "hidden";
    } else if (!contactOpen) {
      document.body.style.overflow = "";
    }
  }, [menuOpen, contactOpen, mobileSearchOpen]);

  // Cerrar el desplegable de escritorio al hacer clic fuera (sin interferir con el menú móvil)
  useEffect(() => {
    if (menuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (catalogDropdownRef.current && !catalogDropdownRef.current.contains(event.target as Node)) {
        setCatalogDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  const scrollToCatalog = () => {
    const go = () => {
      const el = document.getElementById("catalogo");
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    if (location.pathname === "/") {
      setTimeout(go, 120);
    } else {
      navigate("/");
      setTimeout(go, 220);
    }
  };

  const scrollToSection = (id: string) => {
    const targetId = id.toLowerCase();
    const go = () => {
      const el = document.getElementById(targetId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    if (location.pathname === "/") {
      setTimeout(go, 120);
    } else {
      navigate("/");
      setTimeout(go, 220);
    }
  };

  const handleLogoClick = (e: React.MouseEvent<HTMLAnchorElement>): void => {
    document.body.style.overflow = "";
    setMenuOpen(false);
    setMobileSearchOpen(false);
    setCatalogDropdownOpen(false);

    if (location.pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
    }
  };

  const handleMobileContact = (): void => {
    document.body.style.overflow = "";
    setMenuOpen(false);
    setCatalogDropdownOpen(false);
    setContactOpen(true);
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string): void => {
    e.preventDefault();
    document.body.style.overflow = "";
    setMenuOpen(false);
    setMobileSearchOpen(false);
    setCatalogDropdownOpen(false);
    scrollToSection(id);
  };

  const handleCategoryPick = (categoryId: string) => {
    document.body.style.overflow = "";
    setCatalogDropdownOpen(false);
    setMenuOpen(false);
    setMobileSearchOpen(false);

    if (onCategorySelect) {
      onCategorySelect(categoryId);
    }

    scrollToCatalog();
  };

  // Búsqueda para Móvil
  const handleMobileSearch = (searchTerm: string) => {
    if (onSearchSubmit) {
      onSearchSubmit(searchTerm);
    }
    document.body.style.overflow = "";
    setMenuOpen(false);
    setMobileSearchOpen(false);
    setCatalogDropdownOpen(false);
    scrollToCatalog();
  };

  // Búsqueda en tiempo real para Escritorio (Letra por letra con scroll automático)
  const handleDesktopSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const searchTerm = e.target.value;
    setDesktopQuery(searchTerm);

    if (onSearchSubmit) {
      onSearchSubmit(searchTerm);
    }

    if (searchTerm.trim() === "") {
      isFirstType.current = true;
      return;
    }

    if (isFirstType.current) {
      isFirstType.current = false;
      scrollToCatalog();
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 flex w-full items-center justify-between border-b border-gray-800 bg-black/80 px-4 py-3 font-sans shadow-xs backdrop-blur-md">
        {/* Logo Area + SearchBar de Desktop */}
        <div className="flex grow items-center gap-4 2xl:grow-0">
          <div className="relative z-50 flex shrink-0 items-center gap-2.5 tracking-tighter">
            <Link to="/" onClick={handleLogoClick} className="flex items-center gap-2">
              <img src={enterGameIcon} alt="EnterGame Icon" className="h-9 w-9 object-contain" />
              <h4 className="font-orbitron text-brand-cyan text-2xl font-black transition-all duration-300 hover:scale-[1.02]">
                Enter<span className="text-brand-magenta">Game</span>
              </h4>
            </Link>
          </div>

          {/* SearchBar directa para Desktop sin botón y reactiva al tipeo */}
          <div className="hidden max-w-xs grow items-center rounded-2xl border border-gray-200 bg-white p-1.5 shadow-sm sm:p-2 md:flex lg:max-w-sm 2xl:w-96">
            <span className="pl-3 text-lg text-gray-400 select-none">🔍</span>
            <input
              type="text"
              value={desktopQuery}
              onChange={handleDesktopSearchChange}
              placeholder="Buscá tu juego, consola o accesorio..."
              className="w-full bg-transparent px-3 py-1.5 text-sm font-medium text-gray-900 placeholder-gray-400 focus:outline-none md:text-base"
            />
            {desktopQuery && (
              <button
                type="button"
                onClick={() => {
                  setDesktopQuery("");
                  if (onSearchSubmit) onSearchSubmit("");
                }}
                className="mr-2 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-800"
                aria-label="Limpiar búsqueda"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Navigation Links (Desktop 2xl) */}
        <nav className="hidden shrink-0 items-center 2xl:flex">
          {links.map((item) => {
            if (item === "Catalogo") {
              return (
                <div
                  key={item}
                  ref={catalogDropdownRef}
                  className="relative mr-6"
                  onMouseEnter={() => setCatalogDropdownOpen(true)}
                  onMouseLeave={() => setCatalogDropdownOpen(false)}
                >
                  <button
                    type="button"
                    onClick={() => setCatalogDropdownOpen((prev) => !prev)}
                    aria-expanded={catalogDropdownOpen}
                    aria-haspopup="menu"
                    className="hover:text-brand-magenta flex cursor-pointer items-center gap-1 text-sm font-bold tracking-wider text-gray-300 uppercase transition-colors duration-300"
                  >
                    <span>{item}</span>
                    <span className={`text-[10px] transition-transform duration-200 ${catalogDropdownOpen ? "text-brand-cyan rotate-180" : ""}`}>
                      ▼
                    </span>
                  </button>

                  {catalogDropdownOpen && (
                    <div role="menu" className="absolute top-full left-0 z-50 w-60 pt-2">
                      <div className="flex flex-col gap-1 rounded-2xl border border-purple-500/30 bg-[#140a1c]/95 p-2 shadow-2xl backdrop-blur-xl">
                        {CATALOG_DROPDOWN_ITEMS.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            role="menuitem"
                            onClick={() => handleCategoryPick(cat.id)}
                            className={`w-full cursor-pointer rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition-all ${
                              cat.id === "oferta"
                                ? "font-bold text-red-400 hover:bg-red-500/15 hover:text-red-300"
                                : "hover:text-brand-cyan text-gray-200 hover:bg-white/10"
                            }`}
                          >
                            {cat.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item}
                to={`/#${item.toLowerCase()}`}
                onClick={(e) => handleNavClick(e, item.toLowerCase())}
                className="hover:text-brand-magenta mr-6 text-sm font-bold tracking-wider text-gray-300 uppercase transition-colors duration-300"
              >
                {item}
              </Link>
            );
          })}

          {/* Enlace a App Sorteos */}
          <Link
            to="/sorteos"
            className="mr-6 flex items-center gap-1.5 text-sm font-bold tracking-wider text-cyan-400 uppercase transition-colors duration-300 hover:text-cyan-300"
          >
            <span>🎰</span>
            <span>App Sorteos</span>
          </Link>

          {/* Enlace a Instagram */}
          <a
            href="https://instagram.com/entergame_ok"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram de EnterGame"
            className="group mr-6 flex items-center justify-center"
          >
            <svg className="h-5 w-5 transition-transform group-hover:scale-110" viewBox="0 0 24 24">
              <defs>
                <radialGradient id="instagram-gradient-header" cx="30%" cy="107%" r="150%">
                  <stop offset="0%" stopColor="#fdf497" />
                  <stop offset="5%" stopColor="#fdf497" />
                  <stop offset="45%" stopColor="#fd5949" />
                  <stop offset="60%" stopColor="#d6249f" />
                  <stop offset="90%" stopColor="#285AEB" />
                </radialGradient>
              </defs>
              <path
                fill="url(#instagram-gradient-header)"
                d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"
              />
            </svg>
          </a>

          <Button
            nombre="Contactar"
            onClick={() => setContactOpen(true)}
            className="bg-brand-purple rounded-full px-6 py-2 font-bold text-white shadow-md transition-colors hover:bg-purple-700"
          />
        </nav>

        {/* Acciones Responsivas: Lupa en móviles + Menú Hamburguesa */}
        <div className="flex shrink-0 items-center gap-2 2xl:hidden">
          {/* Botón Lupa */}
          <button
            type="button"
            onClick={() => {
              const next = !mobileSearchOpen;
              setMobileSearchOpen(next);
              setMenuOpen(false);
              setCatalogDropdownOpen(false);
            }}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-gray-800 bg-gray-900 text-gray-300 transition-colors hover:text-white md:hidden"
            aria-label="Buscar en el catálogo"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>

          {/* Menú Hamburguesa */}
          <button
            type="button"
            className="group relative z-50 flex h-10 w-10 cursor-pointer flex-col items-center justify-center"
            aria-label="Abrir menú de navegación"
            onClick={() => {
              const next = !menuOpen;
              setMenuOpen(next);
              setMobileSearchOpen(false);
              if (!next) setCatalogDropdownOpen(false);
            }}
          >
            <div className={`${hamburgerLine} ${menuOpen ? "translate-y-3 rotate-45 bg-red-600!" : ""}`} />
            <div className={`${hamburgerLine} ${menuOpen ? "opacity-0" : ""}`} />
            <div className={`${hamburgerLine} ${menuOpen ? "-translate-y-3 -rotate-45 bg-red-600!" : ""}`} />
          </button>
        </div>
      </header>

      {/* --- DESPLIEGUE RÁPIDO DE BÚSQUEDA MÓVIL --- */}
      {mobileSearchOpen && (
        <div className="animate-in slide-in-from-top fixed top-15.25 right-0 left-0 z-40 border-b border-gray-800 bg-black/95 p-4 backdrop-blur-xl duration-200 md:hidden">
          <SearchBar onSearch={handleMobileSearch} />
        </div>
      )}

      {/* --- MENÚ DESPLEGABLE (Hamburguesa) --- */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 flex h-full w-full flex-col items-center justify-start gap-6 overflow-y-auto bg-black/95 px-6 pt-24 pb-12 backdrop-blur-xl 2xl:hidden">
          {links.map((item) => {
            if (item === "Catalogo") {
              return (
                <div key={item} className="flex w-full max-w-xs flex-col items-center">
                  <button
                    type="button"
                    onClick={() => setCatalogDropdownOpen((prev) => !prev)}
                    className="font-orbitron hover:text-brand-cyan relative flex cursor-pointer items-center gap-2 pb-1 text-2xl font-bold tracking-widest text-white uppercase transition-all duration-300"
                  >
                    <span>{item}</span>
                    <span className={`text-sm transition-transform duration-200 ${catalogDropdownOpen ? "text-brand-magenta rotate-180" : ""}`}>
                      ▼
                    </span>
                  </button>

                  {catalogDropdownOpen && (
                    <div className="mt-3 flex w-full flex-col gap-2 rounded-2xl border border-purple-500/30 bg-[#140a1c] p-3 shadow-xl">
                      {CATALOG_DROPDOWN_ITEMS.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => handleCategoryPick(cat.id)}
                          className={`w-full cursor-pointer rounded-xl px-4 py-2.5 text-left text-sm font-bold transition-all ${
                            cat.id === "oferta"
                              ? "text-red-400 hover:bg-red-500/15 hover:text-red-300"
                              : "hover:text-brand-cyan text-gray-200 hover:bg-white/10"
                          }`}
                        >
                          {cat.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item}
                to={`/#${item.toLowerCase()}`}
                onClick={(e) => handleNavClick(e, item.toLowerCase())}
                className="font-orbitron hover:text-brand-cyan relative pb-1 text-2xl font-bold tracking-widest text-white uppercase transition-all duration-300"
              >
                {item}
              </Link>
            );
          })}

          {/* Enlace a App Sorteos */}
          <Link
            to="/sorteos"
            onClick={() => {
              document.body.style.overflow = "";
              setMenuOpen(false);
              setCatalogDropdownOpen(false);
            }}
            className="font-orbitron relative flex items-center gap-2 pb-1 text-2xl font-bold tracking-widest text-cyan-400 uppercase transition-all duration-300 hover:text-cyan-300"
          >
            <span>🎰</span>
            <span>App Sorteos</span>
          </Link>

          {/* Enlace a Instagram */}
          <a
            href="https://instagram.com/entergame_ok"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 rounded-xl border border-gray-800 bg-gray-900 px-4 py-2 text-lg font-bold text-white"
          >
            <svg className="h-6 w-6" viewBox="0 0 24 24">
              <defs>
                <radialGradient id="instagram-gradient-mobile" cx="30%" cy="107%" r="150%">
                  <stop offset="0%" stopColor="#fdf497" />
                  <stop offset="5%" stopColor="#fdf497" />
                  <stop offset="45%" stopColor="#fd5949" />
                  <stop offset="60%" stopColor="#d6249f" />
                  <stop offset="90%" stopColor="#285AEB" />
                </radialGradient>
              </defs>
              <path
                fill="url(#instagram-gradient-mobile)"
                d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"
              />
            </svg>
            Seguinos en Instagram
          </a>

          <Button
            nombre="Contactar"
            onClick={handleMobileContact}
            className="font-orbitron bg-brand-purple rounded-full px-10 py-3 text-xl font-bold text-white shadow-lg transition-colors hover:bg-purple-700"
          />
        </div>
      )}

      <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />
    </>
  );
};

export default Header;