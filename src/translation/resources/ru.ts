import { get } from "@/utils/get";
import { TAppLocale } from "../types";

export const locale: TAppLocale = {
    // Title
    Stats: "Статистика",

    // METRIC_LABELS
    Cost: "Расходы",
    Orders: "Заказы",
    Returns: "Возвраты",
    Revenue: "Доход",
    Buyouts: "Выкупы",

    // METADATA_LABELS
    Supplier: 'Поставщик',
    Brand: 'Бренд',
    Type: 'Тип',
    Article: 'Артикль',

    Sum: 'Сумма',
    Average: 'Среднее',

    group: 'Группа',

    // Можно использовать шаблонны
    rowCount: 'Всего {{count}} записей',

    // Можно использовать функции
    updatingProgress: (v) => `Обновление: ${get(v, 'progress')?.toFixed?.(2)}%`,
};
