import React, { useState, useEffect } from "react";
import confetti from "canvas-confetti";

interface PremioSegmento {
  id: number;
  label: string;
  shortLabel: string;
  color: string;
  textColor: string;
  weight: number;
}

interface CouponData {
  nombre: string;
  apellido: string;
  dni: string;
  premio: string;
}

// Podés agregar, quitar o modificar premios acá libremente.
// El tamaño de cada gajo se ajusta solo y el cálculo respeta el "weight" (probabilidad).
const PREMIOS_NAVIDENOS: PremioSegmento[] = [
  {
    id: 0,
    label: "$ 5.000 de Descuento",
    shortLabel: "$ 5.000",
    color: "#0AB9E6", // brand-cyan
    textColor: "#ffffff",
    weight: 30,
  },
  {
    id: 2,
    label: "$ 15.000 de Descuento",
    shortLabel: "$ 15.000",
    color: "#10b981", // esmeralda
    textColor: "#ffffff",
    weight: 10,
  },
  {
    id: 3,
    label: "10% de Descuento",
    shortLabel: "10% OFF",
    color: "#e11d48", // rojo frambuesa vibrante
    textColor: "#ffffff",
    weight: 15,
  },
  {
    id: 4,
    label: "$ 7.500 de Descuento",
    shortLabel: "$ 7.500",
    color: "#7c3aed", // violeta
    textColor: "#ffffff",
    weight: 25,
  },
  {
    id: 5,
    label: "Envío gratis",
    shortLabel: "ENVÍO GRATIS",
    color: "#f906f2", // brand-magenta
    textColor: "#ffffff",
    weight: 15,
  },
  {
    id: 6,
    label: "$ 10.000 de Descuento",
    shortLabel: "$ 10.000",
    color: "#2563eb", // azul eléctrico vibrante
    textColor: "#ffffff",
    weight: 20,
  },
  {
    id: 7,
    label: "15% de Descuento",
    shortLabel: "15% OFF",
    color: "#f59e0b", // dorado VIP (muy baja probabilidad)
    textColor: "#ffffff",
    weight: 1,
  },
];

let audioCtx: AudioContext | null = null;
let isAudioMuted = false;

function initAudio() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

function playTickSound(frequency = 750, duration = 0.03) {
  if (isAudioMuted) return;
  try {
    initAudio();
    if (!audioCtx) return;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(120, audioCtx.currentTime + duration);

    gain.gain.setValueAtTime(0.18, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + duration);
  } catch (e) {
    console.error(e);
  }
}

function playWinSound() {
  if (isAudioMuted) return;
  try {
    initAudio();
    if (!audioCtx) return;
    const notes = [261.63, 329.63, 392.0, 523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, index) => {
      if (!audioCtx) return;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      const startTime = audioCtx.currentTime + index * 0.08;
      const duration = 0.45;

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startTime);

      gain.gain.setValueAtTime(0.18, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(startTime);
      osc.stop(startTime + duration);
    });
  } catch (e) {
    console.error(e);
  }
}

const RuletaNavidena: React.FC = () => {
  const SHEET_API_URL = import.meta.env.VITE_GOOGLE_SCRIPT_URL;

  // Formulario de registro
  const [nombre, setNombre] = useState<string>("");
  const [apellido, setApellido] = useState<string>("");
  const [dni, setDni] = useState<string>("");
  const [isSubmittingForm, setIsSubmittingForm] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Modal de consulta de cupón existente ("Ver mi cupón")
  const [isLookupModalOpen, setIsLookupModalOpen] = useState<boolean>(false);
  const [lookupDni, setLookupDni] = useState<string>("");
  const [isLookingUp, setIsLookingUp] = useState<boolean>(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [foundCoupon, setFoundCoupon] = useState<CouponData | null>(null);

  // Estado de la ruleta
  const [isAuthorized, setIsAuthorized] = useState<boolean>(false);
  const [hasSpun, setHasSpun] = useState<boolean>(false);
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [rotation, setRotation] = useState<number>(0);
  const [wonPrize, setWonPrize] = useState<PremioSegmento | null>(null);
  const [savingPrize, setSavingPrize] = useState<boolean>(false);
  const [soundMutedState, setSoundMutedState] = useState<boolean>(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const toggleSound = () => {
    initAudio();
    isAudioMuted = !isAudioMuted;
    setSoundMutedState(isAudioMuted);
    if (!isAudioMuted) playTickSound(880, 0.05);
  };

  const pickWeightedPrizeIndex = (): number => {
    const totalWeight = PREMIOS_NAVIDENOS.reduce((acc, item) => acc + item.weight, 0);
    const array = new Uint32Array(1);
    window.crypto.getRandomValues(array);
    const randomValue = (array[0] / (0xffffffff + 1)) * totalWeight;

    let cumulative = 0;
    for (let i = 0; i < PREMIOS_NAVIDENOS.length; i++) {
      cumulative += PREMIOS_NAVIDENOS[i].weight;
      if (randomValue < cumulative) {
        return i;
      }
    }
    return 0;
  };

  const fireCelebrationConfetti = () => {
    confetti({
      particleCount: 110,
      spread: 80,
      origin: { y: 0.6 },
      colors: ["#0AB9E6", "#f906f2", "#fbbf24", "#10b981"],
    });
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const dniLimpio = dni.replace(/\D/g, "").trim();
    if (!nombre.trim() || !apellido.trim() || dniLimpio.length < 7) {
      setFormError("Por favor completá Nombre, Apellido y un DNI válido.");
      return;
    }

    setIsSubmittingForm(true);

    try {
      const response = await fetch(SHEET_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify({
          action: "registrar",
          nombre: nombre.trim(),
          apellido: apellido.trim(),
          dni: dniLimpio,
        }),
      });

      const result = await response.json();

      if (result.status === "pending_spin") {
        if (result.nombre) setNombre(String(result.nombre));
        if (result.apellido) setApellido(String(result.apellido));
        setDni(dniLimpio);
        setFormError(null);
        setIsAuthorized(true);
        setIsSubmittingForm(false);
        return;
      }

      if (result.status === "exists") {
        setFormError(`El DNI ${dniLimpio} ya participó. Podés consultar tu premio desde el botón "Ver mi cupón".`);
        setIsSubmittingForm(false);
        return;
      }

      if (result.status !== "ok") {
        throw new Error(result.message || "Error al validar tus datos.");
      }

      setIsAuthorized(true);
    } catch (err) {
      console.error("Error registrando participante:", err);
      setFormError("Hubo un problema de conexión al validar tu DNI. Intentá nuevamente.");
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleLookupCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setLookupError(null);
    setFoundCoupon(null);

    const dniLimpio = lookupDni.replace(/\D/g, "").trim();
    if (dniLimpio.length < 7) {
      setLookupError("Ingresá un DNI válido para buscar tu cupón.");
      return;
    }

    setIsLookingUp(true);
    try {
      const response = await fetch(SHEET_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify({
          action: "consultar",
          dni: dniLimpio,
        }),
      });

      const result = await response.json();

      if (result.status === "found") {
        setFoundCoupon({
          nombre: result.nombre || "",
          apellido: result.apellido || "",
          dni: result.dni || dniLimpio,
          premio: result.premio || "Pendiente",
        });
      } else {
        setLookupError(result.message || "No se encontró ningún cupón con ese DNI.");
      }
    } catch (err) {
      console.error("Error consultando cupón:", err);
      setLookupError("No se pudo consultar en este momento. Probá de nuevo.");
    } finally {
      setIsLookingUp(false);
    }
  };

  const savePrizeToSheet = async (dniValue: string, prizeLabel: string) => {
    setSavingPrize(true);
    const dniLimpio = dniValue.replace(/\D/g, "").trim();

    try {
      await fetch(SHEET_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify({
          action: "guardarPremio",
          dni: dniLimpio,
          premio: prizeLabel,
        }),
      });
    } catch (err) {
      console.error("Error al guardar premio en Sheets:", err);
    } finally {
      setSavingPrize(false);
    }
  };

  const handleSpin = () => {
    if (!isAuthorized || isSpinning || hasSpun) return;
    initAudio();
    setIsSpinning(true);

    const winnerIndex = pickWeightedPrizeIndex();
    const selectedPrize = PREMIOS_NAVIDENOS[winnerIndex];

    const sliceAngle = 360 / PREMIOS_NAVIDENOS.length;
    const sliceCenterAngle = winnerIndex * sliceAngle + sliceAngle / 2;
    const extraSpins = 360 * 6;
    const targetRotation = extraSpins + (360 - sliceCenterAngle);

    setRotation(targetRotation);

    const duration = 5000;
    const startTime = performance.now();
    let lastSliceStep = -1;
    const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);

    const tickLoop = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const currentAngle = easeOutQuart(progress) * targetRotation;
      const currentStep = Math.floor(currentAngle / sliceAngle);

      if (currentStep !== lastSliceStep) {
        lastSliceStep = currentStep;
        playTickSound(520 + progress * 380, 0.03);
      }

      if (progress < 1) {
        requestAnimationFrame(tickLoop);
      } else {
        setIsSpinning(false);
        setHasSpun(true);
        setWonPrize(selectedPrize);
        playWinSound();
        fireCelebrationConfetti();
        savePrizeToSheet(dni, selectedPrize.label);
      }
    };

    requestAnimationFrame(tickLoop);
  };

  const openLookupModal = () => {
    setLookupDni("");
    setLookupError(null);
    setFoundCoupon(null);
    setIsLookupModalOpen(true);
  };

  const sliceAngle = 360 / PREMIOS_NAVIDENOS.length;

  const conicGradient = PREMIOS_NAVIDENOS.map((item, idx) => {
    const start = idx * sliceAngle;
    const end = (idx + 1) * sliceAngle;
    return `${item.color} ${start}deg ${end}deg`;
  }).join(", ");

  return (
    <div className="min-h-screen bg-[#f1f5f9] pb-16 text-slate-800">
      {/* Cabecera */}
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-4 border-b border-slate-200 px-4 pt-8 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-black tracking-tight text-slate-800 sm:text-3xl">
            <span>Ruleta Navideña</span>
            <span>🎄</span>
          </h1>
          <p className="mt-0.5 text-xs font-semibold text-slate-500 sm:text-sm">
            Especial Fiestas <span className="font-orbitron text-brand-cyan font-bold">Enter</span>
            <span className="font-orbitron text-brand-magenta font-bold">Game</span> — ¡Girá y llevate tu cupón!
          </p>
          <p className="mt-0.5 text-xs font-semibold text-red-300 sm:text-sm">
            «En consolas, el descuento tiene un tope del 10 %»
          </p>

        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <button type="button" onClick={openLookupModal} className="text-brand-cyan cursor-pointer rounded-xl border border-cyan-200 bg-cyan-50 px-3.5 py-2 text-xs font-bold shadow-sm transition-all hover:bg-cyan-100">
            🎟️ Ver mi cupón
          </button>

          <button type="button" onClick={toggleSound} className="flex cursor-pointer items-center space-x-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 shadow-sm transition-all hover:bg-slate-50 hover:text-slate-900">
            <span>{soundMutedState ? "🔇" : "🔊"}</span>
            <span>{soundMutedState ? "Sonido Silenciado" : "Sonido Activado"}</span>
          </button>
        </div>
      </section>

      {/* Contenido Principal: Ruleta a la izquierda (7 cols) + Formulario a la derecha (5 cols) */}
      <main className="mx-auto grid w-full max-w-6xl grid-cols-1 items-start gap-8 px-4 pt-6 lg:grid-cols-12">
        {/* Panel Izquierdo: Ruleta */}
        <div className="flex flex-col space-y-6 lg:col-span-7">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-sm sm:p-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
              <span className="text-brand-cyan inline-flex items-center rounded-full border border-cyan-200 bg-cyan-50 px-3 py-1 text-xs font-semibold">
                <span className="bg-brand-cyan mr-2 h-2 w-2 rounded-full"></span>
                <span>{PREMIOS_NAVIDENOS.length} premios disponibles</span>
              </span>
              <span className="font-mono text-xs text-slate-400">{hasSpun ? "Cupón asignado" : isSpinning ? "Girando..." : isAuthorized ? "Listo para girar" : "Completá el formulario"}</span>
            </div>

            {/* Disco de la Ruleta */}
            <div className="relative mx-auto my-4 flex h-80 w-80 items-center justify-center sm:h-96 sm:w-96">
              {/* Puntero superior */}
              <div className="absolute -top-4 left-1/2 z-30 -translate-x-1/2 drop-shadow-md">
                <div className="h-0 w-0 border-x-14 border-t-24 border-x-transparent border-t-red-600" />
              </div>

              <div
                style={{
                  background: `conic-gradient(${conicGradient})`,
                  transform: `rotate(${rotation}deg)`,
                  transition: isSpinning ? "transform 5s cubic-bezier(0.15, 0.85, 0.2, 1)" : "none",
                }}
                className="relative h-full w-full overflow-hidden rounded-full border-[6px] border-slate-900 shadow-[0_12px_35px_rgba(15,23,42,0.22)]">
                {PREMIOS_NAVIDENOS.map((item, idx) => {
                  const angle = idx * sliceAngle + sliceAngle / 2;
                  return (
                    <div
                      key={item.id}
                      style={{
                        transform: `rotate(${angle}deg)`,
                      }}
                      className="pointer-events-none absolute inset-0 flex justify-center pt-11 sm:pt-14">
                      <span style={{ color: item.textColor }} className="max-w-19.5 text-center text-[10px] leading-tight font-black tracking-tight uppercase drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)] sm:max-w-23 sm:text-xs">
                        {item.shortLabel}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Centro con favicon.png */}
              <div className="absolute z-20 flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border-4 border-slate-900 bg-[#0b0713] shadow-lg sm:h-20 sm:w-20">
                <img src="/favicon.png" alt="EnterGame" className="h-11 w-11 object-contain sm:h-13 sm:w-13" />
              </div>
            </div>

            {/* Botón Principal de Giro */}
            <div className="mt-7">
              <button
                type="button"
                onClick={handleSpin}
                disabled={!isAuthorized || isSpinning || hasSpun}
                className={`w-full rounded-2xl px-6 py-4 text-lg font-black tracking-wider uppercase shadow-md transition-all duration-300 sm:text-xl ${
                  isAuthorized && !isSpinning && !hasSpun ? "from-brand-cyan to-brand-magenta cursor-pointer bg-linear-to-r via-sky-500 text-white hover:scale-[1.01] active:scale-95" : "cursor-not-allowed bg-slate-200 text-slate-400"
                }`}>
                {isSpinning ? "🎄 ¡Girando Ruleta...!" : hasSpun ? "✅ ¡Ya usaste tu giro!" : isAuthorized ? "🎁 ¡GIRAR RULETA NAVIDEÑA!" : "🔒 Registrate en el formulario para girar"}
              </button>
            </div>

            {/* Resultado del Premio recién ganado */}
            {wonPrize && (
              <div className="mt-7 border-t border-slate-100 pt-6">
                <p className="text-xs font-black tracking-widest text-amber-500 uppercase">⭐ ¡FELICITACIONES {nombre.toUpperCase()}! ⭐</p>
                <div className="from-brand-cyan to-brand-magenta my-2 bg-linear-to-r bg-clip-text text-3xl font-black text-transparent sm:text-4xl">{wonPrize.label}</div>
                <p className="mt-2 text-xs font-semibold text-amber-700">🎄 Cupón válido únicamente para canjear en tus compras hasta el 24/12/2026.</p>
                <p className="mt-1 text-xs text-slate-500">{savingPrize ? "Guardando tu cupón en el sistema..." : `Guardado con el DNI ${dni}. Podés volver a consultarlo cuando quieras con "Ver mi cupón".`}</p>
              </div>
            )}
          </div>
        </div>

        {/* Panel Derecho: Formulario de Registro */}
        <div className="flex flex-col space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-7">
            <h2 className="font-orbitron mb-1 text-base leading-snug font-black text-slate-800 uppercase sm:text-lg">GIRA LA RULETA Y GANÁ TU CUPÓN NAVIDEÑO</h2>
            <p className="mb-5 text-xs text-slate-500">Completá tus datos para habilitar el giro. Solo se permite 1 participación por DNI.</p>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 uppercase">Nombre</label>
                <input
                  type="text"
                  required
                  disabled={isAuthorized || isSubmittingForm}
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej: Lucas"
                  className="focus:border-brand-cyan w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-800 focus:bg-white focus:outline-none disabled:opacity-60"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 uppercase">Apellido</label>
                <input
                  type="text"
                  required
                  disabled={isAuthorized || isSubmittingForm}
                  value={apellido}
                  onChange={(e) => setApellido(e.target.value)}
                  placeholder="Ej: Gómez"
                  className="focus:border-brand-cyan w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-800 focus:bg-white focus:outline-none disabled:opacity-60"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700 uppercase">DNI (sin puntos)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  disabled={isAuthorized || isSubmittingForm}
                  value={dni}
                  onChange={(e) => setDni(e.target.value.replace(/\D/g, ""))}
                  placeholder="Ej: 38123456"
                  maxLength={9}
                  className="focus:border-brand-magenta w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-800 focus:bg-white focus:outline-none disabled:opacity-60"
                />
              </div>

              {formError && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-600">⚠️ {formError}</div>}

              {isAuthorized ? (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-bold text-emerald-700">✅ Datos validados. ¡Ya podés girar la ruleta a la izquierda!</div>
              ) : (
                <button
                  type="submit"
                  disabled={isSubmittingForm}
                  className="from-brand-cyan to-brand-magenta w-full cursor-pointer rounded-2xl bg-linear-to-r via-sky-500 px-6 py-3.5 text-sm font-black tracking-wider text-white uppercase shadow-md transition-all hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60">
                  {isSubmittingForm ? "Validando DNI..." : "Registrarse y habilitar giro"}
                </button>
              )}
            </form>
          </div>
        </div>
      </main>

      {/* Modal para consultar un cupón ya ganado ("🎟️ Ver mi cupón") */}
      {isLookupModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#140a1c] px-6 py-4 text-white">
              <h3 className="font-orbitron text-sm font-black tracking-wide uppercase">🎟️ Consultar mi cupón</h3>
              <button type="button" onClick={() => setIsLookupModalOpen(false)} className="cursor-pointer rounded-full bg-white/10 px-2.5 py-1 text-xs font-bold hover:bg-white/20">
                ✕
              </button>
            </div>

            <div className="p-6">
              {foundCoupon ? (
                <div className="space-y-4 text-center">
                  <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/90 p-5">
                    <p className="text-[11px] font-black tracking-widest text-amber-700 uppercase">🎟️ Tu cupón navideño registrado</p>
                    <p className="mt-1 text-sm font-semibold text-slate-700">
                      {foundCoupon.nombre} {foundCoupon.apellido} — DNI {foundCoupon.dni}
                    </p>
                    <div className="from-brand-cyan to-brand-magenta mt-1 bg-linear-to-r bg-clip-text text-2xl font-black text-transparent sm:text-3xl">{foundCoupon.premio}</div>
                    <p className="mt-2 text-[11px] font-semibold text-amber-800">Válido solo para canjear en compras hasta el 24/12/2026.</p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setFoundCoupon(null);
                        setLookupDni("");
                      }}
                      className="flex-1 cursor-pointer rounded-xl border border-slate-200 bg-slate-100 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-200">
                      Consultar otro DNI
                    </button>
                    <button type="button" onClick={() => setIsLookupModalOpen(false)} className="flex-1 cursor-pointer rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-black">
                      Cerrar
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleLookupCoupon} className="space-y-4">
                  <p className="text-xs text-slate-500">Ingresá el DNI con el que participaste para ver el premio asignado.</p>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-slate-700 uppercase">DNI (sin puntos)</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      value={lookupDni}
                      onChange={(e) => setLookupDni(e.target.value.replace(/\D/g, ""))}
                      placeholder="Ej: 38123456"
                      maxLength={9}
                      className="focus:border-brand-cyan w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-800 focus:bg-white focus:outline-none"
                    />
                  </div>

                  {lookupError && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-600">⚠️ {lookupError}</div>}

                  <button type="submit" disabled={isLookingUp} className="w-full cursor-pointer rounded-2xl bg-slate-900 px-6 py-3 text-sm font-black tracking-wider text-white uppercase transition-all hover:bg-black disabled:opacity-60">
                    {isLookingUp ? "Buscando..." : "Buscar mi cupón"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RuletaNavidena;
