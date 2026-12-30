import { useMemo, useSyncExternalStore } from 'react';
import { siteConfigs } from '../services/site-configs';
import {
  FilterAndSortByState,
  SitesFilter,
  SORT_BY,
  SortBy,
} from '../types/filter-and-sort-by-state';

const SITES_URL_PARAM = 'sites';
const MIN_USERS_RATED_URL_PARAM = 'min-users-rated';
const MIN_YEAR_URL_PARAM = 'min-year';
const MAX_YEAR_URL_PARAM = 'max-year';
const SHOW_ALL_GAMES_URL_PARAM = 'show-all-games';
const SORT_BY_URL_PARAM = 'sort-by';

const SITES_URL_PARAM_SEPARATOR = '|';

const DEFAULT_SITES_URL = siteConfigs
  .map((siteConfig) => siteConfig.id)
  .join(SITES_URL_PARAM_SEPARATOR);
const DEFAULT_MIN_USERS_RATED_URL = 1;
const DEFAULT_MIN_YEAR_URL = -2600;
const DEFAULT_MAX_YEAR_URL = 2100;
const DEFAULT_SHOW_ALL_GAMES_URL = false;
const DEFAULT_SORT_BY_URL = 'rank';

const EVENT = 'urlchange';

const subscribe = (callback: () => void) => {
  window.addEventListener('popstate', callback);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener('popstate', callback);
    window.removeEventListener(EVENT, callback);
  };
};

const setParam = (
  url: URL,
  key: string,
  value: string,
  defaultValue: string,
) => {
  if (value === defaultValue) url.searchParams.delete(key);
  else url.searchParams.set(key, value);
};

export const useFilterAndSortBy = (): [
  FilterAndSortByState,
  (filter: FilterAndSortByState) => void,
] => {
  const href = useSyncExternalStore(subscribe, () => window.location.href);

  const sitesUrlParam =
    new URL(href).searchParams.get(SITES_URL_PARAM) ?? DEFAULT_SITES_URL;

  const sites = useMemo(() => {
    const urlSites = sitesUrlParam.split(SITES_URL_PARAM_SEPARATOR);

    return siteConfigs.reduce((mutableAcc, config) => {
      mutableAcc[config.title] = urlSites.includes(config.id);
      return mutableAcc;
    }, {} as SitesFilter);
  }, [sitesUrlParam]);

  const filterAndSortBy = useMemo(() => {
    const url = new URL(href);

    const minUsers = parseInt(
      url.searchParams.get(MIN_USERS_RATED_URL_PARAM) ?? '',
      10,
    );
    const minYear = parseInt(
      url.searchParams.get(MIN_YEAR_URL_PARAM) ?? '',
      10,
    );
    const maxYear = parseInt(
      url.searchParams.get(MAX_YEAR_URL_PARAM) ?? '',
      10,
    );
    const sortByParam = url.searchParams.get(SORT_BY_URL_PARAM) as SortBy;

    return {
      sites,
      shouldShowAllGames:
        url.searchParams.get(SHOW_ALL_GAMES_URL_PARAM) === 'true',
      minUsersRated: minUsers >= 0 ? minUsers : DEFAULT_MIN_USERS_RATED_URL,
      minYear: minYear >= -2600 ? minYear : DEFAULT_MIN_YEAR_URL,
      maxYear: maxYear <= 2100 ? maxYear : DEFAULT_MAX_YEAR_URL,
      sortBy: SORT_BY.includes(sortByParam) ? sortByParam : DEFAULT_SORT_BY_URL,
    };
  }, [href, sites]);

  const setFilterAndSortBy = (filter: FilterAndSortByState) => {
    const url = new URL(window.location.href);

    const sites = siteConfigs
      .filter((siteConfig) => filter.sites[siteConfig.title])
      .map((siteConfigs) => siteConfigs.id)
      .join(SITES_URL_PARAM_SEPARATOR);

    setParam(url, SITES_URL_PARAM, sites, DEFAULT_SITES_URL);
    setParam(
      url,
      MIN_USERS_RATED_URL_PARAM,
      String(filter.minUsersRated),
      String(DEFAULT_MIN_USERS_RATED_URL),
    );
    setParam(
      url,
      MIN_YEAR_URL_PARAM,
      String(filter.minYear),
      String(DEFAULT_MIN_YEAR_URL),
    );
    setParam(
      url,
      MAX_YEAR_URL_PARAM,
      String(filter.maxYear),
      String(DEFAULT_MAX_YEAR_URL),
    );
    setParam(
      url,
      SHOW_ALL_GAMES_URL_PARAM,
      String(filter.shouldShowAllGames),
      String(DEFAULT_SHOW_ALL_GAMES_URL),
    );
    setParam(url, SORT_BY_URL_PARAM, filter.sortBy, DEFAULT_SORT_BY_URL);

    if (url.href === window.location.href) return;

    window.history.pushState(window.history.state, '', url);
    window.dispatchEvent(new Event(EVENT));
  };

  return [filterAndSortBy, setFilterAndSortBy];
};
