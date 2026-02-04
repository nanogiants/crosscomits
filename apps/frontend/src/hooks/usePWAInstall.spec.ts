import { renderHook } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';

import { usePWAInstall } from './usePWAInstall';

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

// Mock navigator.userAgent
Object.defineProperty(navigator, 'userAgent', {
  value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
  writable: true,
});

describe('usePWAInstall', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    vi.clearAllMocks();

    // Reset window event listeners
    global.addEventListener = vi.fn();
    global.removeEventListener = vi.fn();

    // Reset localStorage mock
    localStorageMock.getItem.mockReturnValue(null);

    // Reset user agent to non-iOS
    Object.defineProperty(navigator, 'userAgent', {
      value: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      writable: true,
    });
  });

  it('should initialize with correct default values', () => {
    const { result } = renderHook(() => usePWAInstall());

    expect(result.current.canInstall).toBe(true); // Changed: non-standalone shows canInstall
    expect(result.current.showInstallPrompt).toBe(true); // Changed: shows prompt by default for non-iOS, non-standalone
    expect(result.current.isIOS).toBe(false);
    expect(result.current.isStandalone).toBe(false);
    expect(typeof result.current.installPWA).toBe('function');
    expect(typeof result.current.dismissInstallPrompt).toBe('function');
  });

  it('should detect iOS device', () => {
    // Mock user agent for iOS
    Object.defineProperty(navigator, 'userAgent', {
      value: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)',
      writable: true,
    });

    const { result } = renderHook(() => usePWAInstall());

    expect(result.current.isIOS).toBe(true);
    expect(result.current.canInstall).toBe(true);
  });

  it('should detect standalone mode', () => {
    // Mock standalone mode
    (window.matchMedia as ReturnType<typeof vi.fn>).mockImplementation((query: string) => ({
      matches: query === '(display-mode: standalone)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const { result } = renderHook(() => usePWAInstall());

    expect(result.current.isStandalone).toBe(true);
    expect(result.current.showInstallPrompt).toBe(false); // Should not show prompt when standalone
  });

  it('should handle dismiss install prompt', () => {
    const mockTimestamp = 1760455419615;
    vi.spyOn(Date, 'now').mockReturnValue(mockTimestamp);

    const { result } = renderHook(() => usePWAInstall());

    result.current.dismissInstallPrompt();

    const expectedData = JSON.stringify({
      dismissed: true,
      timestamp: mockTimestamp,
    });

    expect(localStorageMock.setItem).toHaveBeenCalledWith('pwa-install-dismissed', expectedData);
  });

  it('should not show prompt when recently dismissed', () => {
    const recentTimestamp = Date.now() - 12 * 60 * 60 * 1000; // 12 hours ago
    const dismissalData = {
      dismissed: true,
      timestamp: recentTimestamp,
    };
    localStorageMock.getItem.mockReturnValue(JSON.stringify(dismissalData));

    const { result } = renderHook(() => usePWAInstall());

    expect(result.current.showInstallPrompt).toBe(false);
  });
});
