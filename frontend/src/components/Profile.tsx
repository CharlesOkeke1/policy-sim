import React, { use, useEffect, useState } from 'react'
import './Profile.css';
import '../styles/GameInterface.css';
import { StatusPill } from '../shared/StatusPill';
import { useAuth } from '../services/AuthProvider';
import { StatCard } from '../shared/StatCard';
import Input from '../shared/Input';
import { ButtonLoader } from '../shared/ButtonLoader';
import close from '../assets/close.svg';
import { getProfileStats, requestPasswordChange } from '../services/ApiService';
import { useGameData } from '../services/GameDataKeys';
import type { ProfileStats } from '../dtos/Models';
import PageLoader from '../shared/PageLoader';

const Profile = () => {
    const {user} = useAuth();
    const [showDelete, setShowDelete] = useState(false);
    const [showPassChange, setShowPassChange] = useState(false);
    const [username, setUsername] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const readyToPost = username === user?.name;

    const cityData = useGameData()[5];
    const statsQuery = useGameData()[3];
    const userDataQuery = useGameData()[4];

    const userGames: any = userDataQuery.data ?? undefined;
    const userStats: any = statsQuery.data ?? undefined;
    const profileStats: ProfileStats[] | undefined = cityData.data ?? undefined;
    if (profileStats) {
        profileStats.sort((a,b) => b.cityGames - a.cityGames);
    }

    const bestCity = [...(profileStats ?? [])].sort((a, b) => b.bestScore - a.bestScore)[0];
    const loading = cityData.isPending || statsQuery.isPending || userDataQuery.isPending;

    function deleteAccount() {
        console.log("DELETED");
    }

    async function requestPassChange() {
        await requestPasswordChange();
        setShowPassChange(false);
    }

    function closeDeleteModal() {
        setUsername("");
        setShowDelete(false);
    }
    return (
        <>
        {
            loading ?
                <PageLoader/>
            : 
            <>
                <div className="profile">
                    <section className="profile-card profile-identity">
                        <div className="profile-identity__avatar" aria-hidden="true">{user?.name.substring(0,1)}</div>

                        <div className="profile-identity__body">
                            <h1 className="profile-identity__name">{user?.name.split("_")[0]}</h1>
                            <p className="profile-identity__meta">{'@' + user?.name + ' · Governing since Oct 2026'}</p>

                            <ul className="profile-identity__pills">
                                <StatusPill content={'Global rank #214'} type='SUCCESS'/>
                                <StatusPill content={`Favourite city: ${bestCity.stateId}`} type='NEUTRAL'/>
                            </ul>
                        </div>

                        <a href="#" className="btn-secondary">
                            {/* To be changed to react icon */}
                            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M4 20h4L19 9l-4-4L4 16z" />
                            </svg>
                            Edit profile
                        </a>
                    </section>

                    {/* Career stats */}
                    <section className="profile-stats" aria-label="Career">
                        <StatCard label='Games played' stat={userGames?.length ?? "0"} supporting={'9 completed · 2 in progress'}></StatCard>
                        <StatCard label='Average score' stat={userStats && userStats?.avgScore ? userStats?.avgScore.toFixed(2) : "0"} supporting={'Completed games only'}></StatCard>
                        <StatCard label='Best score' stat={bestCity.bestScore.toFixed(2)} supporting={'At ' + bestCity.stateId}></StatCard>
                        <StatCard label='Games won' stat={(userStats?.finishedFirst / userGames?.length * 100).toFixed(2) + '%'} supporting={userStats?.finishedFirst + ' of 9 completed games'}></StatCard>
                        <StatCard label='Months governed' stat={userStats?.monthsGoverned} supporting={'About ' + Math.floor(userStats?.monthsGoverned/12) + ' simulated years'}></StatCard>
                    </section>

                    <div className="profile-columns">

                        {/* Cities */}
                        <section className="profile-card profile-panel profile-cities" aria-labelledby="profile-cities-title">
                            <h2 id="profile-cities-title" className="profile-panel__title">Cities you have governed</h2>
                            <p className="profile-panel__desc">Completed games per city, with your best finish there.</p>

                            <div className="profile-table-wrap">
                                <table className="profile-table">
                                    <thead>
                                        <tr>
                                        <th scope="col">City</th>
                                        <th scope="col" className="num">Games</th>
                                        <th scope="col" className="num">Best rank</th>
                                        <th scope="col" className="num">Best score</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {
                                            profileStats?.map((stat) => (
                                                <tr>
                                                    <th scope="row">{stat.stateId}</th>
                                                    <td className="num">{stat.cityGames}</td>
                                                    <td className="num">#{stat.bestRank}</td>
                                                    <td className="num">{stat.bestScore.toFixed(2)}</td>
                                                </tr>
                                            ))
                                        }
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        {/* Account */}
                        <section className="profile-card profile-panel profile-account" aria-labelledby="profile-account-title">
                        <h2 id="profile-account-title" className="profile-panel__title">Account</h2>

                        <dl className="profile-account__list">
                            <div className="profile-account__row">
                            <dt>Username</dt>
                            <dd>@{user?.name}</dd>
                            </div>
                            <div className="profile-account__row">
                            <dt>Email</dt>
                            <dd>{user?.email}</dd>
                            </div>
                            <div className="profile-account__row">
                            <dt>Joined</dt>
                            <dd>14 Oct 2026</dd>
                            </div>
                        </dl>

                        <a href="#" className="profile-account__link" onClick={() => setShowPassChange(true)}>
                            Change password
                        </a>
                        <button type="button" className="profile-account__danger" onClick={() => setShowDelete(true)}>Delete account</button>
                        </section>
                    </div>
                </div>
                {showDelete && (
                    <>
                        <div className='start-modal'>
                            <div className='modal'>
                                <div className='delete_header' >
                                    <p className='modal_header'>Delete your account</p>
                                    <div className='close_container' onClick={() => closeDeleteModal()}>
                                        <img src={close} className='close_icon'/>
                                    </div>                            
                                </div>
                                
                                <p className='modal_sub_header'>Are you sure you want to delete your account. Your data will not be recoverable</p>
                                <Input label='Enter your username to confirm' type='text' inputType='text'
                                value={username} placeholder='Enter your username'
                                setValue={setUsername} gap={0} isAuth={false}/>
                                {/* <div className='your_game_summary_item'>
                                    <p>Difficulty</p>
                                    <p>{activeState?.difficulty}</p>
                                </div> */}
                                <button className='delete_btn' 
                                onClick={() => deleteAccount()} 
                                disabled={!readyToPost}
                                style={{
                                    backgroundColor: readyToPost ? "var(--status-delete)" : "", 
                                    color: readyToPost ? "var(--btn-primary-text)" : "" 
                                }}>
                                    { submitted ?
                                        <ButtonLoader/> : <p>Delete your account</p>
                                    } 
                                </button>  
                            </div>
                        </div>
                    </>
                )}
                {showPassChange && (
                    <>
                        <div className='start-modal'>
                            <div className='modal'>
                                <div className='delete_header' onClick={() => setShowPassChange(false)}>
                                    <p className='modal_header'>Reset Password</p>
                                    <div className='close_container'>
                                        <img src={close} className='close_icon'/>
                                    </div>                            
                                </div>
                                
                                <p className='modal_sub_header'>Request a password reset. Follow the instructions on the email</p>
                                <button className='submitBtn' 
                                onClick={() => requestPassChange()} 
                                style={{
                                    backgroundColor: "var(--btn-primary-bg)", 
                                    color: "var(--btn-primary-text)"
                                }}>
                                    <p>Change your password</p>
                                </button>  
                            </div>
                        </div>
                    </>
                )}
            </>
        }
        </>
    )
}

export default Profile