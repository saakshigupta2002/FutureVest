import { API_HOSTS } from '../config';

const API_BASE_URL = API_HOSTS.tooltips;

export const getTooltips = async () => {
  const response = await fetch(`${API_BASE_URL}`);
  return response.json();
};

export {} 