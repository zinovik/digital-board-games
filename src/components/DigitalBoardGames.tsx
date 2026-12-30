import { useEffect, useMemo, useState } from 'react';
import { Filter } from './Filter';
import { Games } from './Games';
import { filterGames, getGames, sortGames } from '../services';
import { Game } from '../types/game';
import { useFilterAndSortBy } from '../hooks/useFilterAndSortBy';

export const DigitalBoardGames = () => {
  const [games, setGames] = useState([] as Game[]);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    getGames()
      .then(setGames)
      .catch((error) => {
        console.error(error);
        setHasError(true);
      });
  }, []);

  const [filterAndSortBy, setFilterAndSortBy] = useFilterAndSortBy();

  const filteredGames = useMemo(() => {
    return filterGames(
      games,
      filterAndSortBy.sites,
      filterAndSortBy.shouldShowAllGames,
      filterAndSortBy.minUsersRated,
      filterAndSortBy.minYear,
      filterAndSortBy.maxYear,
    );
  }, [
    games,
    filterAndSortBy.sites,
    filterAndSortBy.shouldShowAllGames,
    filterAndSortBy.minUsersRated,
    filterAndSortBy.minYear,
    filterAndSortBy.maxYear,
  ]);

  const filteredAndSortedGames = useMemo(
    () => sortGames(filteredGames, filterAndSortBy.sortBy),
    [filteredGames, filterAndSortBy.sortBy],
  );

  return (
    <main>
      <Filter
        filterAndSortBy={filterAndSortBy}
        setFilterAndSortBy={setFilterAndSortBy}
      />

      {hasError && (
        <div role="alert">Can't load games. Please refresh the page</div>
      )}

      {!hasError && games.length === 0 && (
        <div style={{ padding: '0.5rem' }}>⏳ Loading... Please wait</div>
      )}

      {games.length > 0 && (
        <Games
          games={filteredAndSortedGames}
          filterAndSortBy={filterAndSortBy}
          setFilterAndSortBy={setFilterAndSortBy}
        />
      )}
    </main>
  );
};
