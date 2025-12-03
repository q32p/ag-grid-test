import { getEnvContext } from "@/utils/getEnvContext";
import type {
    TRpcConnectOptionsPostMessage,
    TRpcConnectOptionsOnMessage
} from "@/utils/rpc/types";
import { RpcConnect } from "@/utils/rpc/RpcConnect";
import { SyntheticWorker } from "@/utils/SyntheticWorker";
import { onRpcMessageProvider } from "./onRpcMessageProvider";


export class RpcConnectWorker extends RpcConnect {
    static async run(exports: Record<string, any>) {
        /*
            Зафиксируем, что произведена ининциализация основного воркера
            и проверим, находимся ли Мы в дочернем воркере
        */
        if (await SyntheticWorker.incrementIndex() > 1) {
            const syntheticWorker = await SyntheticWorker.connect();
            new RpcConnect({
                postMessage: syntheticWorker.postMessage.bind(syntheticWorker) as TRpcConnectOptionsPostMessage,
                onMessage: onRpcMessageProvider(syntheticWorker) as TRpcConnectOptionsOnMessage,
                exports,

                // Внутри одного потока сериализация не нужна
                serializable: false,
            });
            syntheticWorker.start();
            return;
        }

        const self = getEnvContext();
        /*
            Если это SharedWorker.
            В SharedWorker нет метода postMessage
        */
        if (!self.postMessage) {
            const connections: RpcConnect[] = [];
            self.addEventListener('connect', (e: any) => {
                console.log('RpcConnectWorker: connect');
                const source: MessagePort = e.source;

                connections.push(new RpcConnect({
                    getConnections: () => connections,
                    postMessage: source.postMessage.bind(source) as TRpcConnectOptionsPostMessage,
                    onMessage: onRpcMessageProvider(source) as TRpcConnectOptionsOnMessage,
                    exports,
                }));

                source.start();
            }, false);
            return;
        }

        /*
            Если это обычный Worker или окно
        */
        new RpcConnect({
            postMessage: self.postMessage.bind(self) as TRpcConnectOptionsPostMessage,
            onMessage: onRpcMessageProvider(self) as TRpcConnectOptionsOnMessage,
            exports,
        });
    }
}
