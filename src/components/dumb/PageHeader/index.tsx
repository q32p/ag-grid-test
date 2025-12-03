import { OverlayTrigger, Tooltip } from 'react-bootstrap';
import './index.scss';

export interface TPageHeaderProps {
    title: string;
    description: string;
};

export function PageHeader({ title, description }: TPageHeaderProps) {
    return (
        <div className='PageHeader mb-3'>
            <OverlayTrigger
                placement='right'
                delay={{ show: 250, hide: 400 }}
                overlay={<Tooltip>{description}</Tooltip>}
            >
                <h1>{title}</h1>
            </OverlayTrigger>
        </div>
    );
}
