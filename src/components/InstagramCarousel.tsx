import React, { useState, useEffect } from 'react';
import enterGameLogo from '../assets/EnterGameLogo.png';

interface Post {
  id: number | string;
  permalink: string;
  imageUrl: string;
  caption: string;
  mediaType: 'sorteo' | 'preventa' | 'novedad' | 'oferta';
}

interface CachedPosts {
  data: Post[];
  timestamp: number;
}

const CACHE_KEY = 'entergame_ig_posts_cache';
const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 1 semana

function readCachedPosts(): Post[] | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;

    const parsed: CachedPosts = JSON.parse(raw);
    const isExpired = Date.now() - parsed.timestamp > CACHE_TTL_MS;

    if (isExpired || !Array.isArray(parsed.data) || parsed.data.length === 0) {
      localStorage.removeItem(CACHE_KEY);
      return null;
    }

    return parsed.data;
  } catch {
    localStorage.removeItem(CACHE_KEY);
    return null;
  }
}

export const InstagramCarousel: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>(() => readCachedPosts() || []);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [loading, setLoading] = useState(() => !readCachedPosts());

  useEffect(() => {
    let isMounted = true;

    const fetchPosts = async () => {
      const scriptUrl = import.meta.env.VITE_GOOGLE_SCRIPT_URL;

      if (!scriptUrl) {
        console.error('Falta configurar VITE_GOOGLE_SCRIPT_URL en las variables de entorno.');
        if (isMounted) setLoading(false);
        return;
      }

      try {
        const separator = scriptUrl.includes('?') ? '&' : '?';
        const response = await fetch(`${scriptUrl}${separator}sheet=IG_Posts`);
        const data = await response.json();

        if (!isMounted || !Array.isArray(data)) return;

        const payload: CachedPosts = {
          data,
          timestamp: Date.now(),
        };
        localStorage.setItem(CACHE_KEY, JSON.stringify(payload));

        setPosts((prev) => {
          if (JSON.stringify(prev) === JSON.stringify(data)) {
            return prev;
          }
          setCurrentIndex(0);
          return data;
        });
      } catch (error) {
        console.error('Error al cargar posts desde Google Sheets:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchPosts();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (posts.length <= 1 || isPaused) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev >= posts.length - 1 ? 0 : prev + 1));
    }, 5000);

    return () => clearInterval(interval);
  }, [posts.length, isPaused]);

  if (loading || !posts || posts.length === 0) {
    return (
      <div className="flex w-full flex-col items-center justify-center lg:justify-end">
        <div className="relative w-full max-w-105 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl">
          {/* Cabecera */}
          <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/90 px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 overflow-hidden rounded-full bg-linear-to-tr from-yellow-400 via-red-500 to-purple-600 p-0.5">
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-white">
                  <img
                    src={enterGameLogo}
                    alt="EnterGame Logo"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
              <div>
                <p className="text-xs font-bold text-gray-900">entergame_ok</p>
                <p className="text-[10px] text-gray-500">Instagram Feed</p>
              </div>
            </div>
            <span className="rounded-full bg-gray-200 px-2.5 py-1 text-[10px] font-bold text-gray-600">
              Cargando...
            </span>
          </div>

          {/* Cuerpo esqueleto cuadrado */}
          <div className="relative flex aspect-square w-full flex-col items-center justify-center gap-3 bg-slate-900 text-white">
            <div className="h-9 w-9 animate-spin rounded-full border-3 border-white/25 border-t-brand-cyan" />
            <p className="text-xs font-semibold tracking-wide text-slate-200">
              Cargando publicaciones...
            </p>
          </div>

          {/* Pie esqueleto */}
          <div className="space-y-3 bg-white p-4">
            <div className="space-y-1.5">
              <div className="h-3 w-11/12 animate-pulse rounded bg-gray-200" />
              <div className="h-3 w-3/4 animate-pulse rounded bg-gray-200" />
            </div>
            <div className="h-10 w-full animate-pulse rounded-xl bg-gray-200" />
          </div>
        </div>
      </div>
    );
  }

  const safeIndex = currentIndex < posts.length ? currentIndex : 0;
  const currentPost = posts[safeIndex];

  const badgeConfig = {
    sorteo: { text: 'SORTEO!', bg: 'bg-brand-red text-white' },
    preventa: { text: '¡PREVENTA!', bg: 'bg-brand-cyan text-gray-900' },
    novedad: { text: '¡NOVEDAD!', bg: 'bg-purple-600 text-white' },
    oferta: { text: 'OFERTA', bg: 'bg-green-600 text-white' },
  };

  const normalizedType =
    (currentPost.mediaType?.toLowerCase().trim() as keyof typeof badgeConfig) || 'preventa';
  const currentBadge = badgeConfig[normalizedType] || badgeConfig.preventa;

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev === 0 ? posts.length - 1 : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev >= posts.length - 1 ? 0 : prev + 1));
  };

  return (
    <div
      className="flex w-full flex-col items-center justify-center lg:justify-end"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Contenedor de la Tarjeta */}
      <div className="relative w-full max-w-105 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl transition-all duration-300">
        {/* Cabecera estilo Instagram */}
        <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50/90 px-4 py-3 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 overflow-hidden rounded-full bg-linear-to-tr from-yellow-400 via-red-500 to-purple-600 p-0.5">
              <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-white">
                <img
                  src={enterGameLogo}
                  alt="EnterGame Logo"
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-900">entergame_ok</p>
              <p className="text-[10px] text-gray-500">Instagram Feed</p>
            </div>
          </div>
          <span
            className={`animate-pulse rounded-full px-2.5 py-1 text-[10px] font-black shadow-sm ${currentBadge.bg}`}
          >
            {currentBadge.text}
          </span>
        </div>

        {/* Imagen del post con enlace */}
        <a
          href={currentPost.permalink}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative block aspect-square w-full overflow-hidden bg-gray-900"
        >
          <img
            src={currentPost.imageUrl}
            alt="Publicación de EnterGame"
            loading="eager"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 flex items-end bg-linear-to-t from-black/80 via-transparent to-transparent p-6 opacity-0 transition-opacity group-hover:opacity-100">
            <span className="w-full rounded-xl border border-white/20 bg-white/25 py-2.5 text-center text-xs font-bold text-white shadow-lg backdrop-blur-md">
              Ver publicación en Instagram ↗
            </span>
          </div>
        </a>

        {/* Pie de tarjeta y Botón */}
        <div className="bg-white p-4">
          <p className="mb-3 line-clamp-2 min-h-8 text-xs font-medium text-gray-700">
            {currentPost.caption}
          </p>
          <a
            href={currentPost.permalink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-purple-600 via-pink-600 to-orange-500 py-3 text-center text-xs font-bold text-white shadow-md transition-all hover:opacity-95"
          >
            Ir al post de Instagram 🚀
          </a>
        </div>
      </div>

      {/* Controles del Carrusel */}
      {posts.length > 1 && (
        <div className="mt-4 flex items-center gap-4">
          <button
            onClick={handlePrev}
            className="rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-bold text-gray-800 shadow-md transition-all hover:bg-gray-100"
          >
            ← Anterior
          </button>
          <span className="text-xs font-bold text-white">
            {safeIndex + 1} / {posts.length}
          </span>
          <button
            onClick={handleNext}
            className="rounded-full border border-gray-200 bg-white px-4 py-2 text-xs font-bold text-gray-800 shadow-md transition-all hover:bg-gray-100"
          >
            Siguiente →
          </button>
        </div>
      )}
    </div>
  );
};

export default InstagramCarousel;