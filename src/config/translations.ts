/**
 * Loss-translation catalog (docs/02-mvp-scope.md F6).
 *
 * The burn number is converted into concrete local objects so it becomes
 * visceral. Anchors are Sri Lanka specific — that localization is the moat.
 *
 * Costs are integer cents, LKR. Values are user-editable in settings.
 * `icon` names refer to lucide-react-native outline icons.
 */

export type LossTranslation = {
  id: string;
  /** Pluralized noun phrase — copy composes it via copy.translations.quantity. */
  label: string;
  unitCostCents: number;
  icon: string;
  category: 'tech' | 'housing' | 'travel' | 'vehicle' | 'education';
};

export const LOSS_TRANSLATIONS: readonly LossTranslation[] = [
  {
    id: 'iphone-15',
    label: 'iPhone 15',
    unitCostCents: 29_500_000,
    icon: 'smartphone',
    category: 'tech',
  },
  {
    id: 'colombo-rent',
    label: 'months of Colombo rent',
    unitCostCents: 9_000_000,
    icon: 'house',
    category: 'housing',
  },
  {
    id: 'bali-trip',
    label: 'trips to Bali',
    unitCostCents: 24_000_000,
    icon: 'plane',
    category: 'travel',
  },
  {
    id: 'yamaha-fz',
    label: 'Yamaha FZ bikes',
    unitCostCents: 115_000_000,
    icon: 'bike',
    category: 'vehicle',
  },
  {
    id: 'university-year',
    label: 'years of university',
    unitCostCents: 40_000_000,
    icon: 'graduation-cap',
    category: 'education',
  },
] as const;
