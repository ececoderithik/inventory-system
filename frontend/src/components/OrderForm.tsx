import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { placeOrder, resetOrderState } from '../features/orders/ordersSlice';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { Button } from './Button';
import type { SimulationMode } from '../types/order';

type OrderFormProps = {
  productId: string;
};

type OrderFormValues = {
  quantity: number;
  simulationMode: SimulationMode;
};

export function OrderForm({ productId }: OrderFormProps) {
  const dispatch = useAppDispatch();
  const { loading, error, success, responseTime } = useAppSelector((state) => state.orders);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OrderFormValues>({
    defaultValues: {
      quantity: 1,
      simulationMode: 'RANDOM',
    },
  });

  useEffect(() => {
    if (success) {
      toast.success('Order placed successfully');
      dispatch(resetOrderState());
    }
  }, [dispatch, success]);

  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const onSubmit = (values: OrderFormValues) => {
    dispatch(
      placeOrder({
        productId,
        quantity: values.quantity,
        simulationMode: values.simulationMode,
      }),
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 text-gray-900 dark:text-gray-100">
      <h3 className="text-2xl font-bold text-gray-800 dark:text-white">Place Order</h3>
      <div>
        <label htmlFor="quantity" className="block text-sm mb-1 text-gray-700 dark:text-gray-300">
          Quantity
        </label>
        <input
          id="quantity"
          type="number"
          className="border p-2 w-full bg-white dark:bg-gray-700 text-black dark:text-white border-gray-300 dark:border-gray-600 placeholder-gray-500 dark:placeholder-gray-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          {...register('quantity', {
            required: 'Quantity is required',
            min: { value: 1, message: 'Quantity must be greater than 0' },
            valueAsNumber: true,
          })}
        />
        {errors.quantity && <p className="text-red-500 text-sm">{errors.quantity.message}</p>}
      </div>

      <div>
        <label htmlFor="simulationMode" className="block text-sm mb-1 text-gray-700 dark:text-gray-300">
          Simulation Mode
        </label>
        <select
          id="simulationMode"
          className="border p-2 w-full bg-white dark:bg-gray-700 text-black dark:text-white border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          {...register('simulationMode', { required: true })}
        >
          <option value="SUCCESS">SUCCESS</option>
          <option value="FAILURE">FAILURE</option>
          <option value="RANDOM">RANDOM</option>
        </select>
      </div>

      <Button type="submit" disabled={loading} className="w-full">
        Place Order
      </Button>

      {loading && <p className="text-gray-700 dark:text-gray-300">Placing order...</p>}
      {error && <p className="text-red-500">Error: {error}</p>}
      {responseTime !== null && <p className="text-sm text-gray-700 dark:text-gray-300">Response time: {responseTime}ms</p>}
    </form>
  );
}
