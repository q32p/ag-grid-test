import { useEffect, useState } from 'react';
import { useUnit } from 'effector-react';
import ProgressBar from 'react-bootstrap/ProgressBar';
import { useTranslate } from '@/translation';
import {
    $statsTotalState,
    effectGetStatsTotal,
} from '@/stores/stats';
import {
    AGGREGATED_STATS_API,
    TGetAggregatedStatsRowsEvent
} from '@/api/AggregatedStats';
import './index.scss';


export function StatsState() {
    const [total] = useUnit($statsTotalState);
    const [progress, setProgress] = useState(0);
    const progressPercent = progress * 100;

    const t = useTranslate();

    useEffect(() => {
        update({
            type: 'updated',
        });
        return AGGREGATED_STATS_API.subscribe(update);

        async function update(event: TGetAggregatedStatsRowsEvent) {
            switch(event.type) {
                case 'updated':
                    const count = await effectGetStatsTotal();
                    setProgress(count > 0 ? 1 : 0);
                    return;
                case 'updating':
                    setProgress(event.payload.progress);
                    return;
            }
        }
    }, []);

    return (
        <div>
            {progress < 1 && (
                <div className='mt-2 mb-3'>
                    <ProgressBar
                        animated
                        now={progressPercent}
                        label={`${progressPercent.toFixed(1)}%`}
                    />
                </div>
            )}
            <div className='my-2'>
                {t('rowCount', { count: total })}
            </div>
        </div>
    );
}
