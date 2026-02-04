import { styled, Tab, Tabs } from '@mui/material';
import { useTranslation } from 'react-i18next';

export interface SortingTabsProps {
  selectedTabIndex: number;
  onTabChange: (tabValue: SortingValue) => void;
}

export const SORTING_OPTIONS = [
  {
    translationKey: 'sorting.newest',
    value: 'newest',
  },
  {
    translationKey: 'sorting.oldest',
    value: 'oldest',
  },
  {
    translationKey: 'sorting.mostPopular',
    value: 'favourites',
  },
] as const;

export type SortingValue = (typeof SORTING_OPTIONS)[number]['value'];

const CustomTab = styled(Tab)`
  white-space: nowrap;
  min-width: auto;
  padding: 6px 12px;
  font-size: 0.875rem;
`;

export function SortingTabs({ selectedTabIndex, onTabChange }: SortingTabsProps) {
  const { t } = useTranslation();

  return (
    <Tabs value={selectedTabIndex} indicatorColor="primary" textColor="primary" variant="standard" sx={{ minHeight: 'auto' }}>
      {SORTING_OPTIONS.map((tab, index) => (
        <CustomTab key={tab.translationKey + index} label={t(tab.translationKey)} onClick={() => onTabChange(tab.value as SortingValue)} />
      ))}
    </Tabs>
  );
}

export function calculateSelectedTabIndex(order: 'ASC' | 'DESC', orderBy: string): number {
  if (order === 'ASC' && orderBy === 'createdAt') {
    return 1; // oldest
  } else if (orderBy === 'upvotes' || orderBy === 'seenCount') {
    return 2; // favourites
  }
  return 0; // newest (default)
}

export function getSortingParamsFromTabValue(tabValue: SortingValue): { orderBy: string; order: 'ASC' | 'DESC' } {
  switch (tabValue) {
    case 'newest':
      return { orderBy: 'createdAt', order: 'DESC' };
    case 'oldest':
      return { orderBy: 'createdAt', order: 'ASC' };
    case 'favourites':
      return { orderBy: 'upvotes', order: 'DESC' };
    default:
      return { orderBy: 'createdAt', order: 'DESC' };
  }
}
