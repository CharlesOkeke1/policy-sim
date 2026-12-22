import React, { use, useEffect, useState } from 'react'
import './Profile.css';
import '../styles/GameInterface.css';
import { StatusPill } from '../shared/StatusPill';
import { useAuth } from '../services/AuthProvider';
import { StatCard } from '../shared/StatCard';
import Input from '../shared/Input';
import { ButtonLoader } from '../shared/ButtonLoader';
import closeIcon from '../assets/close.svg';
import { deleteAccount, getProfileStats, requestPasswordChange } from '../services/ApiService';
import { useGameData, usePaginatedGames } from '../services/GameDataKeys';
import type { ApiResponse, ProfileStats } from '../dtos/Models';
import PageLoader from '../shared/PageLoader';
import type { ToastData } from './Dashboard';
import { useToast } from '../services/ToastContext';
import { formatDate, formatDateMonth } from '../utils/Formatting';
import { Router, useNavigate } from 'react-router';

const Profile = () => {
    const {user} = useAuth();
    const router = useNavigate();
    const [showDelete, setShowDelete] = useState(false);
    const [showPassChange, setShowPassChange] = useState(false);
    const [showEditProfile, setShowEditProfile] = useState(false);
    const [username, setUsername] = useState("");
    const [submitted, setSubmitted] = useState(false);
    const {setToastData} = useToast();
    const readyToPost = username === user?.name;
    

    const cityData = useGameData()[4];
    const statsQuery = useGameData()[3];
    const gamesQuery = usePaginatedGames(user? user.id : 0, 0, 5);

    const gamesCount = gamesQuery.data?.gameCount ?? 0;
    const userStats: any = statsQuery.data ?? undefined;
    const profileStats: ProfileStats[] | undefined = cityData.data?.stats ?? undefined;

    if (profileStats) {
        profileStats.sort((a,b) => b.cityGames - a.cityGames);
    }

    const bestCity = [...(profileStats ?? [])].sort((a, b) => b.bestScore - a.bestScore)[0];
    const mostPlayedCity = [...(profileStats ?? [])].sort((a, b) => b.cityGames - a.cityGames)[0];
    const loading = cityData.isPending || statsQuery.isPending || gamesQuery.isPending;

    async function deleteUserAccount() {
        console.log("DELETED");
        setSubmitted(true);

        try {
            const res: ApiResponse<string> = await deleteAccount();

            if (res.isOk) {
                const toast: ToastData = {
                    main: `Account deleted successfully`,
                    supporting: "It is sad to see you go!",
                    canClose: true,
                    theme: "warn"
                }

                setToastData(toast);
                router("/sign-up");
            }
            
        } catch (error: any) {
            const toast: ToastData = {
                main: `Account deleted failed`,
                supporting: error,
                canClose: true,
                theme: "bad"
            }

            setToastData(toast);
        } finally {
            setSubmitted(false);
        }
    
    }

    async function requestPassChange() {
        await requestPasswordChange();
        setShowPassChange(false);
        
        const toast: ToastData = {
            main: `Password reset request successful`,
            supporting: "Password reset request successful, check your email and follow its instructions",
            canClose: true,
            theme: "warn"
        }

        setToastData(toast);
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
                            <p className="profile-identity__meta">{'@' + user?.name + ' · Governing since ' + formatDateMonth(cityData.data?.createdAt ?? "")}</p>

                            <ul className="profile-identity__pills">
                                <StatusPill content={'Global rank #214'} type='SUCCESS'/>
                                <StatusPill content={`Favourite city: ${mostPlayedCity.stateId}`} type='NEUTRAL'/>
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
                        <StatCard label='Games played' stat={gamesCount ?? "0"} supporting={`${userStats?.completed} completed · ${userStats.inProgress} in progress`}></StatCard>
                        <StatCard label='Average score' stat={userStats && userStats?.avgScore ? userStats?.avgScore.toFixed(2) : "0"} supporting={'Completed games only'}></StatCard>
                        <StatCard label='Best score' stat={bestCity.bestScore.toFixed(2)} supporting={'At ' + bestCity.stateId}></StatCard>
                        <StatCard label='Games won' stat={((userStats?.finishedFirst / gamesCount * 100) || 0).toFixed(2) + '%'} supporting={userStats?.finishedFirst + ' of ' + gamesCount + ' games'}></StatCard>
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
                            <dd>{formatDateMonth(cityData.data?.createdAt ?? "")}</dd>
                            </div>
                        </dl>

                        <a href="#" className="profile-account__link" onClick={() => setShowPassChange(true)}>
                            Reset password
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
                                        <img src={closeIcon} className='close_icon'/>
                                    </div>                            
                                </div>
                                
                                <p className='modal_sub_header'>Are you sure you want to <strong>delete your account</strong>? Your data will not be <strong>recoverable</strong>.</p>
                                <Input label='Enter your username to confirm' type='text' inputType='text'
                                value={username} placeholder='Enter your username'
                                setValue={setUsername} gap={0} isAuth={false}/>
                                <button className='delete_btn' 
                                onClick={() => deleteUserAccount()} 
                                disabled={!readyToPost}
                                style={{
                                    backgroundColor: readyToPost ? "var(--status-delete)" : "", 
                                    color: readyToPost ? "white" : "" 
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
                                        <img src={closeIcon} className='close_icon'/>
                                    </div>                            
                                </div>
                                
                                <p className='modal_sub_header'>Request a password reset. Follow the instructions on the email</p>
                                <button className='submitBtn' 
                                onClick={() => requestPassChange()} 
                                style={{
                                    backgroundColor: "var(--btn-primary-bg)", 
                                    color: "var(--btn-primary-text)"
                                }}>
                                    <p>Reset your password</p>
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

export default Profile;