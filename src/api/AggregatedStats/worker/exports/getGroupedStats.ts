import { TLevelKey } from '@/types/stats.types';
import { TRpcTaskContext } from '@/utils/rpc';
import {
    TGetAggregatedStatsRowsParams,
    TGetAggregatedStatsRowsResponse,
} from '../../types';
import { statsUpdater } from './StatsUpdater';
import { ORDERED_LEVELS, SORTABLE_COLS } from '@/consts';

const DEFAULT_LIMIT = 100;


export async function getGroupedStats(
    this: TRpcTaskContext,
    params?: TGetAggregatedStatsRowsParams
): Promise<TGetAggregatedStatsRowsResponse> {
    const db = await statsUpdater.getActualDB();

    const startRow = params?.startRow || 0;
    const endRow = Math.max(
        startRow,
        params?.endRow || (startRow + DEFAULT_LIMIT),
    );
    const rowGroupCols = params?.rowGroupCols || [];
    const groupKeys = params?.groupKeys || [];
    const groupEntries = rowGroupCols
        .map((col, i) => ({col, key: groupKeys[i]}))
        .filter((v) => ORDERED_LEVELS.includes(v.col as TLevelKey));
    const normalizeGroupKeys = groupEntries
        .map((v) => v.key)
        .filter((v) => v !== undefined)

    const sortModel = params?.sortModel || [];
    // const valueCols = params?.valueCols || [];

    const groupKeysLenth = normalizeGroupKeys.length;
    const rowGroupCol = groupEntries[groupKeysLenth]?.col;

    // const isDoingGrouping = rowGroupCols.length > groupKeys.length;

    const limit = endRow - startRow;

    const whereQuery: Record<string, any> = {};

    for (let i = 0; i < groupKeysLenth; i++) {
        whereQuery[groupEntries[i].col] = groupKeys[i];
    }

    const levelTable = getLevelTable(rowGroupCol);

    const [sortModelCol, sortModelDir] = sortModel;

    const sortByCol = sortModelCol && SORTABLE_COLS.includes(sortModelCol)
        ? sortModelCol
        : 'lastUpdate';
    const isDesc = sortModelDir === 'desc';


    let rowCountPromise = groupKeysLenth
        ? levelTable
            .where(whereQuery)
            .count()
        : levelTable.count();

    let rowDataCollection = groupKeysLenth
        ? levelTable.where(whereQuery)
        : levelTable.orderBy(sortByCol);

    rowDataCollection = rowDataCollection
        .offset(startRow)
        .limit(limit);

    if (isDesc) {
        rowDataCollection = rowDataCollection.reverse();
    }

    const [
        rowCount,
        rowData,
    ] = await Promise.all([
        rowCountPromise,
        groupKeysLenth
            ? rowDataCollection.sortBy(sortByCol)
            : rowDataCollection.toArray()
    ]);

    const response = {
        rowData,
        rowCount,
    };

    if (rowCount < 1) {
        return new Promise((resolve) => {
            statsUpdater.once(() => {
                resolve(response);
            });
        });
    }

    return response;

    function getLevelTable(level: string) {
        switch(level) {
            case 'supplier':
                return db.suppliers;
            case 'brand':
                return db.brands;
            case 'type':
                return db.types;
        }

        return db.articles;
    }
}

