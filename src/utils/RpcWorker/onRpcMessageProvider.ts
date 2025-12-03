import { onEvent } from "@/utils/onEvent";

export function onRpcMessageProvider(ctx: EventTarget) {
    return (listener: (event: any) => any) => onEvent(ctx, 'message', listener);
}
