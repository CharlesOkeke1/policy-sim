import { searchLeaderboard } from "../services/ApiService";
import "./PlayerSearch.css";
import { useEffect, useState } from "react";
import type { LeaderboardDTO } from "../dtos/Models";
import { useToast } from "../services/ToastContext";
import type { ToastData } from "../components/Dashboard";
import { useLeaderboardSearch } from "../services/GameDataKeys";

export default function PlayerSearch() {
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const {setToastData} = useToast();
    const [searchResult, setSearchResult] = useState<LeaderboardDTO[]>([]);
    // const userSearch = useLeaderboardSearch(search);
    // const result = userSearch.data ?? [];

    useEffect(() => {
        if (search.length > 0) {
            setTimeout(() => {
                searchUsers();
            }, 1000);
        } else {
            setSearchResult([]);
        }
    }, [search]);
    
    async function searchUsers() {
        try {
            const res: LeaderboardDTO[] = await searchLeaderboard(search);
            setSearchResult(res);
        } catch (error: any) {
            const toast: ToastData = {
                main: `User search failed`,
                supporting: error,
                canClose: true,
                theme: "good"
            }
        
            setToastData(toast);            
        }
    }

    function closeDrop() {
        setSearch("");
    }
    return (
        <div className="ps">
            <label className="ps-field">
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                    <circle cx="11" cy="11" r="7" />
                    <path d="M20 20l-3.5-3.5" />
                </svg>
                <span className="ps-sr-only">Find a player</span>
                <input
                    type="search"
                    className="ps-input"
                    placeholder="Find a player"
                    defaultValue="am"
                    role="combobox"
                    aria-expanded={true}
                    aria-controls="ps-results"
                    aria-autocomplete="list"
                    aria-activedescendant="ps-option-amara_k"
                    autoComplete="off"
                    spellCheck={false}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <button type="button" className="ps-clear" aria-label="Clear search">
                    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                        <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                </button>
            </label>

            {search.length > 0 && (
                <div className="ps-panel">
                    <div style={{display: "flex", justifyContent: "space-between"}}>
                        <p className="ps-panel__label" id="ps-results-label">Players</p>
                        <p className="ps-panel__label close_text" id="ps-results-label" onClick={closeDrop}>Close</p>
                    </div>
                    <ul className="ps-list" id="ps-results" role="listbox" aria-labelledby="ps-results-label">
                        {searchResult?.map((entry) => (
                            <li className="ps-option" id="ps-option-william_am" role="option" aria-selected={false}>
                                <span className="ps-player">
                                    <span className="ps-avatar" aria-hidden="true">{entry.username.substring(0,1)}</span>
                                    <span className="ps-player__text">
                                        <span className="ps-player__name">
                                            <span className="ps-player__label">
                                                {entry.username.substring(0, entry.username.toLowerCase().indexOf(search.toLowerCase()))}
                                                <mark>{entry.username.substring(
                                                    entry.username.toLowerCase().indexOf(search.toLowerCase()),
                                                    entry.username.toLowerCase().indexOf(search.toLowerCase()) + search.length
                                                )}</mark>
                                                {entry.username.substring(
                                                    entry.username.toLowerCase().indexOf(search.toLowerCase()) + search.length
                                                )}
                                            </span>
                                        </span>
                                        <span className="ps-player__handle">
                                            @{entry.username.substring(0, entry.username.indexOf(search))}
                                            <mark>{entry.username.substring(entry.username.indexOf(search), entry.username.indexOf(search) + search.length)}</mark>
                                            {entry.username.substring(entry.username.indexOf(search) + search.length)}
                                        </span>
                                    </span>
                                    <span className="ps-player__stats">
                                        <span className="ps-player__rank">#{entry.rank}</span>
                                        <span className="ps-player__rating">{(entry.rating * 100).toFixed(2)}</span>
                                    </span>
                                </span>
                            </li>
                        ))}
                    </ul>
                    <div className="ps-sr-only" role="status">{searchResult.length} players found</div>
                </div>
            )}
        </div>
    );
}

export function PlayerSearchLoading() {
    return (
        <div className="ps-panel">
            <div className="ps-loading" role="status">
                <span className="ps-spinner" aria-hidden="true" />
                Searching players…
            </div>
        </div>
    );
}

export function PlayerSearchEmpty() {
    return (
        <div className="ps-panel">
            <div className="ps-empty" role="status">
                <p className="ps-empty__title">No players match “zzq”</p>
                <p className="ps-empty__hint">Check the spelling, or search by username.</p>
            </div>
        </div>
    );
}
