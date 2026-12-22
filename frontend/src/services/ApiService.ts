/**
 * For the sake of the development stage, all endpoint return values will take type any
 * This holds until I make interfaces for the return values.
 */

import { useQueryClient } from "@tanstack/react-query";
import type { Difficulty } from "../components/NewGame";
import type { ApiResponse, Stat, StatePreview, Policy, LoginRequest, User, ThemeResponse, MyGeoLocation, MiniStatsResponse, ProfileStats, ProfileInfo, LeaderboardDTO, PaginatedLeaderboardDTO } from "../dtos/Models";
import { customFetch, produrl } from "../utils/FetchWrapper";
import getDeviceInfo from "../utils/GetDeviceInfo";


export const API_DELAY = 350; // 0.35seconds
export const THEME_DEBOUNCE_TIME = 7500;

// export const getUserData = async (): Promise<any> => {
//     const api = `${produrl}/api/db/users/${sessionStorage.getItem("userId")}/games`;
//     const res: ApiResponse<any> = await customFetch({method: "GET", url: api});
//     return res.result;
// }

export const getUserStats = async (): Promise<Stat> => {
    const api = `${produrl}/api/db/games/${sessionStorage.getItem("userId")}/stats`;
    const res: ApiResponse<Stat> = await customFetch({method: "GET", url: api});
    return res.result;
}

export const getStates = async (): Promise<StatePreview[]> => {
    const api = `${produrl}/api/gm/games/states`;
    const res: ApiResponse<StatePreview[]> = await customFetch({method: "GET", url: api});
    return res.result;
}

export const deleteAccount = async (): Promise<ApiResponse<string>> => {
    const api = `${produrl}/api/au/users/delete`;
    const res: ApiResponse<string> = await customFetch({method: "POST", url: api});
    return res;
}

export const getProfileStats = async (): Promise<ProfileInfo> => {
    const api = `${produrl}/api/pr/users/profile-stats`;
    const res: ApiResponse<ProfileInfo> = await customFetch({method: "GET", url: api});
    return res.result;
}

export const getGameReport = async (id: number): Promise<any> => {
    const api = `${produrl}/api/db/games/report?id=${id}`; 
    const res: ApiResponse<any> = await customFetch({method: "GET", url: api});
    return res.result;
}

export const getDifficulty = async (): Promise<Difficulty[]> => {
    const api = `${produrl}/api/gm/games/difficulty`;
    const res: ApiResponse<Difficulty[]> = await customFetch({method: "GET", url: api});
    return res.result;
}

export const getUserTheme = async (userId: number): Promise<ThemeResponse> => {
    const api = `${produrl}/api/pr/users/${userId}/theme`;
    const res: ApiResponse<ThemeResponse> = await customFetch({method: "GET", url: api});
    return res.result;
}

export const setUserTheme = async (userId: number, preferredTheme: string) => {
    const url = `${produrl}/api/pr/users/${userId}/theme`;
    const body = {
        userId: userId,
        preferredTheme: preferredTheme
    }
    const res: ApiResponse<String> = await customFetch({method: "POST", url: url, body: body});
}

export const getPolicies = async (): Promise<Policy[]> => {
    const api = `${produrl}/api/gm/games/policies`;
    const res: ApiResponse<Policy[]> = await customFetch({method: "GET", url: api});
    return res.result;
}

export const getPaginatedGames = async (userId: number, start: number, stop: number): Promise<any> => {
    const url = `${produrl}/api/db/games/${userId}/paginated?start=${start}&stop=${stop}`;
    const res: ApiResponse<any> = await customFetch({method: "GET", url: url});

    return res.result;
}

// const getLocation = async (): Promise<MyGeoLocation | undefined> => {
//     navigator.geolocation.getCurrentPosition(async (pos) => {
//         const { latitude, longitude } = pos.coords;
//         const res = await fetch(
//             `https://api-bdc.net/data/reverse-geocode-with-timezone?latitude=${latitude}&longitude=${longitude}&localityLanguage=en&key=bdc_029995dc5757455bb3116055cc876d65`
//         );
//         const data = await res.json();
//         const location: MyGeoLocation = {
//             countryName: data.countryName,
//             countryCode: data.countryCode,
//             city: data.city,
//             locality: data.locality,
//         }

//         return location;
//     });

//     return undefined;
// }

export const requestPasswordChange = async (): Promise<string> => {
    const url = `${produrl}/api/pw/users/reset-password/request`;
    const res: ApiResponse<string> = await customFetch({method: "POST", url: url});
    return res.result;
}

export async function fetchUserIp(): Promise<string> {
    const response = await fetch('https://api.ipify.org?format=json');
    const data: { ip: string } = await response.json();
    return data.ip;
}

export const getLeaderboard = async (start: number, stop: number): Promise<PaginatedLeaderboardDTO> => {
    const url = `${produrl}/api/db/users/global-ranking?start=${start}&stop=${stop}`;
    const res: ApiResponse<PaginatedLeaderboardDTO> = await customFetch({method: "GET", url: url});
    return res.result;
}

export const searchLeaderboard = async (string: string): Promise<LeaderboardDTO[]> => {
    const url = `${produrl}/api/db/users/search?search=${string}`;
    const res: ApiResponse<LeaderboardDTO[]> = await customFetch({method: "GET", url: url});
    return res.result;
}

export const changePassword = async (password: string): Promise<ApiResponse<any>> => {
    const loc = await fetchUserIp();
    const deviceInfo = getDeviceInfo();    

    const token = window.location.pathname.split("/")[2];
    const url = `${produrl}/api/pw/users/reset-password?token=${token}`;

    const payload = {
        deviceInfo: deviceInfo,
        location: loc,
        newPassword: password
    }

    const res: ApiResponse<any> = await customFetch({method: "PUT", url: url, body: payload});
    return res;
}

// export const getMostRecentGamesXDaysAgo = async (userId: number, start: number, stop: number): Promise<any> => {
//     const url = `${produrl}/api/db/games/${userId}/paginated?start=${start}&stop=${stop}`;
//     const res: ApiResponse<any> = await customFetch({method: "GET", url: url});

//     return res.result;
// }

export const getWinToLossRatioOverTime = async (daysAgo: number): Promise<number[]> => {
    const url = `${produrl}/api/db/games/win-to-loss-ratio?daysAgo=${daysAgo}`;
    const res: ApiResponse<number[]> = await customFetch({method: "GET", url: url});
    return res.result;
}


export const getMiniStats = async (daysAgo: number): Promise<MiniStatsResponse> => {
    const url = `${produrl}/api/db/games/stats2?daysAgo=${daysAgo}`;
    const res: ApiResponse<MiniStatsResponse> = await customFetch({method: "GET", url: url});
    return res.result;
}
export const contactSupport = async (userId: number | null, sender: string, title: string, subject: string, content: string): Promise<ApiResponse<any>> => {
    const payload = {
        userId: userId,
        senderEmail: sender,
        title: title,
        subject: subject,
        content: content
    }
    const url = `${produrl}/api/pu/users/support`;

    const res: ApiResponse<any> = await customFetch({
        method: "POST",
        url: url,
        body: payload
    });

    return res;
}

export const resumeGameInProgress = async (gameId: number): Promise<ApiResponse<any>> => {
    const url = `${produrl}/api/gm/games/${gameId}/resume`;
    const res: ApiResponse<any> = await customFetch({method: "POST", url: url});
    return res;
}

export async function logoutUser(string: string): Promise<ApiResponse<string>> {
    const payload = {
        refreshToken: string
    }

    const url = `${produrl}/api/au/users/logout`;

    const res = await fetch(url, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload)
    })

    const data: ApiResponse<string> = await res.json();

    if (!res.ok || data.code !== 200) {
        throw new Error(data.message || "Login failed");
    }
    return data;
    
}

export async function loginUser(req: LoginRequest): Promise<ApiResponse<any>> {
    const api = `${produrl}/api/au/users/login`;

    const response = await fetch(api, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(req)
    });

    const data: ApiResponse<any> = await response.json();

    return data;
}