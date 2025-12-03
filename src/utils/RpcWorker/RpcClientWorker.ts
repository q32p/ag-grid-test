import type {
    TRpcClientOptionsOnMessage,
    TRpcClientOptionsPostMessage,
} from "@/utils/rpc/types";
import { RpcClient } from "@/utils/rpc/RpcClient";
import { SyntheticWorker } from "@/utils/SyntheticWorker";
import { onRpcMessageProvider } from "./onRpcMessageProvider";

export type TRpcClientWorkerOptionsType = 'ordinary' | 'shared' | 'synthetic';
export type TRpcClientWorkerOptions = {
    type?: TRpcClientWorkerOptionsType,
    workerOptions?: WorkerOptions,
};

export class RpcClientWorker extends RpcClient {
    constructor(url: URL | string, options?: TRpcClientWorkerOptions) {
        const workerType = options?.type || 'ordinary';
        const workerOptions = {
            type: 'module',
            ...options?.workerOptions,
        };

        if (workerType === 'shared') {
            try {
                const worker = new SharedWorker(new URL(url), workerOptions as WorkerOptions);
                const {
                    port,
                } = worker;

                super({
                    postMessage: port.postMessage.bind(port) as TRpcClientOptionsPostMessage,
                    onMessage: onRpcMessageProvider(port) as TRpcClientOptionsOnMessage,
                });

                port.start();
                return;
            } catch(e) {
                console.warn('RpcClientWorker: SharedWorker is unavailable');
            }
        }

        if (workerType !== 'synthetic') {
            try {
                const worker = new Worker(new URL(url), workerOptions as WorkerOptions);
                super({
                    postMessage: worker.postMessage.bind(worker) as TRpcClientOptionsPostMessage,
                    onMessage: onRpcMessageProvider(worker) as TRpcClientOptionsOnMessage,
                });
                return;
            } catch(e) {
                console.warn('RpcClientWorker: Worker is unavailable. SyntheticWorker is used');
            }
        }

        /*
            Если не один воркер не доступен, создаем синтетический.
            Такое бывает при создании вложенных воркеров, в частности SharedWorker
        */
        const worker = new SyntheticWorker(url);
        super({
            postMessage: worker.postMessage.bind(worker) as TRpcClientOptionsPostMessage,
            onMessage: onRpcMessageProvider(worker),

            // Внутри одного потока сериализация не нужна
            serializable: false,
        });
    }
}
