import { queryOptions } from "@tanstack/react-query";
import {
  getCommunitySnapshotFn,
  getHomeFn,
  getLeaderboardFn,
  getPortfolioFn,
  listPortfoliosFn,
} from "./portfolios.functions";
import { listStaffFn } from "./staff.functions";

export const homeQuery = () =>
  queryOptions({ queryKey: ["home"], queryFn: () => getHomeFn(), staleTime: 60_000 });

export const staffListQuery = () =>
  queryOptions({ queryKey: ["staff-list"], queryFn: () => listStaffFn(), staleTime: 30_000 });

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
