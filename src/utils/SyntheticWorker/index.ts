import { PortPolyfill } from "@/utils/PortPolyfill";
import { getEnvContext } from "@/utils/getEnvContext";

function noop() {}

export type TSyntheticWorkerListener = (parent: SyntheticWorker) => void;

export class SyntheticWorker extends PortPolyfill {
    private static listeners: TSyntheticWorkerListener[] = [];

    /*
        Счётчик хранится в глоблальном контексте,
        а не в статических свойствах класса, так как подгружаемые
        скрипты синтетических воркеров могут ссылаться на собственные классы
    */
    private static lastIndexKey = 'SyntheticWorkerLastIndex';
    private static сonsistencyPromiseKey = 'SyntheticWorkerСonsistencyPromise';

    private deferredMessages: any[] | null = [];

    /*
        Инициализируем синтетичские воркеры последовательно
        чтобы во вложенном воркеке не подписаться на чужой обработчик
    */
    private static onInit(callback: () => void) {
        const self: any = getEnvContext();
        const сonsistencyPromise: Promise<void>= self[SyntheticWorker.сonsistencyPromiseKey]
            || Promise.resolve();
        self[SyntheticWorker.сonsistencyPromiseKey] = сonsistencyPromise
            .then(callback)
            .catch(noop);
    }

    static incrementIndex() {
        const ctx: any = getEnvContext();
        const index = Number(ctx[SyntheticWorker.lastIndexKey] || 0) + 1;
        ctx[SyntheticWorker.lastIndexKey] = index;
        return Promise.resolve(index);
    }

    static async connect() {
        return new Promise<SyntheticWorker>((resolve) => {
            SyntheticWorker.listeners.push(resolve);
        });
    }

    constructor(scriptURL: string | URL) {
        super();
        /*
            Откладываем инициализацию в конец итерации event loop,
            чтобы в первой инициализирующей итерации родительского воркера
            Нам было гарантированно известно, что сейчас
            исполняется код не из синтетического воркера
        */
        SyntheticWorker.onInit(() => {
            const listeners: TSyntheticWorkerListener[] = SyntheticWorker.listeners = [];
            return import(/* @vite-ignore */ (new URL(scriptURL)).href)
                .then(() => {
                    for (const listener of listeners) {
                        listener(this);
                    }
                });
        });
    }

    postMessage(data: any) {
        const deferredMessages = this.deferredMessages;
        if (deferredMessages) {
            deferredMessages.push(data);
            return;
        }
        super.postMessage(data);
    }

    start() {
        const deferredMessages = this.deferredMessages;
        if (!deferredMessages) {
            return;
        }
        this.deferredMessages = null;
        for (const message of deferredMessages) {
            super.postMessage(message);
        }
    }
};
