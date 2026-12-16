import { queryOptions } from "@tanstack/react-query";
import {
  getCommunitySnapshotFn,
  getLeaderboardFn,
  getPortfolioFn,
  listPortfoliosFn,
} from "./portfolios.functions";

export const portfoliosQuery = (deps: { q: string; specialty: string; page: number }) =>
  queryOptions({
    queryKey: ["portfolios", "list", deps],
    queryFn: () => listPortfoliosFn({ data: deps }),
    staleTime: 30_000,
  });

export const portfolioQuery = (handle: string) =>
  queryOptions({
    queryKey: ["portfolios", "detail", handle],
    queryFn: () => getPortfolioFn({ data: { handle } }),
    staleTime: 30_000,
  });

export const leaderboardQuery = () =>
  queryOptions({
    queryKey: ["leaderboard"],
    queryFn: () => getLeaderboardFn(),
    staleTime: 30_000,
  });

export const communityQuery = () =>
  queryOptions({
    queryKey: ["community"],
    queryFn: () => getCommunitySnapshotFn(),
    staleTime: 30_000,
  });
