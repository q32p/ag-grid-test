import { TRpcTaskContext } from '@/utils/rpc';
import { TMetricsDataRaw, TStatItemRaw } from '@/types/stats.types';
import { TGetStatsDataParams } from '@/api/Stats/types';

const BRANDS = ['Nike', 'Adidas', 'ARMADABOOTS', 'Ecco', 'Asolo', 'Lomer'];

const TYPES = ['Кеды', 'Кроссовки', 'Ботинки'];

const SUPPLIERS = ['ООО Обувной барыга', 'ООО Пупа и Лупа', 'ЗАО Госбюджетраспил'];

const SIGNAL_CHECK_ITERATION = 10000;
const DEFAULT_LIMIT = 1e5;
// const DEFAULT_LIMIT = 1000;
const DAYS_RANGE = 30;

function getRandomIndexFromArray<T>(array: T[]) {
    return Math.floor(Math.random() * array.length);
}

export const getVersion = () => 1;

export const getStatsCount = () => DEFAULT_LIMIT;

export const getDaysRange = () => DAYS_RANGE;

export async function getStatsData(this: TRpcTaskContext, params?: TGetStatsDataParams): Promise<TMetricsDataRaw> {
    const offset = params?.offset || 0;
    const limit = params?.limit;
    const size = limit === undefined ? DEFAULT_LIMIT : limit;

    const pow = Math.max(Math.log10(size), 8);
    const items: TStatItemRaw[] = [];

    for (let i = 0; i < size; i++) {
        const brand = BRANDS[getRandomIndexFromArray(BRANDS)];
        const type = TYPES[getRandomIndexFromArray(TYPES)];
        const supplier = SUPPLIERS[getRandomIndexFromArray(SUPPLIERS)];
        const cost: number[] = [];
        const orders: number[] = [];
        const returns: number[] = [];

        for (let day = 0; day < DAYS_RANGE; day++) {
            const dayCost = Math.round(Math.random() * 95000) + 5000;
            const dayOrders = Math.round(Math.random() * 100);
            cost.push(dayCost);
            orders.push(dayOrders);
            returns.push(Math.round(Math.random() * dayOrders * 0.5));
        }

        const lastUpdateShift = Math.round(Math.random() * 30) * 24 * 60 * 60 * 1000;
        const lastUpdate = new Date(Date.now() - lastUpdateShift).toISOString();

        items.push({
            article: `${offset + i}`.padStart(pow, '0'),
            type,
            brand,
            supplier,
            cost,
            orders,
            returns,
            lastUpdate,
        });

        if (i && i % SIGNAL_CHECK_ITERATION === 0) {
            await this.interrupt();
            if (this.signal.aborted) {
                throw new Error('aborted');
            }
        }
    }

    return {
        daysRange: DAYS_RANGE,
        items,
        count: DEFAULT_LIMIT,
    };
}
