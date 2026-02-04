import useCookie, { getCookie } from 'react-use-cookie';

export function useIsAuthenticated(): boolean {
  const authCookie = useCookie('auth_token', '');

  return !!authCookie;
}

export const isAuthenticated = (): boolean => {
  const authCookie = getCookie('auth_token');
  return !!authCookie;
};
