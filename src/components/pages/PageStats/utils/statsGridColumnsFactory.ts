import {
    ColDef,
    ColDefField,
    ValueFormatterParams,
    ValueGetterParams,
} from 'ag-grid-enterprise';
import { TStatItem, TMetricKey } from '@/types/stats.types';
import { METADATA_LABELS, ORDERED_LEVELS } from '@/consts';
import { TTranslatorFn } from '@/utils/Translator/types';
import { TAppLocaleKey } from '@/translation';


function valueFormatter(params: ValueFormatterParams) {
    const value = params.value;
    return value ? (Math.floor(value * 100) * 0.01).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }) : '';
}

export function statsGridColumnsFactory<T extends TStatItem>(
    metric: TMetricKey,
    daysRange: number,
    translate: TTranslatorFn<TAppLocaleKey>
) {
    const dates = Array.from({
        length: daysRange,
    }, (_, i) => {
        return new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    });

    const metadataColumns: ColDef<T>[] = ORDERED_LEVELS.map((field, index) => {
        return {
            colId: field,
            headerName: translate(METADATA_LABELS[field]),
            field: field as ColDefField<T>,
            rowGroup: true,
            rowGroupIndex: index,
            initialHide: true,
        };
    });

    const articleColumn: ColDef<T> = {
        colId: 'article',
        headerName: translate(METADATA_LABELS.article),
        field: 'article' as ColDefField<T>,
    };

    const sumColumn: ColDef<T> = {
        colId: 'sums',
        headerName: translate('Sum'),
        aggFunc: 'sum',
        valueGetter: (params: ValueGetterParams<T>) => {
            return params.data?.sums[metric] ?? '';
        },
        valueFormatter,
        cellClass: 'NumberCell',
    };
    const averageColumn: ColDef<T> = {
        colId: 'average',
        headerName: translate('Average'),
        aggFunc: 'avg',
        valueGetter: (params: ValueGetterParams<T>) => {
            const sum = params.data?.sums[metric];
            return sum === undefined ? '' : sum / daysRange;
        },
        valueFormatter,
        cellClass: 'NumberCell',
    };

    const datesColumns: ColDef<T>[] = dates.map((date, index) => ({
        headerName: date,
        colId: `d${index}`,
        aggFunc: 'sum',
        valueGetter: (params: ValueGetterParams<T>) => {
            return params.data?.[metric][index] ?? '';
        },
        valueFormatter,
        cellClass: 'NumberCell',
    }));

    return [
        ...metadataColumns,
        articleColumn,
        sumColumn,
        averageColumn,
        ...datesColumns
    ];
}
