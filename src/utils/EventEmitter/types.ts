export interface IEventEmitterUnsubscribe {
    (): void;
}
export interface IEventEmitterListener<T = any> {
    (value: T):  void
}
export interface IEventEmitter<T = any> {
    subscribe(...listeners: IEventEmitterListener<T>[]): IEventEmitterUnsubscribe;
    destroy(): void;
    clear(): void;
};
