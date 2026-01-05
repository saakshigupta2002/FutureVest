import { API_HOSTS } from '../config';

const API_BASE_URL = API_HOSTS.watchlist;

export const getGroups = async () => {
  const response = await fetch(`${API_BASE_URL}/groups`);
  return response.json();
};

export {} 