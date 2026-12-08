import { siteConfigs, SiteTitle } from '../services/site-configs';
import { FilterState, SitesFilter } from '../types/filter-state';
import { Icon } from './Icon';

interface Props {
  filter: FilterState;
  setFilter: (filter: FilterState) => void;
}

export const Filter = ({ filter, setFilter }: Props) => {
  const { sites, shouldShowAllGames } = filter;

  const handleCheckboxClick = (title: SiteTitle) => {
    const siteTitles = Object.keys(sites) as SiteTitle[];

    const isOnlySelected =
      sites[title] && siteTitles.every((key) => key === title || !sites[key]);

    setFilter({
      sites: Object.fromEntries(
        siteTitles.map((key) => [
          key,
          isOnlySelected ? true : key === title ? !sites[title] : sites[key],
        ]),
      ) as SitesFilter,
      shouldShowAllGames: filter.shouldShowAllGames,
      minUsersRated: filter.minUsersRated,
    });
  };

  const handleTextClick = (title: SiteTitle) => {
    const isOnlySelected =
      sites[title] &&
      Object.entries(sites).every(([key, value]) => key === title || !value);

    setFilter({
      sites: Object.fromEntries(
        Object.keys(sites).map((key) => [
          key,
          isOnlySelected ? true : key === title,
        ]),
      ) as SitesFilter,
      shouldShowAllGames: false,
      minUsersRated: filter.minUsersRated,
    });
  };

  const handleShouldShowAllGamesChange = () =>
    setFilter({
      sites,
      shouldShowAllGames: !shouldShowAllGames,
      minUsersRated: filter.minUsersRated,
    });

  return (
    <div style={{ paddingTop: '0.5rem' }}>
      {siteConfigs.map(({ title, icon }) => (
        <div key={title} className="line">
          <input
            style={{ cursor: 'pointer' }}
            type="checkbox"
            id={title}
            onChange={() => handleCheckboxClick(title)}
            checked={sites[title]}
          />

          <span
            style={{ width: '100%', cursor: 'pointer' }}
            onClick={() => handleTextClick(title)}
          >
            <Icon src={icon} alt={title} />
            {title}
          </span>
        </div>
      ))}

      <div className="line">
        <input
          style={{ cursor: 'pointer' }}
          type="checkbox"
          id={'show-all-games'}
          onChange={handleShouldShowAllGamesChange}
          checked={shouldShowAllGames}
        />
        <label style={{ cursor: 'pointer' }} htmlFor={'show-all-games'}>
          Show all games
        </label>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: '8px',
          paddingLeft: '0.3rem',
        }}
      >
        <label htmlFor="minUsersRated" style={{ width: 'auto' }}>
          Min users rated:
        </label>
        <input
          type="number"
          id="minUsersRated"
          value={filter.minUsersRated}
          min="0"
          step="1000"
          onChange={(e) =>
            setFilter({
              ...filter,
              minUsersRated: Number(e.target.value),
            })
          }
        />
      </div>
    </div>
  );
};
