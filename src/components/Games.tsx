import { useMemo, useState } from 'react';
import { SiteLink } from './SiteLink';
import { Game } from '../types/game';

interface Props {
  games: Game[];
}

const ARROW = '↓';

export const Games = ({ games }: Props) => {
  const [sortBy, setSortBy] = useState<
    'rank' | 'year' | 'rating' | 'users rated'
  >('rank');

  const sortedGames = useMemo(() => {
    switch (sortBy) {
      case 'rank':
        return [...games].sort((a, b) =>
          a.rank !== 0 && b.rank !== 0 ? a.rank - b.rank : 0,
        );
      case 'year':
        return [...games].sort((a, b) =>
          a.year && b.year ? b.year - a.year : 0,
        );
      case 'rating':
        return [...games].sort((a, b) => (b.average || 0) - (a.average || 0));
      case 'users rated':
        return [...games].sort((a, b) =>
          a.usersRated && b.usersRated ? b.usersRated - a.usersRated : 0,
        );
      default:
        return [...games];
    }
  }, [games, sortBy]);

  return (
    <div style={{ paddingTop: '0.5rem', paddingBottom: '0.5rem' }}>
      <div className="row header">
        <div
          style={{ cursor: 'pointer' }}
          className="cell rank"
          onClick={() => setSortBy('rank')}
        >
          {sortBy === 'rank' ? ARROW : null}Rank
        </div>
        <div className="cell game">
          <span>Game</span> (
          <span style={{ cursor: 'pointer' }} onClick={() => setSortBy('year')}>
            {sortBy === 'year' ? ARROW : null}year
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
            {sortBy === 'rating' ? ARROW : null}rating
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
            {sortBy === 'users rated' ? ARROW : null}users rated
          </span>
        </div>
        <div className="cell sites">Sites</div>
      </div>

      {sortedGames.map((game) => (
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
