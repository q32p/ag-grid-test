import type {
    IUnsubscriber,
    IUnsubscriberUnsubscribeFn,
    TUnsubscriberUnsubscribe
} from "./types";
import { subscribe } from "@/utils/subscribe";

export class Unsubscriber implements IUnsubscriber {
    private unsubscribers: TUnsubscriberUnsubscribe[];

    constructor(unsubscribers?: TUnsubscriberUnsubscribe[]) {
        this.unsubscribers = unsubscribers ? [...unsubscribers] : [];
    }

    add(...unsubscribers: TUnsubscriberUnsubscribe[]): IUnsubscriberUnsubscribeFn {
        return subscribe(this.unsubscribers, unsubscribers);
    }

    unsubscribe(): void {
        const unsubscribers = this.unsubscribers;
        this.unsubscribers = [];
        for (const unsubscribe of unsubscribers) {
            if (typeof unsubscribe === 'function') {
                unsubscribe();
            } else {
                unsubscribe.unsubscribe()
            }
        }
    }
}

export * from "./types";
