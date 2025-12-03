import { subscribe } from "@/utils/subscribe";
import type { IEventEmitter, IEventEmitterListener } from "./types";

type TListener<T> = (event: T) => void;

export class EventEmitter<T = any> implements IEventEmitter<T> {
    private listeners: ((event: T) => void)[] | null;

    constructor(listeners?: TListener<T>[]) {
        this.listeners = listeners ? [...listeners] : [];
    }

    destroy() {
        this.listeners = null;
    }

    protected emit(data: T) {
        const {
            listeners
        } = this;
        if (listeners) {
            for (const listener of listeners) {
                try {
                    listener(data);
                } catch(error) {
                    console.error('EventEmitter:listener:error', error);
                }
            }
        }
    }

    subscribe(...listeners: IEventEmitterListener<T>[]) {
        return subscribe(this.listeners, listeners);
    }

    once(...listeners: IEventEmitterListener<T>[]) {
        const unsubscribe = this.subscribe(...listeners, () => {
            unsubscribe();
        });
        return unsubscribe;
    }

    clear() {
        this.listeners = [];
    }
}

export * from "./types";
