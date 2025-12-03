import { ChangeEvent, useCallback } from 'react';
import { Form } from 'react-bootstrap';
import { useSearchParams } from 'react-router-dom';
import { METRIC_LABELS, METRIC_OPTIONS } from '@/consts';
import { normalizeMetricSearchParam } from '@/components/pages/PageStats/utils';
import { useTranslate } from '@/translation';


export function StatsMetricSelector() {
    const [searchParams, setSearchParams] = useSearchParams();
    const value = normalizeMetricSearchParam(searchParams.get('metric'));

    const t = useTranslate();

    const handleChangeSearchParam = useCallback((e: ChangeEvent<HTMLSelectElement>) => {
        setSearchParams({
            metric: e.target.value,
        });
    }, []);

    return (
        <Form.Select
            name='metric'
            size='sm'
            value={value}
            onChange={handleChangeSearchParam}
        >
            {METRIC_OPTIONS.map((key) => {
                return (
                    <option key={key} value={key}>
                        {t(METRIC_LABELS[key])}
                    </option>
                );
            })}
        </Form.Select>
    );
}
