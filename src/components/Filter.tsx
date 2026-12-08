import {
  siteConfigs,
  SiteTitle,
  SELECT_ALL,
  ALSO_SHOW_GAMES_WITHOUT_IMPLEMENTATION,
} from '../services/site-configs';
import { FilterState, SitesFilter } from '../types/filter-state';
import { Icon } from './Icon';

interface Props {
  filter: FilterState;
  setFilter: (filter: FilterState) => void;
}

export const Filter = ({ filter, setFilter }: Props) => {
  const { sites, isAlsoShowGamesWithoutImplementation } = filter;
  const isSelectAllChecked =
    isAlsoShowGamesWithoutImplementation &&
    !Object.values(sites).includes(false);

  const handleSelectAllChange = () => {
    const allSitesFilter = (
      Object.keys(sites) as unknown as Array<keyof typeof sites>
    ).reduce((mutableAcc, site) => {
      mutableAcc[site] = !isSelectAllChecked;
      return mutableAcc;
    }, {} as SitesFilter);

    setFilter({
      sites: allSitesFilter,
      isAlsoShowGamesWithoutImplementation: !isSelectAllChecked,
    });
  };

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
      isAlsoShowGamesWithoutImplementation,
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
      isAlsoShowGamesWithoutImplementation: false,
    });
  };

  const handleIsAlsoShowGamesWithoutImplementationChange = () =>
    setFilter({
      sites,
      isAlsoShowGamesWithoutImplementation:
        !isAlsoShowGamesWithoutImplementation,
    });

  return (
    <div style={{ paddingTop: '0.5rem' }}>
      <div className="line">
        <input
          style={{ cursor: 'pointer' }}
          type="checkbox"
          id={SELECT_ALL}
          onChange={handleSelectAllChange}
          checked={isSelectAllChecked}
        />
        <label style={{ cursor: 'pointer' }} htmlFor={SELECT_ALL}>
          {SELECT_ALL}
        </label>
      </div>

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
          id={ALSO_SHOW_GAMES_WITHOUT_IMPLEMENTATION}
          onChange={handleIsAlsoShowGamesWithoutImplementationChange}
          checked={isAlsoShowGamesWithoutImplementation}
        />
        <label
          style={{ cursor: 'pointer' }}
          htmlFor={ALSO_SHOW_GAMES_WITHOUT_IMPLEMENTATION}
        >
          {ALSO_SHOW_GAMES_WITHOUT_IMPLEMENTATION}
        </label>
      </div>
    </div>
  );
};
