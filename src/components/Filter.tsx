import { siteConfigs, SiteTitle } from '../services/site-configs';
import {
  FilterAndSortByState,
  SitesFilter,
} from '../types/filter-and-sort-by-state';
import { Icon } from './Icon';

interface Props {
  filterAndSortBy: FilterAndSortByState;
  setFilterAndSortBy: (filterAndSortBy: FilterAndSortByState) => void;
}

export const Filter = ({ filterAndSortBy, setFilterAndSortBy }: Props) => {
  const { sites, shouldShowAllGames } = filterAndSortBy;

  const handleCheckboxClick = (title: SiteTitle) => {
    const siteTitles = Object.keys(sites) as SiteTitle[];

    const isOnlySelected =
      sites[title] && siteTitles.every((key) => key === title || !sites[key]);

    setFilterAndSortBy({
      sites: Object.fromEntries(
        siteTitles.map((key) => [
          key,
          isOnlySelected ? true : key === title ? !sites[title] : sites[key],
        ]),
      ) as SitesFilter,
      shouldShowAllGames: filterAndSortBy.shouldShowAllGames,
      minUsersRated: filterAndSortBy.minUsersRated,
      sortBy: filterAndSortBy.sortBy,
    });
  };

  const handleTextClick = (title: SiteTitle) => {
    const isOnlySelected =
      sites[title] &&
      Object.entries(sites).every(([key, value]) => key === title || !value);

    setFilterAndSortBy({
      sites: Object.fromEntries(
        Object.keys(sites).map((key) => [
          key,
          isOnlySelected ? true : key === title,
        ]),
      ) as SitesFilter,
      shouldShowAllGames: false,
      minUsersRated: filterAndSortBy.minUsersRated,
      sortBy: filterAndSortBy.sortBy,
    });
  };

  const handleShouldShowAllGamesChange = () =>
    setFilterAndSortBy({
      sites,
      shouldShowAllGames: !shouldShowAllGames,
      minUsersRated: filterAndSortBy.minUsersRated,
      sortBy: filterAndSortBy.sortBy,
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
          value={filterAndSortBy.minUsersRated}
          min="0"
          step="1000"
          onChange={(e) =>
            setFilterAndSortBy({
              ...filterAndSortBy,
              minUsersRated: Number(e.target.value),
            })
          }
        />
      </div>
    </div>
  );
};
