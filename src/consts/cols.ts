
export const SORTABLE_COLS = [
    'cost',
    'orders',
    'returns',
    'buyouts',
    'revenue',
].reduce((a, key) => {
    a.push(`sums.${key}`);

    /*
        Индексировать каждый день накладно конечно,
        но если нужно, чтобы сортировка по ним работала...
    */
    /*
    for (let i = 0; i < 30; i++) {
        a.push(`${key}.d${i}`);
    }
    */

    /*
        Почему-то нельзя использовать числовый фрагементы в пути ключа
        для индексации
        for (let i = 0; i < 30; i++) {
            a.push(`${key}.${i}`);
        }
    */

    return a;
}, ['lastUpdate']);
