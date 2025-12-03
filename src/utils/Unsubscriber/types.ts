export interface IUnsubscriberUnsubscribeFn {
    (): void;
}
export interface IUnsubscriberUnsubscribeObject {
    unsubscribe(): void;
}
export type TUnsubscriberUnsubscribe = IUnsubscriberUnsubscribeFn
    | IUnsubscriberUnsubscribeObject;

export interface IUnsubscriber {
    add(...unsubscribers: TUnsubscriberUnsubscribe[]): IUnsubscriberUnsubscribeFn;
    unsubscribe(): void;
};
