import { useEffect, useState } from 'react';
import { Filter } from './Filter';
import { Games } from './Games';
import { filterGames, getGames } from '../services';
import { siteConfigs } from '../services/site-configs';
import { Game } from '../types/game';
import { FilterState, SitesFilter } from '../types/filter-state';

const SITES_URL_PARAM = 'sites';
const MIN_USERS_RATED_URL_PARAM = 'min-users-rated';
const SHOW_ALL_GAMES_URL_PARAM = 'show-all-games';

const SITES_URL_PARAM_SEPARATOR = '|';

const DEFAULT_SITES_URL_PARAM_VALUE = siteConfigs
  .map((siteConfig) => siteConfig.id)
  .join(SITES_URL_PARAM_SEPARATOR);
const DEFAULT_MIN_USERS_RATED_URL_PARAM_VALUE = 1;

const urlParamsToFilter = (
  sitesUrlParam: string,
  minUsersUrlParam: number,
  shouldShowAllGamesUrlParam: boolean,
): FilterState => {
  const sites = sitesUrlParam.split(SITES_URL_PARAM_SEPARATOR);

  return {
    sites: siteConfigs.reduce((mutableAcc, config) => {
      mutableAcc[config.title] = sites.includes(config.id);
      return mutableAcc;
    }, {} as SitesFilter),
    shouldShowAllGames: shouldShowAllGamesUrlParam,
    minUsersRated: minUsersUrlParam,
  };
};

const filterToUrlParams = (
  filterState: FilterState,
): {
  sites: string | null;
  minUsersRated: string | null;
  shouldShowAllGames: string | null;
} => {
  const sites = siteConfigs
    .filter((siteConfig) => filterState.sites[siteConfig.title])
    .map((siteConfigs) => siteConfigs.id)
    .join(SITES_URL_PARAM_SEPARATOR);

  return {
    sites: sites === DEFAULT_SITES_URL_PARAM_VALUE ? null : sites,
    minUsersRated:
      filterState.minUsersRated === DEFAULT_MIN_USERS_RATED_URL_PARAM_VALUE
        ? null
        : filterState.minUsersRated.toString(),
    shouldShowAllGames:
      filterState.shouldShowAllGames === false
        ? null
        : filterState.shouldShowAllGames.toString(),
  };
};

export const DigitalBoardGames = () => {
  const [games, setGames] = useState([] as Game[]);
  const [, setForceRerender] = useState(0);

  useEffect(() => {
    getGames().then(setGames);
  }, []);

  // FILTER TO URL
  const handleSetFilter = (filter: FilterState) => {
    const url = new URL(window.location.href);
    const { sites, minUsersRated, shouldShowAllGames } =
      filterToUrlParams(filter);

    if (sites !== null) {
      url.searchParams.set(SITES_URL_PARAM, sites);
    } else {
      url.searchParams.delete(SITES_URL_PARAM);
    }

    if (minUsersRated !== null) {
      url.searchParams.set(MIN_USERS_RATED_URL_PARAM, minUsersRated);
    } else {
      url.searchParams.delete(MIN_USERS_RATED_URL_PARAM);
    }

    if (shouldShowAllGames !== null) {
      url.searchParams.set(
        SHOW_ALL_GAMES_URL_PARAM,
        shouldShowAllGames.toString(),
      );
    } else {
      url.searchParams.delete(SHOW_ALL_GAMES_URL_PARAM);
    }

    window.history.pushState({}, '', url);

    setForceRerender((x) => x + 1);
  };

  // URL TO FILTER
  const url = new URL(window.location.href);
  const sitesUrlParam = url.searchParams.get(SITES_URL_PARAM);
  const minUsersUrlParam = parseInt(
    url.searchParams.get(MIN_USERS_RATED_URL_PARAM) || '',
    10,
  );
  const shouldShowAllGamesUrlParam =
    url.searchParams.get(SHOW_ALL_GAMES_URL_PARAM) === 'true';
  const filter = urlParamsToFilter(
    sitesUrlParam !== null ? sitesUrlParam : DEFAULT_SITES_URL_PARAM_VALUE,
    isNaN(minUsersUrlParam)
      ? DEFAULT_MIN_USERS_RATED_URL_PARAM_VALUE
      : minUsersUrlParam,
    shouldShowAllGamesUrlParam,
  );

  const filteredGames = filterGames(games, filter);

  return (
    <main>
      <Filter filter={filter} setFilter={handleSetFilter} />

      {games.length === 0 && (
        <div style={{ padding: '0.5rem' }}>⏳ Loading... Please wait</div>
      )}

      {games.length > 0 && <Games games={filteredGames} />}
    </main>
  );
};
