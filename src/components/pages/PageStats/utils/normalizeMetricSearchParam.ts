import { METRIC_OPTIONS } from '@/consts';
import { TMetricKey } from '@/types/stats.types';

export function normalizeMetricSearchParam(value: any): TMetricKey {
    return value && METRIC_OPTIONS.includes(value) ? value : METRIC_OPTIONS[0];
}
