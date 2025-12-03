import { TStatItem } from "@/types/stats.types";

export type TGetRowsParamsValueCol = {
    id: string,
    aggFunc?: string,
};
export type TGetRowsParamsSortValue = 'desc' | 'asc'
export type TGetRowsParamsSortModel = [col: string, dir: TGetRowsParamsSortValue];
export type TGetRowsParams = {
    startRow?: number,
    endRow?: number,
    rowGroupCols?: string[],
    groupKeys?: string[],
    valueCols?: TGetRowsParamsValueCol[],
    sortModel?: TGetRowsParamsSortModel,
};
export type TGetRowsResponse<Row extends Record<string, any>> = {
    rowData: Row[],
    rowCount: number,
};

export type TGetAggregatedStatsRowsParams = TGetRowsParams;
export type TGetAggregatedStatsRowsResponse = TGetRowsResponse<TStatItem>;
export type TGetAggregatedStatsRowsEventType = 'updated' | 'updating';
export type TGetAggregatedStatsRowsEvent = {
    type: 'updated',
} | {
    type: 'updating',
    payload: {
        progress: number,
    },
};
