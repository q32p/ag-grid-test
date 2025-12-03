import { TRpcClientRequestOptions, TRpcUnsubscribe } from '@/utils/rpc';
import { RpcClientWorker } from '@/utils/RpcWorker/RpcClientWorker';
import {
    TGetAggregatedStatsRowsEvent,
    TGetAggregatedStatsRowsParams,
    TGetAggregatedStatsRowsResponse,
} from './types';


class AggregatedStatsApi {
    private client = new RpcClientWorker(new URL('./worker', import.meta.url), {
        type: 'ordinary',
    });

    getGroupedStats(
        params?: TGetAggregatedStatsRowsParams,
        options?: TRpcClientRequestOptions,
    ): Promise<TGetAggregatedStatsRowsResponse> {
        return this.client.call('getGroupedStats', [params], options);
    }

    getStatsCount(options?: TRpcClientRequestOptions): Promise<number> {
        return this.client.call('getStatsCount', [], options);
    }

    getDaysRange(options?: TRpcClientRequestOptions): Promise<number> {
        return this.client.call('getDaysRange', [], options);
    }

    subscribe(callback: (event: TGetAggregatedStatsRowsEvent) => void, options?: TRpcClientRequestOptions): TRpcUnsubscribe {
        return this.client.on('statsUpdater.subscribe', [callback], options);
    }
}

export const AGGREGATED_STATS_API = new AggregatedStatsApi();
export * from './types';

