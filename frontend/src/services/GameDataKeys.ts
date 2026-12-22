// hooks/useGameData.ts

import { useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { getDifficulty, getGameReport, getLeaderboard, getMiniStats, getPaginatedGames, getPolicies, getProfileStats, getStates, getUserStats, getWinToLossRatioOverTime, searchLeaderboard } from "./ApiService";

export const useGameData = () => {
    return useQueries({
        queries: [
            {
                queryKey: ["states"],
                queryFn: getStates,
                staleTime: Infinity,
                refetchOnMount: false,
                refetchOnWindowFocus: false,
                refetchOnReconnect: false
            },
            {
                queryKey: ["difficulty"],
                queryFn: getDifficulty,
                staleTime: Infinity,
                refetchOnMount: false,
                refetchOnWindowFocus: false,
                refetchOnReconnect: false
            },
            {
                queryKey: ["policy"],
                queryFn: getPolicies,
                staleTime: Infinity,
                refetchOnMount: false,
                refetchOnWindowFocus: false,
                refetchOnReconnect: false
            }, 
            {
                queryKey: ["user_stats"],
                queryFn: getUserStats,
                staleTime: Infinity,
                refetchOnMount: true,
                refetchOnWindowFocus: false,
                refetchOnReconnect: false,
            },
            {
                queryKey: ["profile_stats"],
                queryFn: getProfileStats,
                staleTime: Infinity,
                refetchOnMount: false,
                refetchOnWindowFocus: false,
                refetchOnReconnect: false
            }
        ]
    });
};

export const useGameReport = (gameId: number) => {
    return useQueries({
        queries: [
            {
                queryKey: ["game_report_" + gameId],
                queryFn: () => getGameReport(gameId),
                staleTime: Infinity,
                refetchOnMount: false,
                refetchOnWindowFocus: false,
                refetchOnReconnect: false
            }
        ]
    })
}

export const usePaginatedGames = (
    userId: number,
    start: number,
    stop: number
) => {
    const queryClient = useQueryClient();

    const query = useQuery({
        queryKey: ["user", userId, "_games_", start, stop],
        queryFn: () => getPaginatedGames(userId, start, stop),
        staleTime: Infinity,
        refetchOnMount: true,
        enabled: !!userId
    });

    const invalidateGames = () => queryClient.invalidateQueries({
        queryKey: ["user", userId, "_games"]
    });

    return {
        ...query,
        invalidateGames
    };
};


export const useWinToLossRatioOverTime = (
    daysAgo: number
) => {
    const queryClient = useQueryClient();

    const query = useQuery({
        queryKey: ["win_to_loss_ratio_", daysAgo],
        queryFn: () => getWinToLossRatioOverTime(daysAgo),
        staleTime: Infinity,
        refetchOnMount: true,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false
    });

    const invalidateWinToLossRatio = () => queryClient.invalidateQueries({
        queryKey: ["win_to_loss_ratio_", daysAgo]
    });

    return {
        ...query,
        invalidateWinToLossRatio
    };
};


export const useMiniStats = (
    daysAgo: number
) => {
    const queryClient = useQueryClient();

    const query = useQuery({
        queryKey: ["mini_stats_", daysAgo],
        queryFn: () => getMiniStats(daysAgo),
        staleTime: Infinity,
        refetchOnMount: true,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false
    });

    const invalidateMiniStats = () => queryClient.invalidateQueries({
        queryKey: ["mini_stats_", daysAgo]
    });

    return {
        ...query,
        invalidateMiniStats
    };
};

export const useLeaderboard = (start: number, stop: number) => {
    const queryClient = useQueryClient();

    const query = useQuery({
        queryKey: ["global_rank_", start, "_", stop],
        queryFn: () => getLeaderboard(start, stop),
        staleTime: Infinity,
        refetchOnMount: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false
    });

    const invalidateLeaderboard = () => queryClient.invalidateQueries({
        queryKey: ["global_rank_", start, "_", stop]
    });

    return {
        ...query,
        invalidateLeaderboard
    };
};


export const useLeaderboardSearch = (search: string) => {
    const queryClient = useQueryClient();

    const query = useQuery({
        queryKey: ["leaderboard_search_", search],
        queryFn: () => searchLeaderboard(search),
        staleTime: Infinity,
        refetchOnMount: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false
    });

    const invalidateLeaderboardSearch = () => queryClient.invalidateQueries({
        queryKey: ["leaderboard_search_", search]
    });

    return {
        ...query,
        invalidateLeaderboardSearch
    };
};
