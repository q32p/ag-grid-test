import { AgGridReact } from 'ag-grid-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { TStatItem } from '@/types/stats.types';
import { ColDef, GetLocaleTextParams, IServerSideDatasource, themeBalham } from 'ag-grid-enterprise';
import { useSearchParams } from 'react-router-dom';
import { useUnit } from 'effector-react';
import { useTranslate } from '@/translation';
import {
    $daysRangeState,
    effectGetDaysRange,
} from '@/stores/stats';
import {
    AGGREGATED_STATS_API,
    TGetAggregatedStatsRowsEvent
} from '@/api/AggregatedStats';
import {
    aggreagatedStatsDatasourceProvider,
    normalizeMetricSearchParam,
    statsGridColumnsFactory
 } from '../utils';
import './index.scss';
import { TAppLocaleKey } from '@/translation/types';


const AUTO_GROUP_COLUMN_DEF: ColDef<TStatItem, any> = {
    menuTabs: ['columnsMenuTab'],
    pinned: 'left',
};

export function StatsGrid() {
    const [columnDefs, setColumnDefs] = useState<ColDef<TStatItem>[]>([]);
    const [searchParams] = useSearchParams();
    const metric = normalizeMetricSearchParam(searchParams.get('metric'));
    const [daysRange] = useUnit($daysRangeState);

    const t = useTranslate();

    useEffect(() => {
        setColumnDefs(statsGridColumnsFactory(metric, daysRange || 0, t));
    }, [metric, daysRange, t]);

    const theme = useMemo(() => themeBalham.withParams({
        backgroundColor: 'var(--bs-body-bg)',
        foregroundColor: 'var(--bs-body-color)',
        browserColorScheme: 'inherit',
    }), []);

    const getLocaleText = useCallback((params: GetLocaleTextParams) => {
        return t(params.key as TAppLocaleKey, {}, params.defaultValue);
    }, [t]);

    const [datasource, setDatasource] = useState<IServerSideDatasource<TStatItem>>();

    useEffect(() => {
        update({
            type: 'updated',
        });
        return AGGREGATED_STATS_API.subscribe(update);

        async function update(event: TGetAggregatedStatsRowsEvent) {
            switch(event.type) {
                case 'updated':
                    setDatasource(aggreagatedStatsDatasourceProvider(metric));
                    effectGetDaysRange();
                    return;
            }
        }
    }, [metric]);

    return (
        <div className='StatsGrid ag-theme-balham'>
            <AgGridReact
                rowModelType='serverSide'
                groupHideParentOfSingleChild='leafGroupsOnly'
                autoGroupColumnDef={AUTO_GROUP_COLUMN_DEF}
                theme={theme}
                columnDefs={columnDefs}
                serverSideDatasource={datasource}
                getLocaleText={getLocaleText}
            />
        </div>
    );
}
