import { useNavigate } from 'react-router';
import './GlobalRankings.css';
import type { ChildProps } from '../pages/Home';
import { useLeaderboard, usePaginatedGames } from '../services/GameDataKeys';
import type { LeaderboardDTO } from '../dtos/Models';
import PageLoader from '../shared/PageLoader';
import { useAuth } from '../services/AuthProvider';
import PlayerSearch from '../shared/PlayerSearch';
import { CustomIcon } from '../shared/Icon';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa6';
import { useState } from 'react';

export const GlobalRankings = ({setActiveStep}: ChildProps) => {
    const router = useNavigate();
    const {user} = useAuth();
    const PAGE_SIZE = 50;
    const [activePage, setActivePage] = useState(1);
    const start = (activePage - 1) * PAGE_SIZE;
    const stop = activePage * PAGE_SIZE;
    const leaderboardQuery = useLeaderboard(start, stop);
    const leaderbord: LeaderboardDTO[] = leaderboardQuery.data?.leaderboard ?? [];
    const userCount = leaderboardQuery.data?.users;
    const loading = leaderboardQuery.isPending;

    // Changing the page nullifies this so i need to update this so that the paginated response returns both the list, the user and the person ahead of the user
    const userStat = leaderboardQuery.data?.user;
    const aboveUser = leaderboardQuery.data?.previousUser;
    const sevenDayChange = userStat ? (userStat?.rating - userStat?.sevenDaysAgo) * 100 : 0;
    const gamesQuery = usePaginatedGames(
        user?.id ?? 0,
        0,
        5
    );
    
    const maxPage = Math.floor(userCount ?? 0 / PAGE_SIZE) + 1;

    function incrementPage() {
        if (activePage < maxPage) {
        setActivePage(prev => prev + 1);
        }
    }

    function decrementPage() {
        if (activePage > 1) {
        setActivePage(prev => prev - 1);
        }
    }
    const gamesCount = gamesQuery.data?.gameCount ?? 0;
    

    function toRankedGame() {
        setActiveStep(2);
        router("/home/new-game", {state: {
        isRanked: true
        }});
    }

    const NO_CHANGE = 0.01;

    function RatingChange({ rating, ratingWeekAgo }: { rating: number; ratingWeekAgo: number | null }) {
        if (ratingWeekAgo === null) {
            return <td className="rk-num rk-change" style={{color: "var(--status-neutral)"}}>New</td>;
        }

        const delta = rating - ratingWeekAgo;

        if (Math.abs(delta) < NO_CHANGE) {
            return (
                <td className="rk-num rk-change" style={{color: "var(--status-neutral)"}}>
                    —<span className="rk-sr-only"> no change</span>
                </td>
            );
        }

        const up = delta > 0;
        const points = Math.abs(delta * 100).toFixed(2);

        return (
            <td className={`rk-num rk-change`} style={{color: up ? "var(--status-good)" : "var(--status-bad)"}}>
                <svg aria-hidden="true" width="10" height="10" viewBox="0 0 10 10">
                    <path d={up ? "M5 1l4 7H1z" : "M5 9L1 2h8z"} fill="currentColor"/>
                </svg>
                {points}
                <span className="rk-sr-only"> {points === "1.0" ? "point" : "points"} {up ? "up" : "down"}</span>
            </td>
        );
    }

    function moveForward() {}
    return (
        loading ? 
        <PageLoader/>
        :
        <main className="rankings">
            <div className="rk-top">
                <div>
                    <h1 className="rk-title">Global rankings</h1>
                    <p className="rk-subtitle">Every player, rated on their recent ranked games. Updated after each game.</p>
                </div>

                <div className="rk-controls">
                    <div className="rk-tabs" role="tablist" aria-label="Period">
                        <button type="button" role="tab" aria-selected={true} className="rk-tab is-selected">Overall</button>
                    </div>
                    <PlayerSearch/>
                </div>
            </div>

            <div className="rk-columns">
                <section className="rk-card rk-board" aria-labelledby="rk-board-title">
                    <div className="rk-board__head">
                        <h2 id="rk-board-title" className="rk-h2">Overall</h2>
                        <div style={{display: "flex", justifyContent: "space-between", alignItems: "center", gap: "20px"}}>
                            <p className="rk-board__count"><span className="rk-mono">{userCount ?? 0}</span> rated players</p>
                            <div style={{display: "flex", justifyContent: "space-between", gap: "20px"}}>
                                <div style={{marginTop: '3px', border: "1px solid var(--line-emphasis)"}} className='close_container'onClick={() => decrementPage()}>
                                    <CustomIcon icon={FaChevronLeft} fill='var(--text-primary)' strokeWidth={20} variant="circular" size={"var(--text-h2)"}/>
                                </div>
                                <div style={{marginTop: '3px', border: "1px solid var(--line-emphasis)"}} className='close_container'onClick={() => incrementPage()}>
                                    <CustomIcon icon={FaChevronRight} fill='var(--text-primary)' strokeWidth={20} variant="circular" size={"var(--text-h2)"}/>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="rk-table-wrap">
                        <table className="rk-table">
                            <thead>
                                <tr>
                                    <th scope="col" className="rk-col-rank">Rank</th>
                                    <th scope="col">Player</th>
                                    <th scope="col" className="rk-num">Rating</th>
                                    <th scope="col" className="rk-num">7 days</th>
                                    <th scope="col" className="rk-num">Ranked games</th>
                                    <th scope="col" className="rk-num">Finished 1st</th>
                                </tr>
                            </thead>
                            <tbody>
                                {leaderbord?.map((entry) => (
                                    <tr className={entry.username === user?.name ? "is-you" : ""}>
                                        <td className="rk-rank">#{entry.rank}</td>
                                        <th scope="row">
                                            <span className="rk-player">
                                                <span className="rk-avatar" aria-hidden="true">{entry.username.substring(0,1)}</span>
                                                <span className="rk-player__text">
                                                    <span className="rk-player__name">{entry.username.split(/[._-]/)}{entry.username === user?.name && (<span className="rk-pill rk-pill--you">You</span>)}</span>
                                                    <span className="rk-player__handle">@{entry.username}</span>
                                                </span>
                                            </span>
                                        </th>
                                        <td className="rk-num rk-rating">{(entry.rating * 100).toFixed(2)}</td>
                                        <RatingChange rating={entry.rating} ratingWeekAgo={entry.sevenDaysAgo} />
                                        <td className="rk-num rk-stat">{entry.noRankedGames ?? 0}</td>
                                        <td className="rk-num rk-stat">{entry.firstGames ?? 0}</td>
                                    </tr>
                                ))}
                                <tr className="rk-gap" aria-hidden="true">
                                    <td colSpan={6}>···</td>
                                </tr>                            
                            </tbody>
                        </table>
                    </div>

                    <div className="rk-board__foot">
                        <p className="rk-board__note">Showing players #{leaderbord[0].rank} to #{leaderbord[leaderbord.length - 1].rank}</p>                
                    </div>
                </section>

                <div className="rk-side">
                    <section className="rk-standing" aria-labelledby="rk-standing-title">
                        <div className="rk-standing__head">
                            <h2 id="rk-standing-title" className="rk-standing__title">Your standing</h2>
                            <span className="rk-standing__period">Overall</span>
                        </div>

                        <div className="rk-standing__rank">
                            <span className="rk-standing__number">#{userStat?.rank}</span>
                            <span className="rk-standing__top">top <span className="rk-mono">{((userStat?.rank ?? 0) * 100 / (userCount ?? 1)).toFixed(0)}%</span></span>
                        </div>

                        <dl className="rk-standing__stats">
                            <div>
                                <dt>Rating</dt>
                                <dd>{((userStat?.rating ?? 0) * 100).toFixed(2)}</dd>
                            </div>
                            <div>
                                <dt>7 days</dt>
                                <dd className={"rk-standing__" + (sevenDayChange > 0 ? "good" : sevenDayChange < 0 ? "bad" : "neutral")}>{sevenDayChange > 0 ? "▲" : sevenDayChange < 0 ? "▼" : "-"} {sevenDayChange.toFixed(2)}</dd>
                            </div>
                            <div>
                                <dt>Counted</dt>
                                <dd>{userStat?.noRankedGames ?? 0}<span className="rk-standing__of"> / {gamesCount}</span></dd>
                            </div>
                        </dl>

                        <p className="rk-standing__next">Next up: <strong>{aboveUser?.username}</strong>, <span className="rk-mono">{(((aboveUser?.rating ?? 0) - (userStat?.rating ?? 0)) * 100).toFixed(2)}</span> rating points ahead.</p>
                        <a onClick={() => toRankedGame()} className="rk-standing__cta">Play a ranked game</a>
                    </section>

                    <section className="rk-card rk-how" aria-labelledby="rk-how-title">
                        <h2 id="rk-how-title" className="rk-h2">How rankings work</h2>
                        <p className="rk-how__intro">The same rules for every player.</p>

                        <ol className="rk-how__list">
                            <li className="rk-how__item">
                                <span className="rk-how__num">01</span>
                                <span className="rk-how__text"><strong>Each ranked game is compared like for like.</strong> Your final score is ranked against every player who governed the same city on the same difficulty.</span>
                            </li>
                            <li className="rk-how__item">
                                <span className="rk-how__num">02</span>
                                <span className="rk-how__text"><strong>Your rating covers your last 20 ranked games,</strong> with newer games counting a little more.</span>
                            </li>
                            <li className="rk-how__item">
                                <span className="rk-how__num">03</span>
                                <span className="rk-how__text"><strong>New players start provisional.</strong> You appear after 3 ranked games; until 10, one lucky game can't put you at the top.</span>
                            </li>
                            <li className="rk-how__item">
                                <span className="rk-how__num">04</span>
                                <span className="rk-how__text"><strong>Replays don't count, quitting does.</strong> Games on a seed you chose are unranked. Abandoning a ranked game counts as your lowest result.</span>
                            </li>
                        </ol>
                    </section>
                </div>
            </div>
        </main>
    );
}
