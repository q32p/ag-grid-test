import { PageWrapper } from '@/components/dumb/PageWrapper';
import { UserColorSchemeSelector } from './UserColorSchemeSelector';
import { LanguageSelector } from './LanguageSelector';
import { StatsMetricSelector } from './StatsMetricSelector';
import { StatsGrid } from './StatsGrid';
import { StatsState } from './StatsState';

export function PageStats() {
    return (
        <PageWrapper title='Stats' description='Stats'>
            <UserColorSchemeSelector />
            <LanguageSelector />
            <StatsState/>
            <StatsMetricSelector />
            <StatsGrid />
        </PageWrapper>
    );
}
