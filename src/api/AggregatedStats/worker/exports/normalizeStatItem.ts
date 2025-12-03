import { TStatItem, TStatItemRaw } from '@/types/stats.types'

export function normalizeStatItem(item: TStatItemRaw): TStatItem {
    const {
        cost,
        orders,
        returns
    } = item;
    const daysRange = cost.length;
    const buyouts: number[] = [];
    const revenue: number[] = [];

    let costSum = 0;
    let ordersSum = 0;
    let returnsSum = 0;
    let buyoutsSum = 0;
    let revenueSum = 0;

    for (
        let dayIndex = 0;
        dayIndex < daysRange;
        dayIndex++
    ) {
        buyouts[dayIndex] = orders[dayIndex] - returns[dayIndex];
        revenue[dayIndex] = cost[dayIndex] * buyouts[dayIndex]

        costSum += cost[dayIndex];
        ordersSum += orders[dayIndex];
        returnsSum += returns[dayIndex];
        buyoutsSum += buyouts[dayIndex];
        revenueSum += revenue[dayIndex];
    }

    return {
        ...item,
        // _lastUpdate: item.lastUpdate,
        lastUpdate: (new Date(item.lastUpdate)).getTime(),
        revenue,
        buyouts,
        sums: {
            cost: costSum,
            orders: ordersSum,
            returns: returnsSum,
            buyouts: buyoutsSum,
            revenue: revenueSum,
        },
    };
}
