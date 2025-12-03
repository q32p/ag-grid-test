import {
    IServerSideDatasource,
    LoadSuccessParams,
    IServerSideGetRowsParams,
} from 'ag-grid-enterprise';
import { TMetricKey, TStatItem } from '@/types/stats.types';
import { AGGREGATED_STATS_API } from '@/api/AggregatedStats';


export function aggreagatedStatsDatasourceProvider(metric: TMetricKey): IServerSideDatasource<TStatItem> {
    return {
        // Grid calls `getRows` when it requires more rows as specified in the params.
        // Params object contains callbacks for responding to the request.
        async getRows(params: IServerSideGetRowsParams<TStatItem>) {
            // console.log('getRows', params);

            const {
                request,
                // parentNode,
            } = params;
            const {
                startRow = 0,
                endRow = 0,
            } = request;

            console.log('request', request);

            const sortModel = request.sortModel || [];
            const sort = sortModel[sortModel.length - 1];
            let sortModelCol = sort?.colId;
            let sortModelDir = sort?.sort;

            if (sortModelCol === 'sums' || sortModelCol === 'average') {
                sortModelCol = `sums.${metric}`;
            }
            if (sortModelCol && sortModelCol.startsWith('date')) {
                sortModelCol = `${metric}.${sortModelCol.slice(4)}`;
            }

            try {
                const response: LoadSuccessParams<TStatItem> = await AGGREGATED_STATS_API.getGroupedStats({
                    startRow,
                    endRow,
                    groupKeys: request.groupKeys,
                    rowGroupCols: request.rowGroupCols
                        .map((v) => v.field || v.id),
                    valueCols: request.valueCols.map((v) => ({
                        id: v.id,
                        aggFunc: v.aggFunc,
                    })),
                    sortModel: sortModelDir
                        ? [sortModelCol, sortModelDir]
                        : undefined,
                });

                console.log('response', response);

                params.success(response);
            } catch(error) {
                console.error(error);
                params.fail();
            }

        },
    }
}
