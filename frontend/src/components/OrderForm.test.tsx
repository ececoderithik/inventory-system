jest.mock('../services/ordersService', () => ({
  submitOrder: jest.fn(),
}));

jest.mock('react-hot-toast', () => ({
  __esModule: true,
  default: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import toast from 'react-hot-toast';
import { OrderForm } from './OrderForm';
import { submitOrder } from '../services/ordersService';
import { createTestStore, TestProvider } from '../test-utils';

const mockedSubmitOrder = submitOrder as jest.MockedFunction<typeof submitOrder>;
const mockedToast = toast as unknown as { success: jest.Mock; error: jest.Mock };

describe('OrderForm', () => {
  beforeEach(() => {
    mockedSubmitOrder.mockReset();
    mockedToast.success.mockReset();
    mockedToast.error.mockReset();
  });

  it('shows success toast on successful submit', async () => {
    mockedSubmitOrder.mockResolvedValue({ data: null, responseTime: 120 });
    const store = createTestStore({
      auth: {
        user: { email: 'user@test.com', role: 'user' },
        token: 'x',
        loading: false,
        error: null,
        isAuthenticated: true,
      },
    });

    render(
      <TestProvider store={store}>
        <OrderForm productId="product-1" />
      </TestProvider>,
    );

    fireEvent.change(screen.getByLabelText('Quantity'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Place Order' }));

    await waitFor(() => expect(mockedSubmitOrder).toHaveBeenCalled());
    await waitFor(() => expect(mockedToast.success).toHaveBeenCalledWith('Order placed successfully'));
  });

  it('shows error toast on failed submit', async () => {
    mockedSubmitOrder.mockRejectedValue({
      response: { data: { message: 'Payment Failed' } },
      isAxiosError: true,
    });
    const store = createTestStore({
      auth: {
        user: { email: 'user@test.com', role: 'user' },
        token: 'x',
        loading: false,
        error: null,
        isAuthenticated: true,
      },
    });

    render(
      <TestProvider store={store}>
        <OrderForm productId="product-1" />
      </TestProvider>,
    );

    fireEvent.change(screen.getByLabelText('Quantity'), { target: { value: '2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Place Order' }));

    await waitFor(() => expect(mockedSubmitOrder).toHaveBeenCalled());
    await waitFor(() => expect(mockedToast.error).toHaveBeenCalledWith('Payment Failed'));
    expect(screen.getByText('Error: Payment Failed')).toBeInTheDocument();
  });
});
