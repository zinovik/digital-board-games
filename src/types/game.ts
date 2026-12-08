export interface Game {
  rank: number;
  name: string;
  year?: number;
  id?: string;
  sites: string[];
  average?: number;
  usersRated?: number;
}
