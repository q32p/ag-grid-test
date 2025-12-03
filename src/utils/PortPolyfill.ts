export class PortPolyfill extends EventTarget {
    postMessage(data: any) {
        this.dispatchEvent(new MessageEvent('message', {
            data,
        }));
    }
};
