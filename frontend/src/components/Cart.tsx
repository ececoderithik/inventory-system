import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { submitOrder } from '../services/ordersService';
import { clearCart, removeFromCart, updateQuantity } from '../features/cart/cartSlice';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { Button } from './Button';

export function Cart() {
  const dispatch = useAppDispatch();
  const items = useAppSelector((state) => state.cart.items);
  const [checkingOut, setCheckingOut] = useState(false);

  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );

  const onCheckout = async () => {
    if (items.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    setCheckingOut(true);
    try {
      for (const item of items) {
        await submitOrder({
          productId: item.productId,
          quantity: item.quantity,
          simulationMode: 'RANDOM',
        });
      }
      dispatch(clearCart());
      toast.success('Checkout completed');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Checkout failed';
      toast.error(message);
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <section className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl shadow-md p-4 space-y-4 border border-gray-200 dark:border-gray-700">
      <h3 className="text-2xl font-bold text-gray-800 dark:text-white">Cart</h3>

      {items.length === 0 ? (
        <p className="text-gray-700 dark:text-gray-300">No items in cart.</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li
              key={item.productId}
              className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl shadow-md p-4 space-y-2 border border-gray-200 dark:border-gray-700"
            >
              <p className="font-semibold">{item.name}</p>
              <p className="text-sm text-gray-700 dark:text-gray-300">Price: ${item.price}</p>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(event) =>
                    dispatch(
                      updateQuantity({
                        productId: item.productId,
                        quantity: Number(event.target.value),
                      }),
                    )
                  }
                  className="border p-2 w-full bg-white dark:bg-gray-700 text-black dark:text-white border-gray-300 dark:border-gray-600 placeholder-gray-500 dark:placeholder-gray-400 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <Button
                  className="whitespace-nowrap"
                  onClick={() => dispatch(removeFromCart(item.productId))}
                >
                  Remove
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <p className="font-semibold text-gray-800 dark:text-white">Total: ${totalPrice.toFixed(2)}</p>
      <Button className="w-full" onClick={onCheckout} disabled={checkingOut || items.length === 0}>
        {checkingOut ? 'Checking out...' : 'Checkout'}
      </Button>
    </section>
  );
}
