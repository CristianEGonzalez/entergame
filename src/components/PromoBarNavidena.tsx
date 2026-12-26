import React from "react";
import { Link } from "react-router-dom";

interface PromoBarNavidenaProps {
  to?: string;
}

const PromoBarNavidena: React.FC<PromoBarNavidenaProps> = ({
  to = "/ruleta-navidena",
}) => {
  return (
    <Link
      to={to}
      aria-label="Ir a la Ruleta Navideña y ganar grandes descuentos"
      className="group block w-full border-b border-emerald-300/20 bg-linear-to-r from-[#06281e] via-[#0b4632] to-[#06281e] text-white shadow-sm transition-colors hover:from-[#073326] hover:via-[#0e573e] hover:to-[#073326]"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2.5 px-4 py-2 text-center sm:justify-between sm:text-left lg:py-3.5">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start lg:gap-3">
          <img
            src="/favicon.png"
            alt="EnterGame"
            className="h-5 w-5 rounded-full object-contain lg:h-6 lg:w-6"
          />
          <span className="font-orbitron text-[11px] font-black tracking-wide uppercase sm:text-xs lg:text-sm">
            <span className="text-brand-cyan">🎄 Especial Fiestas:</span>{" "}
            <span>Girá la Ruleta Navideña y ganá grandes descuentos</span>
          </span>
          <span className="hidden rounded-full border border-amber-300/40 bg-amber-400/15 px-2 py-0.5 text-[10px] font-bold text-amber-200 md:inline-block lg:px-2.5 lg:text-xs">
            Válido hasta el 24/12
          </span>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-linear-to-r from-brand-cyan to-brand-magenta px-3 py-1 text-[11px] font-black tracking-wider text-white uppercase shadow-xs transition-transform group-hover:scale-[1.03] lg:px-4 lg:py-1.5 lg:text-xs">
          <span>🎁 Ir a la ruleta</span>
          <span aria-hidden="true">→</span>
        </span>
      </div>
    </Link>
  );
};

export default PromoBarNavidena;