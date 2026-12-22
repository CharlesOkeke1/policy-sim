import { useEffect, useRef, useState } from "react";
import "./GameReport.css";
import { useReactToPrint } from "react-to-print";
import { formatDateMonth, formatSecondsBetweenDates, getSecondsBetweenDates } from "../utils/Formatting";
import { useAuth } from "../services/AuthProvider";
import { getGameReport } from "../services/ApiService";
import PageLoader from "../shared/PageLoader";
import { useGameData, useGameReport } from "../services/GameDataKeys";
import { STATES_MAP } from "../utils/Info";
import { useToast } from "../services/ToastContext";
import closeIcon from '../assets/close.svg';
import type { ToastData } from "./Dashboard";

interface ReportProps {
    game: any;
    setShowNav: (val: boolean) => void;
    setShow: (val: boolean) => void; 
}

interface FinalStandings {
    rank: number;
    city_name: string;
    gov: "Computer" | "You";
    score: number;
    stateId: string;
}

export default function GameReport(props: ReportProps) {
    const game = props.game;
    const gameId = props.game?.id;
    const finalStandings = getFinalRoundScores();
    const {user} = useAuth();
    const filePath = `policysim-game-${user?.name}-${gameId}-${game.stateId}.pdf`;

    const contentRef = useRef<HTMLElement>(null);
    const [downloading, setDownloading] = useState(false);
    const gameReportQuery = useGameReport(gameId)[0];
    const statsQuery = useGameData()[3];
    const {setToastData} = useToast();
    const userStats: any = statsQuery.data ?? undefined;
    const [report, setReport] = useState(gameReportQuery.data);
    const policyCount: any[] = report?.policyCount;
    policyCount?.sort((a, b) => b.count - a.count);

    const stats = report?.stats;

    useEffect(() => {
        if (gameReportQuery.data) {
            setReport(gameReportQuery.data);
        }
    }, [gameReportQuery.data]);
    const loading = gameReportQuery.isPending;

    const downloadPdf = async () => {
        const element = contentRef.current;
        if (!element) return;

        const gameNumber = 12;

        const exportStyles = document.createElement('style');
        exportStyles.textContent = `
            .html2pdf__container #report-doc {
                max-width: none;
                width: 100%;
                margin: 0;
                padding: 0;
                gap: 18px;
                box-shadow: none;
            }
            .html2pdf__container #report-doc tbody th,
            .html2pdf__container #report-doc td {
                padding: 5px 0;
            }
        `;

        try {
            setDownloading(true);

            const { default: html2pdf } = await import('html2pdf.js');
            await document.fonts.ready;

            const options = {
                margin: [12, 12, 12, 12] as [number, number, number, number],
                filename: filePath,
                image: { type: 'jpeg' as const, quality: 0.98 },
                enableLinks: false,
                html2canvas: {
                    scale: 2,
                    useCORS: true,
                    backgroundColor: '#FFFFFF',
                    scrollX: 0,  
                    scrollY: 0,                     
                },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const },
                pagebreak: {
                    mode: ['css', 'legacy'],
                    avoid: ['tr', 'li', '.report-result', '.report-letterhead'],
                },
            };

            document.head.appendChild(exportStyles);
            await html2pdf().set(options).from(element).save();
            setTimeout(() => {
                setDownloading(false);
                const toast: ToastData = {
                    main: `Game report downloaded. `,
                    supporting: `Report [${filePath}] downloaded.`,
                    canClose: true,
                    theme: "good"
                }
            
                setToastData(toast);
            }, 500);
        } catch (error) {
            console.error('Report download failed', error);
        } finally {
            exportStyles.remove();
        }
    }

    const totalPolicies = report?.policyCount.reduce(
        (acc: number, entry: any) => acc + entry.count,
        0
    ) ?? 0;

    const [visible, setVisible] = useState(false);

    useEffect(() => {
        requestAnimationFrame(() => setVisible(true));
    }, []);


    function getFinalRoundScores() {
        const rounds: any[] = [...game.rounds];
        const lastMonth = rounds?.at(-1).currentMonth;
        const finalRounds = rounds.filter(
            el => el.currentMonth === lastMonth
        );

        const finalStandings: FinalStandings[] = [];

        for (const r of finalRounds) {
            const inter: FinalStandings = {
                rank: r.roundRank,
                city_name: r.stateName,
                gov: r.stateId === game.stateId ? "You" : "Computer",
                score: r.roundScore,
                stateId: r.stateId
            }
            finalStandings.push(inter);
        }

        finalStandings.sort((a, b) => a.rank - b.rank);
        return finalStandings;
    } 

    return (
        <> 
            {
                loading ?
                <PageLoader/>
                    :
                <div className="report-backdrop">
                    <aside className={`report-panel ${visible ? "report-panel--visible" : ""}`} role="dialog" aria-modal="true" aria-labelledby="report-title">

                        {/* Toolbar */}
                        <div className="report-toolbar">
                            <div className="report-toolbar__title">
                                <p className="report-toolbar__name">Game report</p>
                                <p className="report-toolbar__file">{`${filePath}`}</p>
                            </div>

                            <div className="report-toolbar__actions">
                                <button type="button" className="report-download" onClick={() => downloadPdf()} disabled={downloading} aria-busy={downloading}>
                                    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
                                    </svg>
                                    {downloading ? "Downloading…" : "Download PDF"}
                                </button>
                                <button type="button" className="report-icon-btn" aria-label="Close report" onClick={() => {props.setShow(false); props.setShowNav(true)}}>
                                    <img src={closeIcon} className='close_icon'/>
                                </button>
                            </div>
                        </div>

                        {/* Scrolling document area */}
                        <div className="report-scroll">
                            <article className="report-sheet" id="report-doc" ref={contentRef}>

                                {/* Letterhead */}
                                <header className="report-letterhead">
                                    <div className="report-brand">
                                        <span className="report-brand__mark" aria-hidden="true">P</span>
                                        <span className="report-brand__name">POLICYSIM</span>
                                    </div>
                                    <p className="report-letterhead__meta">Game report<br />Generated {formatDateMonth(game.startDate)}</p>
                                </header>

                                {/* Title */}
                                <div>
                                    <p className="report-eyebrow">Game #{game.id} · {game.noOfRounds === game.rounds.at(-1).currentMonth ? "Completed" : "Abandoned"}</p>
                                    <h1 id="report-title" className="report-title">{STATES_MAP.get(game.stateId)}</h1>
                                    <p className="report-subtitle">{game.difficulty} difficulty · {game.noOfRounds} months · Seed {game.seed} · {formatSecondsBetweenDates(getSecondsBetweenDates(game.startDate, game.endDate ?? new Date(Date.now()).toISOString()))} played</p>
                                </div>

                                {/* Result */}
                                <section className="report-result" aria-label="Result">
                                    <div className="report-result__cell">
                                        <p className="report-result__label">Final rank</p>
                                        <p className="report-result__value">#{game?.rank}<span className="report-result__of"> / 8</span></p>
                                    </div>
                                    <div className="report-result__cell">
                                        <p className="report-result__label">Final score</p>
                                        <p className="report-result__value">{game?.score.toFixed(2)}</p>
                                    </div>
                                    <div className="report-result__cell">
                                        <p className="report-result__label">Vs your average</p>
                                        <p className={`report-result__value ${game && userStats && game.score >= userStats.avgScore ? "change--good" : "change--bad"}`}>
                                            {userStats?.avgScore != null
                                                ? `${game!.score >= userStats.avgScore ? "+" : "-"}${Math.abs(game!.score - userStats.avgScore).toFixed(2)}`
                                                : "0"}
                                        </p>
                                    </div>
                                </section>

                                {/* Start vs end */}
                                <section aria-labelledby="report-economy">
                                    <h2 id="report-economy" className="report-h2">Your economy, start to finish</h2>
                                    <table className="report-table">
                                        <thead>
                                            <tr>
                                                <th scope="col">Indicator</th>
                                                <th scope="col" className="num">Month 1</th>
                                                <th scope="col" className="num">Month {game.noOfRounds}</th>
                                                <th scope="col" className="num">Change</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {/* Change colour = whether it helped the economy, not its sign: falling unemployment is good */}
                                            <tr>
                                                <th scope="row">Productivity</th>
                                                <td className="num report-table__start">{stats?.firstProductivity.toFixed(2)}</td>
                                                <td className="num">{stats?.lastProductivity.toFixed(2)}</td>
                                                <td className={`num ${stats?.lastProductivity! - stats?.firstProductivity! >= 0 ? "change--good" : "change--bad"}`}>
                                                    {(stats?.lastProductivity! - stats?.firstProductivity!).toFixed(2)} pts
                                                </td>
                                            </tr>
                                            <tr>
                                                <th scope="row">Inflation</th>
                                                <td className="num report-table__start">{(stats?.firstLastInflation! * 100).toFixed(2)}%</td>
                                                <td className="num">{(stats?.lastLastInflation! * 100).toFixed(2)}%</td>
                                                <td className={`num ${stats?.lastLastInflation! - stats?.firstLastInflation! <= 0 ? "change--good" : "change--bad"}`}>
                                                    {((stats?.lastLastInflation! - stats?.firstLastInflation!) * 100).toFixed(2)} pts
                                                </td>
                                            </tr>
                                            <tr>
                                                <th scope="row">Unemployment</th>
                                                <td className="num report-table__start">{(stats?.firstUnemployment! * 100).toFixed(2)}%</td>
                                                <td className="num">{(stats?.lastUnemployment! * 100).toFixed(2)}%</td>
                                                <td className={`num ${stats?.lastUnemployment! - stats?.firstUnemployment! <= 0 ? "change--good" : "change--bad"}`}>
                                                    {((stats?.lastUnemployment! - stats?.firstUnemployment!) * 100).toFixed(2)} pts
                                                </td>
                                            </tr>
                                            <tr>
                                                <th scope="row">Debt / Output</th>
                                                <td className="num report-table__start">{(stats?.firstDebtToOutput! * 100).toFixed(2)}%</td>
                                                <td className="num">{(stats?.lastDebtToOutput! * 100).toFixed(2)}%</td>
                                                <td className={`num ${stats?.lastDebtToOutput! - stats?.firstDebtToOutput! <= 0 ? "change--good" : "change--bad"}`}>
                                                    {((stats?.lastDebtToOutput! - stats?.firstDebtToOutput!) * 100).toFixed(2)} pts
                                                </td>
                                            </tr>
                                            <tr>
                                                <th scope="row">Stability</th>
                                                <td className="num report-table__start">{stats?.firstStability.toFixed(2)}</td>
                                                <td className="num">{stats?.lastStability.toFixed(2)}</td>
                                                <td className={`num ${stats?.lastStability! - stats?.firstStability! >= 0 ? "change--good" : "change--bad"}`}>
                                                    {(stats?.lastStability! - stats?.firstStability!).toFixed(2)} pts
                                                </td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </section>

                                {/* Final standings */}
                                <section aria-labelledby="report-standings">
                                    <h2 id="report-standings" className="report-h2">Final round standings</h2>
                                    <table className="report-table">
                                        <thead>
                                            <tr>
                                                <th scope="col" className="report-table__rank">Rank</th>
                                                <th scope="col">City</th>
                                                <th scope="col">Governed by</th>
                                                <th scope="col" className="num">Score</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {
                                                finalStandings.map((entry) => 
                                                    <tr className={entry.stateId === game.stateId ? "is-you" : ""}>
                                                        <td className="num-left">#{entry.rank}</td>
                                                        <th scope="row">{entry.city_name}</th>
                                                        <td className="report-table__muted">{entry.gov}</td>
                                                        <td className="num">{entry.score.toFixed(2)}</td>
                                                    </tr>
                                                ) 
                                            }                                       
                                        </tbody>
                                    </table>
                                </section>

                                {/* Policies used */}
                                <section aria-labelledby="report-policies">
                                    <h2 id="report-policies" className="report-h2 report-h2--tight">Policies you chose</h2>
                                    <p className="report-note">Months each policy was applied, out of {game.noOfRounds}.</p>

                                    {/* Bar width = count / the largest count, so the top policy fills the track */}
                                    <ul className="report-bars">
                                        {
                                            policyCount?.map((entry) => (
                                                <li className="report-bar">
                                                    <span className="report-bar__name">{entry.policy}</span>
                                                    <span className="report-bar__track"><span className="report-bar__fill" style={{ width: `${((entry.count/totalPolicies * 100) || 0).toFixed(1)}%` }} /></span>
                                                    <span className="report-bar__count">{entry.count}</span>
                                                </li>
                                            ))
                                        }                                
                                    </ul>
                                </section>

                                {/* Footer */}
                                <footer className="report-footer">
                                    <span>{user?.name.split(/[._-]/)[0]} · @{user?.name}</span>
                                    <span>Page 1 of 1</span>
                                </footer>
                            </article>
                        </div>
                    </aside>
                </div>
            }
            
        </>    
    );
}