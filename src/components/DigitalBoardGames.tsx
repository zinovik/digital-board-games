import { useEffect, useMemo, useState } from 'react';
import { Filter } from './Filter';
import { Games } from './Games';
import {
  filterGames,
  filterToUrlParams,
  getGames,
  sortGames,
  urlParamsToFilter,
} from '../services';
import { siteConfigs } from '../services/site-configs';
import { Game } from '../types/game';
import {
  FilterAndSortByState,
  SORT_BY,
  SortBy,
} from '../types/filter-and-sort-by-state';

const SITES_URL_PARAM = 'sites';
const MIN_USERS_RATED_URL_PARAM = 'min-users-rated';
const SHOW_ALL_GAMES_URL_PARAM = 'show-all-games';
const SORT_BY_URL_PARAM = 'sort-by';

const SITES_URL_PARAM_SEPARATOR = '|';

const DEFAULT_SITES_URL_PARAM_VALUE = siteConfigs
  .map((siteConfig) => siteConfig.id)
  .join(SITES_URL_PARAM_SEPARATOR);
const DEFAULT_MIN_USERS_RATED_URL_PARAM_VALUE = 1;
const DEFAULT_SORT_BY_URL_PARAM_VALUE = 'rank';

export const DigitalBoardGames = () => {
  const [games, setGames] = useState([] as Game[]);
  const [, setForceRerender] = useState(0);

  useEffect(() => {
    getGames().then(setGames);
  }, []);

  // FILTER TO URL
  const handleSetFilterAndSortBy = (filter: FilterAndSortByState) => {
    const url = new URL(window.location.href);
    const { sites, minUsersRated, shouldShowAllGames, sortBy } =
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

    if (sortBy !== null) {
      url.searchParams.set(SORT_BY_URL_PARAM, sortBy);
    } else {
      url.searchParams.delete(SORT_BY_URL_PARAM);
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
  const filterAndSortBy = urlParamsToFilter(
    sitesUrlParam !== null ? sitesUrlParam : DEFAULT_SITES_URL_PARAM_VALUE,
    isNaN(minUsersUrlParam)
      ? DEFAULT_MIN_USERS_RATED_URL_PARAM_VALUE
      : minUsersUrlParam,
    shouldShowAllGamesUrlParam,
    SORT_BY.includes(url.searchParams.get(SORT_BY_URL_PARAM) as SortBy)
      ? (url.searchParams.get(SORT_BY_URL_PARAM) as SortBy)
      : DEFAULT_SORT_BY_URL_PARAM_VALUE,
  );

  const filteredGames = useMemo(() => {
    return filterGames(
      games,
      filterAndSortBy.sites,
      filterAndSortBy.shouldShowAllGames,
      filterAndSortBy.minUsersRated,
    );
  }, [
    games,
    filterAndSortBy.sites,
    filterAndSortBy.shouldShowAllGames,
    filterAndSortBy.minUsersRated,
  ]);

  const filteredAndSortedGames = useMemo(
    () => sortGames(filteredGames, filterAndSortBy.sortBy),
    [filteredGames, filterAndSortBy.sortBy],
  );

  return (
    <main>
      <Filter
        filterAndSortBy={filterAndSortBy}
        setFilterAndSortBy={handleSetFilterAndSortBy}
      />

      {games.length === 0 && (
        <div style={{ padding: '0.5rem' }}>⏳ Loading... Please wait</div>
      )}

      {games.length > 0 && (
        <Games
          games={filteredAndSortedGames}
          filterAndSortBy={filterAndSortBy}
          setFilterAndSortBy={handleSetFilterAndSortBy}
        />
      )}
    </main>
  );
};
