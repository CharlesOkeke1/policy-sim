import './MiniStatCard.css';
import type { StatCardProps } from './StatCard';

export const MiniStatCard = ({label, stat, supporting, prevStat = 0}: StatCardProps) => {
    if (stat === undefined) stat = 0;
    const color = prevStat ? 
        prevStat > stat ? "var(--status-bad)" : prevStat < stat ? "var(--status-good)" : "var(--text-secondary)"
    : "";
    return (
        <div className='mini_stat_card'>
            <p className='mini_label'>{label}</p>
            <p className='mini_stat' style={{color: color}}>{Number(stat) ? Number(stat).toFixed(2) : "0.00"}</p>
            <p className='mini_supporting'>{supporting}</p>
        </div>
    )
}