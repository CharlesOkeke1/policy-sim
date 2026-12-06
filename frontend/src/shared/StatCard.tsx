import './StatCard.css';

export interface StatCardProps {
    label: string;
    stat: number | string | undefined;
    supporting?: string;
    prevStat?: number | string;
}

export const StatCard = ({label, stat, supporting}: StatCardProps) => {
    return (
        <div className='stat_card'>
            <p className='label'>{label}</p>
            <p className='stat'>{stat !== undefined ? stat : "N/A"}</p>
            <p className='supporting'>{supporting}</p>
        </div>
    )
}
