import { memo } from 'react';
import { Game } from '../types/game';
import { SiteLink } from './SiteLink';

interface Props {
  game: Game;
}

export const GameRow = memo(({ game }: Props) => (
  <div className="row">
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
      {game.average?.toFixed(3)}, {((game.usersRated ?? 0) / 1000).toFixed(1)}k
    </div>
    <div className="cell sites">
      {game.sites.map((site) => (
        <SiteLink site={site} key={site} />
      ))}
    </div>
  </div>
));
