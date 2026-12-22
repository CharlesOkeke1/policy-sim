import "../styles/Sabbath.css";
import { useEffect, useState } from 'react';
import { formatDateNoSecond, formatSecondsBetweenDates, getSecondsBetweenDates } from '../utils/Formatting';

interface SabbathProp {
    upTime: string;
}

export default function Sabbath({upTime}: SabbathProp) {
    const timeBack = new Date(upTime);
    const [time, setTime] = useState(getSecondsBetweenDates(new Date(Date.now()).toString(), timeBack.toString()));
    const [timeDisplay, setTimeDisplay] = useState(formatSecondsBetweenDates(time));

    useEffect(() => {
        const interval = setInterval(() => {
            const intTime = time - 1;

            setTime(intTime);
            setTimeDisplay(formatSecondsBetweenDates(intTime));

            if (intTime === 0) clearInterval(interval);
        }, 1000);
        
        return () => clearInterval(interval); 
    }, [time]);

    return (
        <main className="sabbath">

            <div className="sabbath__brand">
                <span className="sabbath__mark" aria-hidden="true">P</span>
                <span className="sabbath__name">POLICYSIM</span>
            </div>

            <svg className="sabbath__sun" aria-hidden="true" width="200" height="96" viewBox="0 0 200 96" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M60 72a40 40 0 0 1 80 0" />
                <path d="M100 14v10M58 32l7 7M142 32l-7 7M34 56h10M156 56h10" />
                <path d="M10 72h180" />
                <path className="sabbath__sun-fade-1" d="M40 82h120" />
                <path className="sabbath__sun-fade-2" d="M70 91h60" />
            </svg>

            <div className="sabbath__text">
                <p className="sabbath__eyebrow">The Sabbath</p>
                <h1 className="sabbath__title">Today is for rest.</h1>
                <p className="sabbath__body">
                    PolicySim is closed for the Sabbath. Put the screen down, rest, and spend the day with God and the people
                    around you. Your cities will be exactly where you left them.
                </p>
            </div>

            <figure className="sabbath__quote">
                <blockquote>“Remember the Sabbath day by keeping it holy.”</blockquote>
                <figcaption>Exodus 20:8</figcaption>
            </figure>

            <dl className="sabbath__facts">
                <div className="sabbath__fact">
                    <dt>Open again</dt>
                    <dd className="sabbath__mono">[{timeDisplay}]</dd>
                </div>
                <div className="sabbath__fact">
                    <dt>Your games</dt>
                    <dd className="sabbath__good">Saved</dd>
                </div>
                <div className="sabbath__fact">
                    <dt>Ranked deadlines</dt>
                    <dd>Paused until then</dd>
                </div>
            </dl>
        </main>
    );
}
