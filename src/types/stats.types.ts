
// данные с бэкенда
export type TStatItemRaw = {
    type: string,
    article: string, // артикул
    brand: string, // бренд
    supplier: string, // поставщик
    cost: number[], // цена в этот день за штуку
    orders: number[], // заказы за день
    returns: number[], // возвраты за день
    lastUpdate: string, // дата последнего обновления
};

export type TAggregateSum = {
    cost: number,
    orders: number,
    returns: number,
    buyouts: number,
    revenue: number,
};

// расширенная модель данных для отображения в гриде
export type TStatItem = Omit<TStatItemRaw, 'lastUpdate'> & {
    lastUpdate: number,
    revenue:number[], // расход за день; считается как cost *
    buyouts: number[], // выкупы за день; считается как orders - returns
    sums: TAggregateSum,
};
export type TStatItemGroup = TStatItem & {
    id?: string,
    count: number,
};

export type TStatItemKey = keyof TStatItem;
export type TLevelKey = 'supplier' | 'brand' | 'type' | 'article';
export type TMetricKey = 'cost' | 'orders' | 'returns' | 'revenue' | 'buyouts';

export type TMetricsDataRaw = {
    items: TStatItemRaw[],
    count: number,
    daysRange: number,
};
export type TMetricsData = {
    items: TStatItem[],
    count: number,
    daysRange: number,
};

export enum TMetricsSettingsKey {
    daysRange = 'daysRange',
    dataExpires = 'dataExpires',
    startedUpdate = 'startedUpdate',
    lastRow = 'lastRow',
    isAdditionalDB = 'isAdditionalDB',
};
export type TMetricsSettings = {
    key: TMetricsSettingsKey.daysRange,
    value: number,
} | {
    key: TMetricsSettingsKey.dataExpires,
    value: number,
} | {
    key: TMetricsSettingsKey.startedUpdate,
    value: 0 | 1,
} | {
    key: TMetricsSettingsKey.lastRow,
    value: number,
} | {
    key: TMetricsSettingsKey.isAdditionalDB,
    value: 0 | 1,
};
