import { PageHeader, TPageHeaderProps } from '../PageHeader';
import './index.scss';

export interface TPageWrapperProps extends React.PropsWithChildren<TPageHeaderProps> {}

export function PageWrapper({ children, ...pageHeaderProps }: TPageWrapperProps) {
    return (
        <div className='PageWrapper'>
            <PageHeader {...pageHeaderProps} />
            <div className='PageWrapper__Content'>{children}</div>
        </div>
    );
}
