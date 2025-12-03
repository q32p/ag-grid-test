import { TAppLocaleKey } from '@/translation';
import { TLevelKey, TMetricKey } from '@/types/stats.types';

export const METRIC_OPTIONS: TMetricKey[] = [
    'cost',
    'orders',
    'returns',
    'revenue',
    'buyouts',
];

export const METRIC_LABELS: Record<TMetricKey, TAppLocaleKey> = {
    cost: 'Cost',
    orders: 'Orders',
    returns: 'Returns',
    revenue: 'Revenue',
    buyouts: 'Buyouts',
};

export const METADATA_LABELS: Record<TLevelKey, TAppLocaleKey> = {
    supplier: 'Supplier',
    brand: 'Brand',
    type: 'Type',
    article: 'Article',
};

export const ORDERED_LEVELS: TLevelKey[] = [
    'supplier',
    'brand',
    'type',
];
