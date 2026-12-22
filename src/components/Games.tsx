import { Game } from '../types/game';
import {
  FilterAndSortByState,
  SortBy,
} from '../types/filter-and-sort-by-state';
import { GameRow } from './GameRow';

interface Props {
  games: Game[];
  filterAndSortBy: FilterAndSortByState;
  setFilterAndSortBy: (filterAndSortBy: FilterAndSortByState) => void;
}

const ARROW = '↓';

export const Games = ({
  games,
  filterAndSortBy,
  setFilterAndSortBy,
}: Props) => {
  const setSortBy = (newSortBy: SortBy) => {
    setFilterAndSortBy({ ...filterAndSortBy, sortBy: newSortBy });
  };

  return (
    <div style={{ paddingTop: '0.5rem', paddingBottom: '0.5rem' }}>
      <div className="row header">
        <div
          style={{ cursor: 'pointer' }}
          className="cell rank"
          onClick={() => setSortBy('rank')}
        >
          {filterAndSortBy.sortBy === 'rank' ? ARROW : null}Rank
        </div>
        <div className="cell game">
          <span>Game</span> (
          <span style={{ cursor: 'pointer' }} onClick={() => setSortBy('year')}>
            {filterAndSortBy.sortBy === 'year' ? ARROW : null}year
          </span>
          ){' '}
          <span
            style={{
              fontSize: '0.7rem',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
            onClick={() => setSortBy('rating')}
          >
            {filterAndSortBy.sortBy === 'rating' ? ARROW : null}rating
          </span>
          ,{' '}
          <span
            style={{
              fontSize: '0.7rem',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
            onClick={() => setSortBy('users rated')}
          >
            {filterAndSortBy.sortBy === 'users rated' ? ARROW : null}users rated
          </span>
        </div>
        <div className="cell sites">Sites</div>
      </div>

      {games.map((game) => (
        <GameRow game={game} key={`${game.name}${game.id}`} />
      ))}
    </div>
  );
};
