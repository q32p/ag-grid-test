import { get } from "@/utils/get";
import { TAppLocale } from "../types";

export const locale: TAppLocale = {
    // Title
    Stats: "Stats",

    // METRIC_LABELS
    Cost: "Cost",
    Orders: "Orders",
    Returns: "Returns",
    Revenue: "Revenue",
    Buyouts: "Buyouts",

    // METADATA_LABELS
    Supplier: 'Supplier',
    Brand: 'Brand',
    Type: 'Type',
    Article: 'Article',

    Sum: 'Sum',
    Average: 'Average',

    group: 'Group',

    // Можно использовать шаблонны
    rowCount: 'Total {{count}} records',

    // Можно использовать функции
    updatingProgress: (v) => `Updating: ${get(v, 'progress')?.toFixed?.(2)}%`,
};
