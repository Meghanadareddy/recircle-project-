const apiProtocol = window.location.protocol === 'https:' ? 'https:' : 'http:';
const wsProtocol = apiProtocol === 'https:' ? 'wss:' : 'ws:';
const apiHost = window.location.hostname || 'localhost';

export const CONFIG = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || `${apiProtocol}//${apiHost}:8000/api/v1`,
  WS_BASE_URL: import.meta.env.VITE_WS_BASE_URL || `${wsProtocol}//${apiHost}:8000/ws`,
  APP_NAME: 'ReCircle',
  DEFAULT_THEME: 'emerald',
  TOKEN_KEY: 'recircle_access_token',
  REFRESH_TOKEN_KEY: 'recircle_refresh_token',
  THEME_KEY: 'recircle_theme_mode',
};
