import {
    TRpcType,
    TRpcClientMessage,
    TRpcConnectMessage,
    TRpcClientTask,
    TRpcClientMessageEvent,
    TRpcClientMessageCall,
    TRpcClientMessageSubCall,
    TRpcAgent,
    TRpcClientMessageSubCallResult,
    TRpcClientOptions,
    TRpcClientOptionsInit,
    TRpcClientRequestOptions,
    TRpcUnsubscribe,
} from './types';
import { RpcCoder } from './RpcCoder';
import { onEvent } from '@/utils/onEvent';
import { EventEmitter } from '@/utils/EventEmitter';
import { Unsubscriber } from '@/utils/Unsubscriber';
import { delay } from '@/utils/delay';


export class RpcClient extends EventEmitter {
    static DEFAULT_EVENTS = [
        'abort',
        // 'pause',
        // 'continue',
    ];

    private nextCallbackCallIndex = 0;
    private options: TRpcClientOptions;
    private taskMap = new Map<string, TRpcClientTask>();
    private unsubscriber = new Unsubscriber();

    constructor(options: TRpcClientOptionsInit | TRpcClientOptions) {
        super();
        this.options = {
            serializable: true,
            ...(typeof options === 'function' ? options() : options),
        };
        this.unsubscriber.add(this.options.onMessage(this.handleMessage.bind(this)));
    }

    destroy() {
        this.unsubscriber.unsubscribe();
        super.destroy();
    }

    private getRequestId() {
        return `${Date.now().toString(36)}${Math.random().toString(36).substring(2, 6)}`;
    }


    private sendMessage(messageData: TRpcClientMessage) {
        this.options.postMessage(messageData);
    }

    private sendEvent(requestId: string, event: string, detail?: any) {
        const task = this.taskMap.get(requestId);
        task && this.sendMessage([
            TRpcAgent.Client,
            TRpcType.Event,
            requestId,
            event,
            task[1]?.encode(detail) || detail,
        ] as TRpcClientMessageEvent);
    }

    call<R = any>(method: string, args?: any[], options?: TRpcClientRequestOptions): Promise<R> {
        return this.callBase(TRpcType.Call, method, args, options);
    }

    on(event: string, args?: any[], options?: TRpcClientRequestOptions): TRpcUnsubscribe {
        let unsubscribe: any;
        this.callBase(TRpcType.Subscribe, event, [
            new Promise<void>((resolve) => {
                unsubscribe = resolve;
            }),
            args,
        ], options);
        return unsubscribe;
    }

    private callBase<R = any>(
        type: TRpcType.Call | TRpcType.Subscribe,
        method: string,
        args?: any[],
        options?: TRpcClientRequestOptions,
    ) {
        return new Promise<R>((resolve, reject) => {
            const selfOptions = this.options;
            const requestId = this.getRequestId();
            const coder = selfOptions.serializable ? new RpcCoder((fnIndex) => {
                return (...params: any[]) => this.callConnectFn(requestId, fnIndex, params);
            }, {
                useSymols: true,
            }) : null;
            const unsubscriber = new Unsubscriber();

            this.taskMap.set(requestId, [
                (subject, isError) => {
                    unsubscriber.unsubscribe();
                    (isError ? reject : resolve)(subject);
                },
                coder,
                new Map(),
            ]);

            if (options) {
                const timeout = options.timeout || selfOptions.timeout || 0;
                let {
                    signal,
                } = options;

                function abort(message: string) {
                    const error = new Error(`${method}: ${message}`);
                    error.name = 'AbortError';
                    (error as any).code = 20;
                    reject(error);
                }

                timeout && unsubscriber.add(delay(() => {
                    abort(`The method execution timeout has been reached`);
                    this.sendEvent(requestId, 'abort');
                }, timeout));

                signal && [...RpcClient.DEFAULT_EVENTS, ...(options.events || [])].forEach((eventName) => {
                    unsubscriber.add(onEvent(signal, eventName, (e: Event) => {
                        if (eventName === 'abort') {
                            abort(`The method execution was aborted`);
                        }
                        this.sendEvent(requestId, eventName, (e as CustomEvent).detail);
                    }));
                });
            }

            this.sendMessage([
                TRpcAgent.Client,
                type,
                requestId,
                method,
                coder?.encode(args) || args,
            ] as TRpcClientMessageCall);
        });
    }

    private async handleMessage({ data }: MessageEvent<TRpcConnectMessage>) {
        if (data[0] as TRpcAgent !== TRpcAgent.Server) {
            return;
        }
        const type = data[1];
        const serializable = this.options.serializable;

        if (type === TRpcType.Dispatch) {
            this.emit(serializable ? (new RpcCoder()).decode(data[2]) : data[2]);
            return;
        }

        const requestId = data[2];
        const task = this.taskMap.get(requestId);

        if (!task) {
            if (data[1] !== TRpcType.SubCall) {
                return;
            }

            const error = new Error('Client: Terminated task');

            const coder = serializable ? new RpcCoder() : null;

            console.error('Client:Call:SubCall', error, {
                args: coder?.decode(data[5]) || data[5] || [],
            });

            this.sendMessage([
                TRpcAgent.Client,
                TRpcType.SubResult,
                requestId,
                data[3],
                1,
                coder?.encode(error) || error,
            ] as TRpcClientMessageSubCallResult);
            return;
        }

        const coder = task[1];

        switch (type) {
            case TRpcType.Result:
                task[0](coder?.decode(data[4], false) || data[4], data[3]);
                this.taskMap.delete(requestId);
                return;

            case TRpcType.SubResult: {
                const subCallIndex = data[3];
                const subtask = task[2].get(subCallIndex);

                if (subtask) {
                    subtask(coder?.decode(data[5]) || data[5], data[4]);
                    task[2].delete(subCallIndex);
                }

                return;
            }

            case TRpcType.SubCall: {
                let result: any;
                let isError = 0;
                let args = coder?.decode(data[5]) || data[5] || [];
                try {
                    result = await coder?.invoke(data[4], args);
                } catch (error: any) {
                    console.error('Client:Call:SubCall', error, {
                        args,
                    });
                    isError = 1;
                    result = error;
                }

                this.sendMessage([
                    TRpcAgent.Client,
                    TRpcType.SubResult,
                    requestId,
                    data[3],
                    isError,
                    coder?.encode(result) || result,
                ] as TRpcClientMessageSubCallResult);
                return;
            }
        }

        console.warn('Client: Unknown server message', data);
    }

    private callConnectFn(requestId: string, fnIndex: number, args: any[]) {
        return new Promise((resolve, reject) => {
            const task = this.taskMap.get(requestId);

            if (!task) {
                reject(new Error('Client: Terminated task'));
                return;
            }

            const subCallIndex = this.nextCallbackCallIndex;

            this.nextCallbackCallIndex++;

            task[2].set(subCallIndex, (subject: any, isError) => {
                (isError ? reject : resolve)(subject);
            });

            this.sendMessage([
                TRpcAgent.Client,
                TRpcType.SubCall,
                requestId,
                subCallIndex,
                fnIndex,
                task[1]?.encode(args) || args,
            ] as TRpcClientMessageSubCall);
        });
    }
}
