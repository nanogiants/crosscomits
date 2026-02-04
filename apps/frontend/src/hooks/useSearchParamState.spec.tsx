import { renderHook, act } from '@testing-library/react-hooks';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, it, expect } from 'vitest';

import { useSearchParamState } from './useSearchParamState'; // Adjust the path based on your folder structure

describe('useSearchParamState', () => {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <MemoryRouter initialEntries={['/test?testKey=testValue']}>
      <Routes>
        <Route path="/test" element={children} />
      </Routes>
    </MemoryRouter>
  );

  it('should return the search param if it exists', () => {
    const { result } = renderHook(
      () =>
        useSearchParamState<{
          testKey: string;
        }>(),
      {
        wrapper,
      },
    );

    const [param] = result.current;

    expect(param.testKey).toBe('testValue');
  });

  it('should update the search param when setParam is called', () => {
    const { result } = renderHook(
      () =>
        useSearchParamState<{
          testKey: string;
        }>(),
      {
        wrapper,
      },
    );

    const [, setParam] = result.current;

    act(() => {
      setParam('testKey', 'newValue');
    });

    const [updatedParam] = result.current;
    expect(updatedParam.testKey).toBe('newValue');
  });

  it('should delete the search param when null is passed to setParam', () => {
    const { result } = renderHook(
      () =>
        useSearchParamState<{
          testKey: string;
        }>(),
      {
        wrapper,
      },
    );

    const [, setParam] = result.current;

    act(() => {
      setParam('testKey', null);
    });

    const [deletedParam] = result.current;
    expect(deletedParam.testKey).toBe(undefined);
  });
});
