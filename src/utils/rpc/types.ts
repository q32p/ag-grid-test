export enum TRpcAgent {
    Server = 0,
    Client = 1,
};

export enum TRpcType {
    Call = 0,
    Result = 1,
    SubCall = 2,
    SubResult = 3,
    Event = 4,
    Dispatch = 5,
    Subscribe = 6,
};

export type TRpcMessage<
    Agent extends TRpcAgent,
    Type extends TRpcType,
    Data extends any[]
> = [
    agent: Agent,
    type: Type,
    requestId: string,
    ...Data,
];

export type TRpcMessageSubCall<
    Agent extends TRpcAgent,
    Type extends TRpcType.SubCall | TRpcType.SubResult,
    Data extends any[]
> = TRpcMessage<Agent, Type, [
    subCallIndex: number,
    ...Data,
]>;

export type TRpcClientMessageCall = TRpcMessage<TRpcAgent.Client, TRpcType.Call, [
    method: string,
    encodedArgs: any,
]>;
export type TRpcClientMessageSubscribe = TRpcMessage<TRpcAgent.Client, TRpcType.Subscribe, [
    event: string,
    encodedArgs: any,
]>;
export type TRpcClientMessageSubCall = TRpcMessageSubCall<TRpcAgent.Client, TRpcType.SubCall, [
    fnIndex: number,
    encodedArgs: any,
]>;
export type TRpcClientMessageSubCallResult = TRpcMessageSubCall<TRpcAgent.Client, TRpcType.SubResult, [
    isError: 0 | 1,
    encodedResult: any,
]>;
export type TRpcClientMessageEvent = TRpcMessage<TRpcAgent.Client, TRpcType.Event, [
    event: string,
    encodedDetail: any,
]>;

export type TRpcClientMessage = TRpcClientMessageCall
    | TRpcClientMessageSubCall
    | TRpcClientMessageSubscribe
    | TRpcClientMessageEvent
    | TRpcClientMessageSubCallResult;

export type TRpcConnectMessageResult = TRpcMessage<TRpcAgent.Server, TRpcType.Result, [
    isError: 0 | 1,
    encodedResult: any,
]>;
export type TRpcConnectMessageDispatch = [
    agent: TRpcAgent.Server,
    type: TRpcType.Dispatch,
    encodedData: any,
];
export type TRpcConnectMessageSubCall = TRpcMessageSubCall<TRpcAgent.Server, TRpcType.SubCall, [
    fnIndex: number,
    encodedArgs: any,
]>;
export type TRpcConnectMessageSubCallResult = TRpcMessageSubCall<TRpcAgent.Server, TRpcType.SubResult, [
    isError: 0 | 1,
    encodedResult: any,
]>;


export type TRpcConnectMessage = TRpcConnectMessageSubCall
    | TRpcConnectMessageResult
    | TRpcConnectMessageSubCallResult
    | TRpcConnectMessageDispatch;

export enum TRpcEncodedType {
    Other = 0,
    Symbol = 1,
    BigInt = 2,
    String = 3,
    Function = 4,
    Object = 5,
    Array = 6,
    Date = 7,
    RegExp = 8,
    Promise = 9,
    Error = 10,
};
export enum TRpcEncodedValueOther {
    Undefined = 0,
    NaN = 1,
    Infinity = 2,
    NegativeInfinity = 3,
};
export type TRpcEncodedValueSymbol = [external: 0 | 1, symbolIndex: number, stringIndex: number];
export type TRpcEncodedValueFn = [external: 0 | 1, fnIndex: number];
export type TRpcFn = (...args: any[]) => any | Promise<any>;

export type TRpcFnEncode = (value: TRpcFn) => TRpcEncodedValueFn;
export type TRpcFnDecode = (value: TRpcEncodedValueFn) => TRpcFn;

export type TRpcEncodedValue = number | null | boolean | [
    type: TRpcEncodedType.Other,
    value: TRpcEncodedValueOther,
] | [
    type: TRpcEncodedType.Symbol,
    value: TRpcEncodedValueSymbol,
] | [
    type: TRpcEncodedType.BigInt,
    stringIndex: number,
] | [
    type: TRpcEncodedType.String,
    stringIndex: number,
] | [
    type: TRpcEncodedType.Function,
    value: TRpcEncodedValueFn,
] | [
    type: TRpcEncodedType.Array,
    arrayIndex: number,
] | [
    type: TRpcEncodedType.Object,
    objectIndex: number,
] | [
    type: TRpcEncodedType.Date,
    time: number,
] | [
    type: TRpcEncodedType.RegExp,
    stringIndex: number,
] | [
    type: TRpcEncodedType.Promise,
    value: TRpcEncodedValueFn,
] | [
    type: TRpcEncodedType.Error,
    objectIndex: number,
];

export type TRpcEncodedKeyValue = [stringIndex: number, TRpcEncodedValue];
export type TRpcEncodedDataArray = TRpcEncodedValue[];
export type TRpcEncodedDataObject = TRpcEncodedKeyValue[];

export type TRpcEncodedData = [
    value: TRpcEncodedValue,
    objects: TRpcEncodedDataObject[],
    arrays: TRpcEncodedDataArray[],
    strings: string[],
] | null | undefined | number | string;

export type TRpcExtrernalFnProvider = (fnIndex: number) => ((...args: any[]) => Promise<any>);
export type TRpcEventTarget = EventTarget & {
    readonly aborted: boolean,
};

export type TRpcCoder = {
    encode: (value: any, withInternalFns?: boolean) => TRpcEncodedData,
    decode: (
        encodedData: TRpcEncodedData | undefined | null,
        withInternalFns?: boolean,
    ) => any,
    invoke: (fnIndex: number, args: any[]) => any | Promise<any>,
};

export type TRpcTaskResolve = (result: any, isError: 0 | 1) => void;
export type TRpcClientTask = [
    resolve: TRpcTaskResolve,
    coder: TRpcCoder | null,
    subtasks: Map<number, TRpcTaskResolve>,
];
export type TRpcConnectTask = [
    context: TRpcTaskContext,
    coder: TRpcCoder | null,
    subtasks: Map<number, TRpcTaskResolve>,
];

export type TRpcUnsubscribe = () => void;

export type TRpcClientRequestOptions = {
    timeout?: number,
    signal?: EventTarget,
    events?: string[],
};
export type TRpcOptions = {
    serializable?: boolean,
};
export type TRpcClientOptionsPostMessage = (requestData: TRpcClientMessage) => TRpcUnsubscribe;
export type TRpcClientOptionsOnMessageCallback = (responseData: MessageEvent<TRpcConnectMessage>) => void;
export type TRpcClientOptionsOnMessage = (callback: TRpcClientOptionsOnMessageCallback) => TRpcUnsubscribe;
export type TRpcClientOptions = TRpcOptions & {
    postMessage: TRpcClientOptionsPostMessage,
    onMessage: TRpcClientOptionsOnMessage,
    timeout?: number,
};
export type TRpcClientOptionsInit = () => TRpcClientOptions;
export interface IRpcClient {
    destroy(): void;
    call<A extends any[] = any[], R = any>(
        method: string,
        args?: A,
        options?: TRpcClientRequestOptions
    ): Promise<R>;
};


export type TRpcConnectOptionsGetConnections = () => IRpcConnect[];
export type TRpcTaskContext = {
    getConnections: TRpcConnectOptionsGetConnections,
    signal: TRpcEventTarget,
    interrupt: <A = any>(time?: number, params?: A) => Promise<A>,
    dispatch: (data: any) => void,
    dispatchToAll: (data: any) => void,
};
export type TRpcConnectOptions = TRpcOptions & {
    postMessage: TRpcConnectOptionsPostMessage,
    onMessage: TRpcConnectOptionsOnMessage,
    exports: TRpcConnectOptionsExports,
    getConnections?: TRpcConnectOptionsGetConnections,
};
export type TRpcConnectOptionsInit = () => TRpcConnectOptions;
export type TRpcConnectOptionsPostMessage = (requestData: TRpcConnectMessage) => TRpcUnsubscribe;
export type TRpcConnectOptionsOnMessageCallback = (responseData: MessageEvent<TRpcClientMessage>) => void;
export type TRpcConnectOptionsOnMessage = (callback: TRpcConnectOptionsOnMessageCallback) => TRpcUnsubscribe;
export type TRpcConnectOptionsExportFn = (this: TRpcTaskContext, ...args: any[]) => any | Promise<any>;
export type TRpcConnectOptionsExports = Record<string, TRpcConnectOptionsExportFn>;
export interface IRpcConnect {
    destroy(): void;
    dispatch(data: any): void;
    dispatchEncoded(encodedData: any): void;
};
