import { getBGGGamesRanks } from './bgg-games-ranks';
import { getDigitalBoardGames, NAME_ID_SEPARATOR } from './digital-board-games';
import { Game } from '../types/game';
import { siteConfigs, SiteTitle } from './site-configs';
import {
  FilterAndSortByState,
  SitesFilter,
  SortBy,
} from '../types/filter-and-sort-by-state';

const SITES_URL_PARAM_SEPARATOR = '|';

const DEFAULT_SITES_URL_PARAM_VALUE = siteConfigs
  .map((siteConfig) => siteConfig.id)
  .join(SITES_URL_PARAM_SEPARATOR);
const DEFAULT_MIN_USERS_RATED_URL_PARAM_VALUE = 1;
const DEFAULT_SORT_BY_URL_PARAM_VALUE = 'rank';

const sortByRank = (
  { rank: rank1, name: name1 }: { rank: number; name: string },
  { rank: rank2, name: name2 }: { rank: number; name: string },
) => {
  if (!rank1 && !rank2) return name1.localeCompare(name2);
  if (!rank1) return 1;
  if (!rank2) return -1;

  return rank1 - rank2;
};

export const getGames = async (): Promise<Game[]> => {
  const [bggGamesRanks, digitalBoardGames] = await Promise.all([
    getBGGGamesRanks(),
    getDigitalBoardGames(),
  ]);

  const usedDigitalBoardGames = new Set();

  const games = bggGamesRanks.map((bggGame) => {
    const idKey = `${bggGame.name}${NAME_ID_SEPARATOR}${bggGame.id}`;

    const digitalBoardGame =
      digitalBoardGames[idKey] ?? digitalBoardGames[bggGame.name];

    if (digitalBoardGame) {
      usedDigitalBoardGames.add(
        digitalBoardGames[idKey] ? idKey : bggGame.name,
      );
    }

    return {
      ...bggGame,
      sites: digitalBoardGame ?? [],
    };
  });

  const unusedDigitalGames = Object.keys(digitalBoardGames).filter(
    (key) => !usedDigitalBoardGames.has(key),
  );

  return [
    ...games,
    ...unusedDigitalGames.map((key) => ({
      name: key.split(NAME_ID_SEPARATOR)[0],
      sites: digitalBoardGames[key],
      rank: 0,
    })),
  ].sort(sortByRank);
};

export const getSiteData = (
  site: string,
): { icon: string; title: SiteTitle } => {
  const siteConfig = siteConfigs.find(({ urlParts }) =>
    urlParts.some((urlPart) => site.includes(urlPart)),
  );

  if (!siteConfig) {
    throw new Error(`The site is not found: ${site}`);
  }

  return {
    icon: siteConfig.icon,
    title: siteConfig.title,
  };
};

export const urlParamsToFilter = (
  sitesUrlParam: string,
  minUsersUrlParam: number,
  shouldShowAllGamesUrlParam: boolean,
  sortByUrlParam: SortBy,
): FilterAndSortByState => {
  const sites = sitesUrlParam.split(SITES_URL_PARAM_SEPARATOR);

  return {
    sites: siteConfigs.reduce((mutableAcc, config) => {
      mutableAcc[config.title] = sites.includes(config.id);
      return mutableAcc;
    }, {} as SitesFilter),
    shouldShowAllGames: shouldShowAllGamesUrlParam,
    minUsersRated: minUsersUrlParam,
    sortBy: sortByUrlParam,
  };
};

export const filterToUrlParams = (
  filterState: FilterAndSortByState,
): {
  sites: string | null;
  minUsersRated: string | null;
  shouldShowAllGames: string | null;
  sortBy: string | null;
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
    sortBy:
      filterState.sortBy === DEFAULT_SORT_BY_URL_PARAM_VALUE
        ? null
        : filterState.sortBy,
  };
};

export const filterGames = (
  games: Game[],
  filterSites: Record<string, boolean>,
  shouldShowAllGames: boolean,
  minUsersRated: number,
): Game[] => {
  const result: Game[] = [];

  for (const game of games) {
    const sites = game.sites.filter(
      (site) => filterSites[getSiteData(site).title],
      8384,
    );

    if (
      (shouldShowAllGames || sites.length > 0) &&
      (game.usersRated ?? 0) >= minUsersRated
    ) {
      result.push({
        ...game,
        sites,
      });
    }
  }

  return result;
};

export const sortGames = (games: Game[], sortBy: SortBy): Game[] => {
  const result = [...games];

  switch (sortBy) {
    case 'rank':
      return result.sort((a, b) =>
        a.rank !== 0 && b.rank !== 0 ? a.rank - b.rank : 0,
      );
    case 'year':
      return result.sort((a, b) => {
        if (a.year && b.year) return b.year - a.year;
        if (a.year) return -1;
        if (b.year) return 1;
        return 0;
      });
    case 'rating':
      return result.sort((a, b) => (b.average || 0) - (a.average || 0));
    case 'users rated':
      return result.sort((a, b) =>
        a.usersRated && b.usersRated ? b.usersRated - a.usersRated : 0,
      );
    default:
      return result;
  }
};
