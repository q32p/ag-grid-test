import { TStatItem, TStatItemGroup } from '@/types/stats.types'
import { Grouper } from '@/utils/Grouper';

export class ArticleGrouper extends Grouper<'supplier' | 'brand' | 'type', TStatItem | TStatItemGroup, TStatItemGroup> {
    constructor() {
        super(['supplier', 'brand', 'type'], (accumulate, item, groupKeys) => {
            const {
                sums,
            } = item;

            if (!accumulate) {
                const next: TStatItemGroup = {
                    ...item,
                    supplier: '',
                    article: '',
                    brand: '',
                    type: '',
                    cost: [...item.cost],
                    orders: [...item.orders],
                    returns: [...item.returns],
                    buyouts: [...item.buyouts],
                    revenue: [...item.revenue],
                    sums: {
                        ...sums,
                    },
                    count: (item as TStatItemGroup).count || 1,
                };

                const idParts = [];
                for (const key of groupKeys) {
                    const value = item[key];
                    next[key] = value;
                    value && idParts.push(value);
                }
                next.id = idParts.join('|');

                return next;
            }

            accumulate.lastUpdate = Math.max(accumulate.lastUpdate, item.lastUpdate);
            accumulate.count++;

            sumDays(accumulate.cost, item.cost);
            sumDays(accumulate.orders, item.orders);
            sumDays(accumulate.returns, item.returns);
            sumDays(accumulate.buyouts, item.buyouts);
            sumDays(accumulate.revenue, item.revenue);

            const {
                sums: accumulateSums
            } = accumulate;

            accumulateSums.cost += sums.cost;
            accumulateSums.orders += sums.orders;
            accumulateSums.returns += sums.returns;
            accumulateSums.buyouts += sums.buyouts;
            accumulateSums.revenue += sums.revenue;

            return accumulate;
        });

        function sumDays(aggregatedDays: number[], days: number[]) {
            const length = aggregatedDays.length;
            for (let i = 0; i < length; i++) {
                aggregatedDays[i] += days[i];
            }
        }
    }
}
