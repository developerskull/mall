import {
  Apple,
  Coffee,
  Cookie,
  CupSoda,
  Egg,
  Milk,
  Package,
  Sparkles,
  Sprout,
  UtensilsCrossed,
  Wheat,
} from 'lucide-react';
import { CatalogItem, Category } from '../data/mockCatalog';

interface CategoryBadgeProps {
  item?: CatalogItem;
  category: Category;
  size?: 'sm' | 'md';
}

function resolveIcon(item: CatalogItem | undefined, category: Category) {
  if (item) {
    const low = item.name.toLowerCase();
    if (low.includes('egg')) return Egg;
    if (
      low.includes('milk') ||
      low.includes('butter') ||
      low.includes('paneer') ||
      low.includes('curd') ||
      low.includes('dahi')
    ) {
      return Milk;
    }
    if (low.includes('banana') || low.includes('apple') || low.includes('orange')) return Apple;
    if (item.category === 'Produce') return Sprout;
    if (
      low.includes('juice') ||
      low.includes('drink') ||
      low.includes('beer') ||
      low.includes('tonic') ||
      low.includes('ale') ||
      low.includes('cola') ||
      low.includes('sprite')
    ) {
      return CupSoda;
    }
    if (low.includes('tea') || low.includes('coffee') || low.includes('brew')) return Coffee;
    if (item.category === 'Staples') return Wheat;
    if (item.category === 'Snacks') return Cookie;
    if (item.category === 'Packaged & Meat') return UtensilsCrossed;
    if (item.category === 'Home & Care') return Sparkles;
  }

  switch (category) {
    case 'Dairy & Eggs':
      return Milk;
    case 'Produce':
      return Sprout;
    case 'Staples':
      return Wheat;
    case 'Beverages':
      return Coffee;
    case 'Snacks':
      return Cookie;
    case 'Packaged & Meat':
      return UtensilsCrossed;
    case 'Home & Care':
      return Sparkles;
    default:
      return Package;
  }
}

export function CategoryBadge({ item, category, size = 'md' }: CategoryBadgeProps) {
  const Icon = resolveIcon(item, category);
  const dim = size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-9 w-9 rounded-xl';
  const iconDim = size === 'sm' ? 'h-4 w-4' : 'h-[17px] w-[17px]';

  return (
    <div
      className={`shrink-0 flex items-center justify-center border border-orange-200/80 bg-orange-50/75 text-orange-600 dark:border-orange-500/25 dark:bg-orange-500/10 dark:text-orange-400 ${dim}`}
      aria-hidden="true"
    >
      <Icon className={iconDim} strokeWidth={1.85} />
    </div>
  );
}
