import { createElement } from "react";
import {
  Award,
  BadgeCheck,
  CircleDot,
  Cog,
  Crosshair,
  Factory,
  Layers,
  Package,
  Puzzle,
  Settings,
  Shield,
  Target,
  Wrench,
  Zap,
  type IconNode,
} from "lucide";

const ICONS: Record<string, IconNode> = {
  award: Award,
  "badge-check": BadgeCheck,
  "circle-dot": CircleDot,
  cog: Cog,
  crosshair: Crosshair,
  factory: Factory,
  layers: Layers,
  package: Package,
  puzzle: Puzzle,
  settings: Settings,
  shield: Shield,
  target: Target,
  wrench: Wrench,
  zap: Zap,
};

export function Icon({
  name,
  size = 24,
  className = "",
  drawn,
}: {
  name: string;
  size?: number;
  className?: string;
  drawn?: boolean;
}) {
  const node = ICONS[name];
  if (!node) return null;
  const state = drawn === undefined ? "" : drawn ? "is-drawn" : "is-hidden";
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={(1.5 * 24) / size}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`icon-draw ${state} ${className}`}
    >
      {node.map(([tag, attrs], index) =>
        createElement(tag, { ...attrs, key: index, pathLength: 1 }),
      )}
    </svg>
  );
}
