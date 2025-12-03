import { TRpcClientRequestOptions } from '@/utils/rpc';
import { TMetricsDataRaw } from '@/types/stats.types';
import { RpcClientWorker } from '@/utils/RpcWorker';
import { TGetStatsDataParams } from './types';

class StatsApi {
    client = new RpcClientWorker(new URL('./mock', import.meta.url), {
        type: 'ordinary',
    });

    getStatsData(params?: TGetStatsDataParams, options?: TRpcClientRequestOptions): Promise<TMetricsDataRaw> {
        return this.client.call('getStatsData', [params], options);
    }

    getStatsTotal(options?: TRpcClientRequestOptions): Promise<number> {
        return this.client.call('getStatsCount', [], options);
    }

    getDaysRange(options?: TRpcClientRequestOptions): Promise<number> {
        return this.client.call('getDaysRange', [], options);
    }

    getVersion(options?: TRpcClientRequestOptions) {
        return this.client.call('getVersion', [], options);
    }
}

export const STATS_API = new StatsApi();
export * from './types';

