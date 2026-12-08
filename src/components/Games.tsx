import { SiteLink } from './SiteLink';
import { Game } from '../types/game';
import {
  FilterAndSortByState,
  SortBy,
} from '../types/filter-and-sort-by-state';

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
        <div className="row" key={`${game.name}${game.id}`}>
          <div className="cell rank">{game.rank}</div>
          <a
            className="cell game"
            href={`https://boardgamegeek.com/${
              game.id
                ? `boardgame/${game.id}`
                : `geeksearch.php?action=search&objecttype=boardgame&q=${game.name}`
            }`}
            target="_blank"
            rel="noreferrer"
          >{`${game.name}${game.year ? ` (${game.year})` : ''}`}</a>
          <div
            className="cell"
            style={{
              fontSize: '0.7rem',
              margin: 'auto',
              fontWeight: 'bold',
              color: game.average
                ? game.average >= 8
                  ? '#1d804c'
                  : game.average >= 7
                    ? '#1978b3'
                    : game.average >= 5
                      ? '#5369a2'
                      : 'black'
                : 'black',
            }}
          >
            {game.average?.toFixed(3)},{' '}
            {((game.usersRated ?? 0) / 1000).toFixed(1)}k
          </div>
          <div className="cell sites">
            {game.sites.map((site) => (
              <SiteLink site={site} key={site} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};
