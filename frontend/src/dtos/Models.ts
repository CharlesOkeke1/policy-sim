export class ApiResponse<T> {
    code: number;
    result: T;
    message: string;
    error: number;

    constructor(data: { code: number; result: T; message: string; error: number }) {
        this.code = data.code;
        this.result = data.result;
        this.message = data.message;
        this.error = data.error;
    }

    get isOk(): boolean {
        return this.code === 200;
    }
}


export interface Stat {
    userId: number;
    avgScore: number;
    finishedFirst: number;
    monthsGoverned: number;
    positions: Map<number, number>;
    completed: number;
    abandoned: number;
    inProgress: number;
}

export interface StatePreview {
    id: string;
    name: string;
    population: number;
    stability: number;
    productivity: number;
    luck: "Even start" | "Tough start" | "Strong start";
    initials: string;
}

export interface Policy {
    name: string;
    policyId: string;
    effectOnStability: number;
    policySpecificEffect: number;
    affectedLever: string;
}

export interface User {
    id: number;
    email: string;
    name: string;
    authToken?: string;
}

export interface AuthContextType {
    user: User | undefined;
    loading: boolean;
    setUser: (val: User | undefined) => void; 
    login: (req: LoginRequest) => Promise<ApiResponse<any>>;
    logout: (string: string) => Promise<ApiResponse<any>>;
    authenticate: () => void;
    isAuthenticated: boolean;
}

export interface LoginRequest {
    email: string; // Email by payload name but can also be username
    password: string;
    ipAddress: string;
    deviceInfo: string;
}

export interface ServerStatus {
    serverStatus: boolean;
    expectedUpTime: string; 
}

export interface MaintenanceProps {
    expectedUpTime: string; 
}

export interface ThemeResponse {
    theme: string;
    lastChanged: string;
}

export interface MyGeoLocation {
    countryName: string;
    city: string;
    locality: string;
    postcode?: string;
    countryCode: string;
}

export interface MiniStatsResponse {
    avgInflation: number;
    avgUnemployment: number;
    avgHouseholdWealth: number;
    avgGovernmentDebt: number;
    avgStability: number;
    avgRoundRank: number;
    avgRoundScore: number;
    avgOutput: number;
}

export interface ProfileStats {
    stateId: string;
    cityGames: number;
    bestRank: number;
    bestScore: number;
}

export interface ProfileInfo {
    createdAt: string;
    stats: ProfileStats[];
}

export type ToastTheme = "good" | "bad" | "warn" | "info" | "neutral";

export interface LeaderboardDTO {
    id: number;
    username: string;
    rating: number;
    noRankedGames: number;
    firstGames: number;
    sevenDaysAgo: number;
    rank: number;
}

export interface PaginatedLeaderboardDTO {
    leaderboard: LeaderboardDTO[];
    users: number;
    user: LeaderboardDTO;
    previousUser: LeaderboardDTO;
}