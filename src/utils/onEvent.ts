
type TUnsubscribe = () => void;
type TEventListenerOptions = boolean | AddEventListenerOptions | undefined;

export function onEvent(
    ctx: EventTarget,
    type: string,
    listener: (event: any) => any,
    options?: TEventListenerOptions
): TUnsubscribe {
    ctx.addEventListener(type, listener, options);
    return () => {
        ctx.removeEventListener(type, listener, options);
    };
}
