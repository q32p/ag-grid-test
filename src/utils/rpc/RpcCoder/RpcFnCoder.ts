import {
    TRpcExtrernalFnProvider,
    TRpcEncodedValueFn,
    TRpcFn,
} from '../types';

export class RpcFnCoder {
    internals: TRpcFn[] = [];
    externals: TRpcFn[] = [];

    private provider: TRpcExtrernalFnProvider;

    constructor(provider: TRpcExtrernalFnProvider) {
        this.provider = provider;
    }

    addInternal(fn: TRpcFn) {
        const {
            internals,
        } = this;
        internals.push(fn);
        return internals.length - 1;
    }

    invoke(index: number, args: any[]) {
        return this.internals[index].apply(null, args);
    }

    encode(fn: TRpcFn, context?: any, withInternalFns = true): TRpcEncodedValueFn | undefined {
        let index = this.externals.indexOf(fn);
        if (index > -1) {
            return [1, index];
        }

        if (!withInternalFns) {
            return;
        }

        const {
            internals,
        } = this;

        index = internals.indexOf(fn);

        if (index === -1) {
            index = internals.length;
            internals.push(context ? fn.bind(context) : fn);
        }
        return [0, index];
    }

    decode(encodedFnValue: TRpcEncodedValueFn, withExternalFns = true): TRpcFn | undefined {
        if (encodedFnValue[0]) {
            return this.internals[encodedFnValue[1]];
        }

        if (!withExternalFns) {
            return;
        }

        const index = encodedFnValue[1];
        const externals = this.externals;
        return externals[index] || (externals[index] = this.provider(index));
    }
}
