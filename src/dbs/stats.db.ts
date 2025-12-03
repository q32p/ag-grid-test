import Dixie, { Table } from 'dexie';
import { TMetricsSettings, TStatItem } from '@/types/stats.types';
import { SORTABLE_COLS } from '@/consts';

const MAIN_INDEXES_STRING = SORTABLE_COLS.join(', ');

export class AdStatsDatabase extends Dixie {
    settings!: Table<TMetricsSettings>;
    suppliers!: Table<TStatItem>;
    articles!: Table<TStatItem>;
    brands!: Table<TStatItem>;
    types!: Table<TStatItem>;

    constructor(user_uuid: string) {
        super(user_uuid);

        this.version(1).stores({
            settings: '&key',
            articles: `&article, supplier, brand, type, ${MAIN_INDEXES_STRING}`,
            suppliers: `&supplier, article, ${MAIN_INDEXES_STRING}`,
            brands: `&id, supplier, brand, ${MAIN_INDEXES_STRING}`,
            types: `&id, supplier, brand, type, ${MAIN_INDEXES_STRING}`,
        });
    }
}

/*
    Дополнительная база для того, чтобы пользоваться одной базой,
    пока другая медленно обновляется
*/
export const dbAdStats = new AdStatsDatabase('AdStatsDatabase');
export const dbAdStats2 = new AdStatsDatabase('AdStats2Database');
