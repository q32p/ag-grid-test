import { TMetricsSettingsKey } from '@/types/stats.types'
import { statsUpdater } from './StatsUpdater';

export * from './getGroupedStats';

export const getStatsCount = async () => {
    const db = await statsUpdater.getActualDB();
    return db.articles.count();
};

export const getDaysRange = async () => {
    const db = await statsUpdater.getActualDB();
    const settingDaysRange = await db.settings.get({
        key: TMetricsSettingsKey.daysRange,
    });
    return settingDaysRange?.value || 0;
};

export * from './StatsUpdater';

