import { SIMULATION_BANNER } from "@/lib/constants";

export function SimulationStrip() {
  return (
    <div className="border-b border-[#f2de9e] bg-amberLight px-3 py-1.5 text-center text-[11px] font-medium leading-tight text-amber">
      {SIMULATION_BANNER}
    </div>
  );
}
