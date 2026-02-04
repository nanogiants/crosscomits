import { getQueryParamByRequest } from './queryParams';

describe('queryParams', () => {
  describe('getQueryParamByRequest', () => {
    it('should return null no key exists', () => {
      const request = new Request('https://example.com');
      const result = getQueryParamByRequest(request, 'key');
      expect(result).toBeNull();
    });
    it('should return null if key does not exist', () => {
      const request = new Request('https://example.com?notexisting=value');
      const result = getQueryParamByRequest(request, 'key');
      expect(result).toBeNull();
    });
    it('should return string', () => {
      const request = new Request('https://example.com?key=value');
      const result = getQueryParamByRequest(request, 'key');
      expect(result).toEqual('value');
    });
  });
});
