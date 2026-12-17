import React, { use, useEffect, useRef, useState } from 'react'
import plusIcon from '../assets/add.svg';
import dropdownIcon from '../assets/dropdown.svg';
import './Dashboard.css';
import { StatCard } from '../shared/StatCard';
import { MiniStatCard } from '../shared/MiniStatCard';
import { RecentGame } from '../shared/RecentGame';
import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    PieChart,
    BarChart, 
    Bar,
    Pie, 
    Cell
} from 'recharts';
import { PieChartLegend } from '../shared/PieChartLegend';
import { RecentActivity } from '../shared/RecentActivity';
import { customFetch, produrl } from '../utils/FetchWrapper';
import { formatDate } from '../utils/Formatting';
import { useNavigate, useParams } from 'react-router';
import type { ChildProps } from '../pages/Home';
import { FaPlus } from 'react-icons/fa6';
import { CustomIcon } from '../shared/Icon';
import { forkJoin } from 'rxjs';
import { API_DELAY, getUserData, getUserStats } from '../services/ApiService';
import PageLoader from '../shared/PageLoader';
import type { ApiResponse, MiniStatsResponse, Stat } from '../dtos/Models';
import { LengthElement } from '../shared/LengthElement';
import { useGameData, useMiniStats, useWinToLossRatioOverTime } from '../services/GameDataKeys';

export interface WinLossRatioData {
    name: string;
    winToLossRatio: string | number;
}

export const Dashboard = ({setActiveStep, setNavBarMinimized, windowWidth}: ChildProps) => {
    const [days, setDays] = useState("7");
    const {sessionHash} = useParams<{sessionHash: string}>();
    const [showDayDrop, setShowDayDrop] = useState(false);
    const statsQuery = useGameData()[3];
    const userDataQuery = useGameData()[4];
    const miniStatsQuery = useMiniStats(parseInt(days));
    const winLossRatioQuery = useWinToLossRatioOverTime(parseInt(days));
    const isMobile = windowWidth && windowWidth >= 768;
    const router = useNavigate();
    
    const userStats: any = statsQuery.data ?? undefined;
    const userGames: any = userDataQuery.data ?? undefined;
    const dataArr: number[] = winLossRatioQuery.data ?? [];
    const miniStats: MiniStatsResponse | undefined = miniStatsQuery.data ?? undefined;
    const data: WinLossRatioData[] = dataArr?.map((value, index) => ({
        name: `${index + 1}`,
        winToLossRatio: value.toFixed(2),
    }));

    const loading = statsQuery.isPending || userDataQuery.isPending || winLossRatioQuery.isPending || miniStatsQuery.isPending;

    const outcomes = [
        { name: 'Completed', value: userStats?.completed },
        { name: 'In Progress', value: userStats?.inProgress },
        { name: 'Abandoned', value: userStats?.abandoned },
    ];
    
    const bars = userStats ? Object.entries(userStats?.positions ?? {}).map(([rank, count]) => ({
        rank: rank,
        count: count
    })) : [];
    const COLORS = ['var(--status-good)', 'var(--status-warn)', 'var(--status-bad)'];

    function toNewGame() {
        setActiveStep(2);
        router(`/home/new-game`);
    }

    function setActiveDay(day: string) {
        if (showDayDrop) {
            setDays(day);
        }
        setShowDayDrop(!showDayDrop);
    }

    return (
        <>
        {
            loading ? 
            <PageLoader/>
            :
            <div className='dashboard' onClick={() => {showDayDrop ? setShowDayDrop(false) : ""}}>
                <div className='dashboard_row'>
                    <div className='dashboard_text'>
                        <p className='dashboard_main'>Dashboard</p>
                        <p style={{textWrap: 'wrap'}}>How your games are going, and how the economies you ran ended up.</p>
                    </div>

                    <div className='dashboard__page_right'>
                        <div className="calendar" style={{border: showDayDrop ? "1px solid var(--line)" : ""}}>
                            <div
                                id="first_drop"
                                className="calendar_item"
                                onClick={() => setActiveDay("7")}
                            >
                                <p>{days ? days : 7} days</p>
                            </div>

                            {showDayDrop && (
                                <div className="calendar_dropdown">
                                    <div
                                        className="calendar_item"
                                        onClick={() => setActiveDay("14")}
                                    >
                                        <p>14 days</p>
                                    </div>

                                    <div
                                        className="calendar_item"
                                        onClick={() => setActiveDay("30")}
                                    >
                                        <p>30 days</p>
                                    </div>

                                    <input
                                        className="date_input"
                                        type="number"
                                        placeholder="Custom days"
                                        value={days}
                                        onChange={(e) => setDays(e.target.value)}
                                    />
                                </div>
                            )}
                        </div>
                        <div className='new_game_btn' onClick={() => toNewGame()}>
                            <div className='icon_bg'>
                                <div style={{marginTop: '3px'}}>
                                    <CustomIcon icon={FaPlus} fill='var(--text-primary)' strokeWidth={20} variant="circular" size={"var(--text-stat)"}/>
                                </div>
                            </div>
                            { isMobile ? "New game" : "Game" }
                        </div>
                    </div>
                </div>

                <div className='stats'>
                    <StatCard label='Games played' stat={userGames?.length ?? "0"} supporting={'Down 2 vs previous ' + days + ' days'}></StatCard>
                    <StatCard label='Average score' stat={userStats && userStats?.avgScore ? userStats?.avgScore.toFixed(2) : "0"} supporting={'Up 4.3 vs previous ' + days + ' days'}></StatCard>
                    <StatCard label='Finished ranked #1' stat={userStats?.finishedFirst} supporting={'Up 1 vs previous ' + days + ' days'}></StatCard>
                    <StatCard label='Months governed' stat={userStats?.monthsGoverned} supporting={'About ' + Math.floor(userStats?.monthsGoverned/12) + ' simulated years'}></StatCard>
                </div>

                <div className='previous_games'>
                    <div className='chart_container'>
                        <div>
                            <p className='chart_header'>How you've performed over time</p>
                            <p className='chart_sub_header'>Win / Loss ratio over the past {days} days</p>
                        </div>
                        
                        <div style={{ width: '100%', height: 300, alignItems: 'center', justifyContent: 'center', display: 'flex'}}>
                        {
                            data && data.length > 0 ?
                                <ResponsiveContainer style={{ width: '100%', height: 300 }}>
                                    <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                                    <CartesianGrid stroke="var(--text-primary)" strokeDasharray="3 3" />
                                    <XAxis textAnchor="start" tick={{ fill: "var(--text-secondary)" }} dataKey="name"/>
                                    <YAxis tick={{ fill: "var(--text-secondary)" }}/>
                                    <Tooltip />
                                    <Legend />
                                    <Line type="monotone" name="Win/Loss Ratio" dataKey="winToLossRatio" stroke="#ff8042"/>
                                    </LineChart>
                                </ResponsiveContainer>
                            :
                            <div className='recent_games_container'>
                                <p>No recent games to show</p>
                            </div> 
                        } 
                        </div>                   
                    </div>
                    <div className='recent_games'>
                        <div className='recent_games_header'>
                            <p className='recent_games_text'>Recent games</p>
                            <p className='view_all' onClick={() => {setActiveStep(1); router(`/home/my-games`)}}>View all</p>
                        </div>
                        {
                            userGames?.length ? 
                            userGames?.slice(0,5)?.map((game: any) => (
                                <RecentGame
                                content={game.completed
                                    ? game.rounds[game.rounds.length-1].currentMonth === game.noOfRounds
                                        ? "Completed"
                                        : "Abandoned"
                                    : "In progress"}
                                name={game.stateName}
                                currentMonth={game.rounds?.at(-1)?.currentMonth}
                                totalRounds={game.noOfRounds}
                                startDate={formatDate(game.startDate)}
                                score={game.score ? game.score.toFixed(2) : "N/A"}
                            />
                            )) : 
                            <div className='recent_games_container'>
                                <p>No recent games to show</p>
                            </div> 
                        }                                       
                    </div>
                </div>

                <div className='previous_games'>
                    <div className='mini_stats_container'>
                        <div>
                            <p className='chart_header'>How your economies ended</p>
                            <p className='chart_sub_header'>Averages at the final month of your completed games, against the previous {days} days.</p>
                        </div>
                        <div className='mini_stats'>
                            <MiniStatCard label='Inflation (%)' stat={miniStats?.avgInflation} supporting='Down 0.4 points'></MiniStatCard>
                            <MiniStatCard label='Unemployment (%)' stat={miniStats?.avgUnemployment} supporting='Down 0.4 points'></MiniStatCard>
                            <MiniStatCard label='Household Wealth (mil)' stat={miniStats?.avgHouseholdWealth} supporting='Down 0.4 points'></MiniStatCard>
                            <MiniStatCard label='Stability' stat={miniStats?.avgStability} supporting='Down 0.4 points'></MiniStatCard>
                            <MiniStatCard label='Real growth (%)' stat={miniStats?.avgOutput} supporting='Down 0.4 points'></MiniStatCard>
                            <MiniStatCard label='Final round rank' stat={miniStats?.avgRoundRank} supporting='Down 0.4 points'></MiniStatCard>
                            <MiniStatCard label='Government Debt (mil)' stat={miniStats?.avgGovernmentDebt} supporting='Down 0.4 points'></MiniStatCard>
                            <MiniStatCard label='Final round score' stat={miniStats?.avgRoundScore} supporting='Down 0.4 points'></MiniStatCard>
                        </div>
                    </div>
                    <div className='recent_games'>
                        <div className='recent_games_header'>
                            <p className='recent_games_text'>Recent activity</p>
                            <p className='view_all'>View all</p>
                        </div>
                        <RecentActivity main='Finished London, ranked #1' supporting='Final score 88.4' type='Completed' time='2h ago'/>
                        <RecentActivity main='Saved Manchester at month 142' supporting='Inflation running above target' type='In progress' time='2h ago'/>
                        <RecentActivity main='Abandoned Plymouth at month 61' supporting='Stability fell to 31' type='Abandoned' time='2h ago'/>
                        <RecentActivity main='Finished London, ranked #1' supporting='Final score 88.4' type='Completed' time='2h ago'/>
                        <RecentActivity main='Finished London, ranked #1' supporting='Final score 88.4' type='Completed' time='2h ago'/>
                    </div>
                </div>

                {
                    isMobile ? 
                    <div className='game_outcomes'>
                        <div>
                            <p className='chart_header'>Game outcomes</p>
                            <p className='chart_sub_header'>Where your {userGames?.length ?? 0} {userGames?.length === 1 ? "game" : "games"} stand, and where the {userStats?.completed ?? 0} completed ones finished.</p>
                        </div>
                        <div className='outcomes_charts'>
                            <div className='outcomes_pie_chart'>
                                {
                                    userGames?.length > 0 ?
                                    <div style={{ width: '40%', height: '100%', position: 'relative'}}>
                                        <ResponsiveContainer>
                                            <PieChart>
                                            <Pie
                                                data={outcomes}
                                                type='basis'
                                                dataKey="value"
                                                nameKey="name"
                                                cx="50%"
                                                cy="50%"
                                                outerRadius={100}
                                                innerRadius={50}
                                            >
                                                {outcomes.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={3}/>
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                    : 
                                    <div className='no_pie_outcomes'>
                                        <p>No recent games to show</p>
                                    </div>
                                }
                                
                                <div className='pie_chart_legend'>
                                    <PieChartLegend type='Completed' value={userStats?.completed}  total={userGames?.length}/>
                                    <PieChartLegend type='Abandoned' value={userStats?.abandoned}  total={userGames?.length}/>
                                    <PieChartLegend type='In progress' value={userStats?.inProgress}  total={userGames?.length}/>
                                </div>
                            </div>
                            <div className='outcomes_bar_chart'>
                                {
                                    bars.length > 0 ?
                                    <div style={{ width: '100%', height: '100%', position: 'relative'}}>
                                        <ResponsiveContainer>
                                            <BarChart data={bars} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                                <CartesianGrid stroke="var(--text-primary)" strokeDasharray="3 3" />
                                                <XAxis dataKey="rank" tick={{ fill: "var(--text-secondary)" }}/>
                                                <YAxis tick={{ fill: "var(--text-secondary)" }}/>
                                                <Tooltip />
                                                <Legend/>
                                                <Bar dataKey="count" name='Positions' fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                    : 
                                    <div className='recent_games_container'>
                                        <p>No recent games to show</p>
                                    </div>
                                }
                                
                            </div>
                        </div>                
                    </div>
                    :
                    <div className='thick_nav'>To view charts please visit us on a Laptop / Desktop or use a larger screen</div>
                }
            </div>
            }
        </>
    )
}