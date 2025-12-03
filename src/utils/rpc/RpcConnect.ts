import {
    TRpcType,
    TRpcClientMessage,
    TRpcConnectMessage,
    TRpcConnectTask,
    TRpcConnectMessageResult,
    TRpcConnectMessageSubCall,
    TRpcEncodedData,
    TRpcAgent,
    TRpcConnectMessageSubCallResult,
    TRpcTaskContext,
    TRpcConnectOptions,
    TRpcConnectOptionsGetConnections,
    IRpcConnect,
    TRpcConnectOptionsInit,
} from './types';
import { Unsubscriber } from '@/utils/Unsubscriber';
import { wait } from '@/utils/wait';
import { RpcCoder } from './RpcCoder';
import { invokeBase } from '@/utils/invoke';
import { getBase } from '@/utils/get';

export class RpcConnect {
    static interrupt = wait;
    private options: TRpcConnectOptions;
    private nextCallbackCallIndex = 0;
    private slotTaskMap = new Map<string, TRpcConnectTask>();
    private getConnections: TRpcConnectOptionsGetConnections;
    private unsubscriber = new Unsubscriber();


    constructor(options: TRpcConnectOptionsInit | TRpcConnectOptions) {
        this.options = {
            serializable: true,
            ...(typeof options === 'function' ? options() : options),
        };
        this.getConnections = () => this.options.getConnections?.() || [this as IRpcConnect];
        this.unsubscriber.add(this.options.onMessage(this.handleMessage.bind(this)));
    }

    destroy() {
        this.unsubscriber.unsubscribe();
    }

    dispatch(data: any) {
        this.dispatchEncoded((new RpcCoder()).encode(data, false));
    }

    dispatchEncoded(encodedData: TRpcEncodedData) {
        this.sendMessage([
            TRpcAgent.Server,
            TRpcType.Dispatch,
            encodedData,
        ]);
    }

    private sendMessage(messageData: TRpcConnectMessage) {
        this.options.postMessage(messageData);
    }

    private async invoke(
        requestId: string,
        methodName: string,
        encodedArgs: any,
        middleware?: (fn: (args: any) => Promise<any>, args: any) => Promise<any>,
    ) {
        const coder = this.options.serializable ? new RpcCoder((fnIndex: number) => {
            return (...params) => this.callClientFn(requestId, fnIndex, params);
        }, {
            useSymols: true,
        }) : null;
        const signal: any = new EventTarget();
        const context: TRpcTaskContext = {
            signal,
            interrupt: wait,
            getConnections: this.getConnections,
            dispatch: (data: any) => {
                this.dispatchEncoded(coder?.encode(data, false) || data);
            },
            dispatchToAll(data: any) {
                const encodedData = coder?.encode(data, false) || data;
                for (const connection of this.getConnections()) {
                    connection.dispatchEncoded(encodedData);
                }
            },
        };

        signal.aborted = false;
        signal.addEventListener('abort', () => {
            signal.aborted = true;
        });

        this.slotTaskMap.set(requestId, [
            context,
            coder,
            new Map()
        ]);

        let result: any;
        let isError = 0;

        const methodPath = methodName.split('.');
        const exports = this.options.exports;
        const method = getBase(exports, methodPath);
        const args = coder?.decode(encodedArgs) || encodedArgs || [];
        const callback = (args: any) => invokeBase(exports, methodPath, args);

        try {
            if (method) {
                result = await (middleware ? middleware(callback, args) : callback(args));
            } else {
                isError = 1;
                result = new Error(`Method "${methodName}" is not exist. All methods: ${
                    Object.keys(exports).join(', ')
                } and their subfields`);
            }
        } catch(error: any) {
            console.error('Connect:Call:error', error, {
                methodName,
                encodedArgs,
                args,
                method,
            });
            isError = 1;
            result = new Error(`${methodPath}: ${error.toString()}`);
            result.name = error.name;
            result.code = error.code;
        }

        this.sendMessage([
            TRpcAgent.Server,
            TRpcType.Result,
            requestId,
            isError,
            coder?.encode(result, false) || result,
        ] as TRpcConnectMessageResult);
        this.slotTaskMap.delete(requestId);
    }

    private async handleMessage({ data }: MessageEvent<TRpcClientMessage>) {
        if (data[0] as TRpcAgent !== TRpcAgent.Client) {
            return;
        }

        const requestId = data[2];

        switch (data[1]) {
            case TRpcType.Call:
                return this.invoke(requestId, data[3], data[4]);

            case TRpcType.Subscribe:
                return this.invoke(requestId, data[3], data[4], async (fn, param: [Promise<void>, any[]]) => {
                    const unsubscribe = await fn(param[1]);
                    await param[0];
                    if (typeof unsubscribe === 'function') {
                        unsubscribe();
                    }
                });

            case TRpcType.SubCall: {
                let encodedResult: TRpcEncodedData;
                let isError = 0;

                const task = this.slotTaskMap.get(requestId);
                let args: any;

                if (task) {
                    let result: TRpcEncodedData;
                    const coder = task[1];

                    try {
                        args = coder?.decode(data[5]) || data[5] || [];
                        result = await coder?.invoke(data[4], args);
                    } catch (error: any) {
                        console.error('Connect:SubCall:error', error, {
                            args,
                        });
                        isError = 1;
                        result = error;
                    }

                    encodedResult = coder?.encode(result) || result;
                } else {
                    encodedResult = (new RpcCoder()).encode(new Error('Connect: Terminated task'));
                    isError = 1;
                }

                this.sendMessage([
                    TRpcAgent.Server,
                    TRpcType.SubResult,
                    requestId,
                    data[3],
                    isError,
                    encodedResult,
                ] as TRpcConnectMessageSubCallResult);
                return;
            }

            case TRpcType.SubResult: {
                const task = this.slotTaskMap.get(requestId);
                if (!task) {
                    return;
                }

                const subtask = task[2].get(data[3]);
                if (!subtask) {
                    return;
                }

                subtask(task[1]?.decode(data[5]) || data[5], data[4]);

                task[2].delete(data[3]);
                return;
            }
        }

        console.warn('Connect: Unknown client message', data);
    }

    private callClientFn(requestId: string, fnIndex: number, args: any[]) {
        return new Promise((resolve, reject) => {
            const task = this.slotTaskMap.get(requestId);

            if (!task) {
                reject(new Error('Connect: Terminated task'));
                return;
            }

            const subCallIndex = this.nextCallbackCallIndex;

            this.nextCallbackCallIndex++;

            task[2].set(subCallIndex, (subject: any, isError) => {
                (isError ? reject : resolve)(subject);
            });

            this.sendMessage([
                TRpcAgent.Server,
                TRpcType.SubCall,
                requestId,
                subCallIndex,
                fnIndex,
                task[1]?.encode(args),
            ] as TRpcConnectMessageSubCall);
        });
    }
}
