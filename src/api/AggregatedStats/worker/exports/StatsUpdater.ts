import { TMetricsDataRaw, TMetricsSettings, TMetricsSettingsKey } from '@/types/stats.types'
import { dbAdStats, dbAdStats2, type AdStatsDatabase } from '@/dbs/stats.db';
import { STATS_API } from '@/api/Stats';
import { EventEmitter } from '@/utils/EventEmitter';
import { Unsubscriber } from '@/utils/Unsubscriber';
import {
    TGetAggregatedStatsRowsEvent,
} from '../../types';
import { ArticleGrouper } from './ArticleGrouper';
import { normalizeStatItem } from './normalizeStatItem';

export type TStatsUpdaterOptions = {
    expires: number,
    dataPortions: number,
    force: boolean,
};

class StatsUpdater extends EventEmitter<TGetAggregatedStatsRowsEvent> {
    private db: AdStatsDatabase;
    private db2: AdStatsDatabase;
    private options: TStatsUpdaterOptions;
    private updateExpires = 0;
    private unsubscrier = new Unsubscriber();

    constructor(
        db: AdStatsDatabase,
        db2: AdStatsDatabase,
        options?: Partial<TStatsUpdaterOptions>,
    ) {
        super();
        const expires = options?.expires || 1000 * 60 * 60 * 24;
        const force = options?.force || false;

        this.db = db;
        this.db2 = db2;
        this.options = {
            force,
            expires,
            dataPortions: options?.dataPortions || 10000,
        };

        let aborted = false;
        const timeout = Math.min(expires, 10_000);
        const check = async (force?: boolean) => {
            if (aborted) {
                return;
            }

            try {
                await this.checkUpdate(force);
                setTimeout(check, timeout);
            } catch(error) {
                console.error('checkUpdate:error', error);
            }
        };

        check(force);

        this.unsubscrier.add(() => {
            aborted = true;
        });
    }

    destroy(): void {
        this.unsubscrier.unsubscribe();
        super.destroy();
    }

    async getActualDB() {
        const isAddtional = await this.get(TMetricsSettingsKey.isAdditionalDB);
        return isAddtional ? this.db2 : this.db;
    }

    private async checkUpdate(force = false) {
        const currentUpdate = Date.now();

        if (!force) {
            if (currentUpdate < this.updateExpires) {
                return
            }

            const dataExpires = await this.get(TMetricsSettingsKey.dataExpires) || 0;
            if (currentUpdate < dataExpires) {
                this.updateExpires = dataExpires;
                return;
            }
        }

        this.updateExpires = currentUpdate + this.options.expires;
        return this.update();
    }

    private async get(key: TMetricsSettingsKey) {
        const data = await this.db.settings.get(key);
        return data?.value;
    }

    private set(key: TMetricsSettingsKey, value: any) {
        return this.db.settings.put({
            key,
            value,
        });
    }


    private async update() {
        const additional = await this.get(TMetricsSettingsKey.isAdditionalDB) ? 0 : 1;
        const dbMain = this.db;
        const db = additional ? this.db2 : dbMain;

        /*
            На сервере могут быть ограничения по максимальному объему отдаваемых данных,
            да и Нашему приаложению в принципе может не хватить ресурсов,
            поэтому добавляем возможность брать их порциями
        */
        const {
            dataPortions: limit,
        } = this.options;

        let daysRange = 0;
        let count = 1;
        let offset = 0;

        /*
            Немного параллелим получение данных
            пока работаем в этом потоке
        */
        let portionPromise: Promise<TMetricsDataRaw> | null = fetchNextPortion();

        function fetchNextPortion() {
            return offset < count ? STATS_API.getStatsData({
                offset,
                limit,
            }) : null;
        }

        /*
            Порционное обновление могло начаться в другой вкладке браузера
            поэтому постараемся не очищать таблицы во время этого процесса,
            но тем не менее, не останавливаем обновление на этой странице,
            так как на другой странице процесс обновленя мог быть внезапно
            прерван закрытием вкладки
        */
        let startedUpdate = 0;
        await dbMain.transaction('rw', [dbMain.settings], async () => {
            startedUpdate = await this.get(TMetricsSettingsKey.startedUpdate) as 0 | 1;
            if (!startedUpdate) {
                await this.set(TMetricsSettingsKey.startedUpdate, 1);
            }
        });
        if (!startedUpdate) {
            await db.transaction('rw', db.tables, async () => {
                const settings = db.settings;

                await Promise.all([
                    ...db.tables
                        .filter((t) => t !== settings)
                        .map(table => table.clear()),
                    settings.put({
                        key: TMetricsSettingsKey.lastRow,
                        value: 0,
                    }),
                ]);
            });
        }


        while(portionPromise) {
            const data = await portionPromise;
            const {
                items: sourceItems,
            } = data;
            count = data.count;

            if (count < 1) {
                break;
            }

            daysRange = data.daysRange;
            offset += limit;

            /*
                Если внезапно возникла ситуация параллельного обновления данных
                на разных вкладках браузера,
                то стараемся добвлять только новые фрагменты данных
            */
            const lastRow = (await db.settings.get(TMetricsSettingsKey.lastRow))?.value || 0;

            if (offset < lastRow) {
                offset = lastRow;
                portionPromise = fetchNextPortion();
                if (!portionPromise) {
                    await db.settings.put({
                        key: TMetricsSettingsKey.startedUpdate,
                        value: 0,
                    });
                    break;
                }
                continue;
            }


            /*
                Параллелим получение очередной порции данных
                пока работаем в этом потоке
            */
            portionPromise = fetchNextPortion();

            const difference = offset - lastRow;
            const items = sourceItems
                .slice(sourceItems.length - difference)
                .map(normalizeStatItem);

            const articleGrouper = new ArticleGrouper();
            const aggregate = articleGrouper.aggregate.bind(articleGrouper);

            await db.transaction('rw', db.tables, async () => {
                /*
                    Считываем последнее состоянние агрегированных групп
                */
                const groups = await Promise.all([
                    db.suppliers.orderBy('lastUpdate').toArray(),
                    db.brands.orderBy('lastUpdate').toArray(),
                    db.types.orderBy('lastUpdate').toArray(),
                ]);
                groups.forEach((group) => {
                    group.forEach(aggregate);
                });

                items.forEach(aggregate);

                const {
                    groups: groupsData,
                } = articleGrouper.getData();

                await Promise.all([
                    db.articles.bulkPut(items),
                    db.suppliers.bulkPut(groupsData.supplier),
                    db.brands.bulkPut(groupsData.brand),
                    db.types.bulkPut(groupsData.type),
                    db.settings.bulkPut([
                        {
                            key: TMetricsSettingsKey.daysRange,
                            value: daysRange,
                        },
                        {
                            key: TMetricsSettingsKey.lastRow,
                            value: offset,
                        },
                        ...(offset < count ? [] : [
                            {
                                key: TMetricsSettingsKey.startedUpdate,
                                value: 0,
                            },
                            {
                                key: TMetricsSettingsKey.dataExpires,
                                value: this.updateExpires,
                            },
                        ] as TMetricsSettings[])
                    ]),
                ]);
                this.emit({
                    type: 'updating',
                    payload: {
                        progress: offset / count,
                    },
                });
            });
        }

        await this.set(TMetricsSettingsKey.isAdditionalDB, additional);

        this.emit({
            type: 'updated',
        });
    }
}

export const statsUpdater = new StatsUpdater(dbAdStats, dbAdStats2, {
    // expires: 1000 * 60,
    // dataPortions: 100,
    expires: 1000 * 60 * 60 * 24,
    dataPortions: 5000,
    // force: true,
});
