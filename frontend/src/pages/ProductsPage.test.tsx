import { render, screen } from '@testing-library/react';
import { ProductsPage } from './ProductsPage';
import { useAppDispatch, useAppSelector } from '../hooks/redux';

jest.mock('../hooks/redux', () => ({
  useAppDispatch: jest.fn(),
  useAppSelector: jest.fn(),
}));

describe('ProductsPage', () => {
  const dispatch = jest.fn();
  const mockedUseAppDispatch = useAppDispatch as jest.MockedFunction<typeof useAppDispatch>;
  const mockedUseAppSelector = useAppSelector as jest.MockedFunction<typeof useAppSelector>;

  beforeEach(() => {
    mockedUseAppDispatch.mockReturnValue(dispatch);
  });

  afterEach(() => {
    dispatch.mockReset();
    mockedUseAppSelector.mockReset();
  });

  it('shows loading state', () => {
    mockedUseAppSelector.mockImplementation((selector) =>
      selector({
        products: {
          data: [],
          loading: true,
          error: null,
          responseTime: null,
          createLoading: false,
          createError: null,
        },
        auth: {
          user: { email: 'user@test.com', role: 'user' },
          token: 'x',
          loading: false,
          error: null,
          isAuthenticated: true,
        },
      } as never),
    );

    render(<ProductsPage />);

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('renders product list when data is loaded', () => {
    mockedUseAppSelector.mockImplementation((selector) =>
      selector({
        products: {
          data: [{ _id: '1', name: 'Keyboard', price: 100, stock: 5 }],
          loading: false,
          error: null,
          responseTime: 120,
          createLoading: false,
          createError: null,
        },
        auth: {
          user: { email: 'user@test.com', role: 'user' },
          token: 'x',
          loading: false,
          error: null,
          isAuthenticated: true,
        },
      } as never),
    );

    render(<ProductsPage />);

    expect(screen.getByText(/Keyboard/)).toBeInTheDocument();
    expect(screen.getByText('Response time: 120ms')).toBeInTheDocument();
  });
});
