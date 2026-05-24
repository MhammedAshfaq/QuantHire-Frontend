import React from 'react';
import { render, screen } from '@testing-library/react';
import { useAuthStore } from '../features/auth/auth.store';

// ─── Mock the auth API module ──────────────────────────────────────────────
jest.mock('../features/auth/auth.api', () => ({
  authApi: {
    login: jest.fn(),
    me: jest.fn(),
    logout: jest.fn(),
    refreshToken: jest.fn(),
  },
}));

import { authApi } from '../features/auth/auth.api';

describe('Sample Test Suite', () => {
  beforeEach(() => {
    // Reset the store between tests
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
    });
    jest.clearAllMocks();
  });

  it('renders a div with content', () => {
    render(<div data-testid="test-div">Hello, Admin!</div>);
    const element = screen.getByTestId('test-div');
    expect(element).toBeInTheDocument();
    expect(element).toHaveTextContent('Hello, Admin!');
  });

  describe('Auth Store', () => {
    it('login sets user and isAuthenticated', async () => {
      const mockUser = {
        id: '1',
        email: 'admin@test.com',
        name: 'Test Admin',
        role: 'SUPER_ADMIN',
      };
      const mockResponse = {
        accessToken: 'access-token-123',
        refreshToken: 'refresh-token-456',
        user: mockUser,
      };

      (authApi.login as jest.Mock).mockResolvedValueOnce(mockResponse);

      await useAuthStore.getState().login('admin@test.com', 'password123');

      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
      expect(state.isAuthenticated).toBe(true);
      expect(state.isLoading).toBe(false);
      expect(authApi.login).toHaveBeenCalledWith({
        email: 'admin@test.com',
        password: 'password123',
      });
    });

    it('logout clears user and isAuthenticated', async () => {
      // First set a user
      useAuthStore.setState({
        user: {
          id: '1',
          email: 'admin@test.com',
          name: 'Test Admin',
          role: 'SUPER_ADMIN',
        },
        isAuthenticated: true,
      });

      (authApi.logout as jest.Mock).mockResolvedValueOnce(undefined);

      await useAuthStore.getState().logout();

      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.isLoading).toBe(false);
    });

    it('logout clears state even if API call fails', async () => {
      useAuthStore.setState({
        user: {
          id: '1',
          email: 'admin@test.com',
          name: 'Test Admin',
          role: 'SUPER_ADMIN',
        },
        isAuthenticated: true,
      });

      (authApi.logout as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

      await useAuthStore.getState().logout();

      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
    });

    it('fetchUser sets user on success', async () => {
      const mockUser = {
        id: '2',
        email: 'jane@test.com',
        name: 'Jane Doe',
        role: 'TENANT_ADMIN',
      };

      (authApi.me as jest.Mock).mockResolvedValueOnce(mockUser);

      await useAuthStore.getState().fetchUser();

      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
      expect(state.isAuthenticated).toBe(true);
      expect(state.isLoading).toBe(false);
    });

    it('fetchUser clears auth on failure', async () => {
      (authApi.me as jest.Mock).mockRejectedValueOnce(new Error('Unauthorized'));

      await useAuthStore.getState().fetchUser();

      const state = useAuthStore.getState();
      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.isLoading).toBe(false);
    });
  });
});