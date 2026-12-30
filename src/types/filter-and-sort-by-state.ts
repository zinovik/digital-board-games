import { SiteTitle } from '../services/site-configs';

export type SitesFilter = Record<SiteTitle, boolean>;
export const SORT_BY = ['rank', 'year', 'rating', 'users rated'] as const;
export type SortBy = (typeof SORT_BY)[number];

export type FilterAndSortByState = {
  sites: SitesFilter;
  shouldShowAllGames: boolean;
  minUsersRated: number;
  minYear: number;
  maxYear: number;
  sortBy: SortBy;
};
