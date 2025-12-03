
export function subscribe(collection: any[] | null, listeners: any[] | null) {
    listeners && collection && collection.push(...listeners);
    return () => {
        /*
            Вычищаем все ссылки в замыкании,
            чтобы сборщик мусора мог высвободить память
            и чтобы повторно что-нибудь не удалить
        */
        if (!listeners || !collection) {
            return;
        }

        for (const listener of listeners) {
            const index = collection.indexOf(listener);
            index < 0 || collection.splice(index, 1);
        }
        listeners = collection = null;
    };
}
