import {
  Armchair,
  BedDouble,
  Briefcase,
  Coffee,
  Factory,
  Leaf,
  Package,
  Palette,
  Pill,
  Shirt,
  Sparkles,
  Wheat,
  Wrench,
  type LucideIcon,
} from 'lucide-react';

const iconMap: Record<string, LucideIcon> = {
  Shirt,
  BedDouble,
  Pill,
  Briefcase,
  Leaf,
  Wheat,
  Coffee,
  Package,
  Wrench,
  Armchair,
  Sparkles,
  Palette,
  Factory,
};

export function IndustryIcon({
  name,
  className = 'h-5 w-5',
}: {
  name: string;
  className?: string;
}) {
  const Icon = iconMap[name] ?? Factory;
  return <Icon className={className} aria-hidden="true" />;
}
