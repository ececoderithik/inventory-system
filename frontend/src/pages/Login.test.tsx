import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Login } from './Login';
import { useAppDispatch, useAppSelector } from '../hooks/redux';

jest.mock('../hooks/redux', () => ({
  useAppDispatch: jest.fn(),
  useAppSelector: jest.fn(),
}));

describe('Login flow', () => {
  const dispatch = jest.fn();
  const mockedUseAppDispatch = useAppDispatch as jest.MockedFunction<typeof useAppDispatch>;
  const mockedUseAppSelector = useAppSelector as jest.MockedFunction<typeof useAppSelector>;

  beforeEach(() => {
    mockedUseAppDispatch.mockReturnValue(dispatch);
    mockedUseAppSelector.mockImplementation((selector) =>
      selector({
        auth: {
          user: null,
          token: null,
          loading: false,
          error: null,
          isAuthenticated: false,
        },
      } as never),
    );
  });

  afterEach(() => {
    dispatch.mockReset();
    mockedUseAppSelector.mockReset();
  });

  it('dispatches login action on form submit', () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>,
    );

    fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'user@test.com' } });
    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'secret' } });
    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    return waitFor(() => {
      expect(dispatch).toHaveBeenCalled();
    });
  });
});
