import { Navbar } from '../components/Navbar';
import { Cart } from '../components/Cart';
import { ProductsPage } from './ProductsPage';
import { useAppSelector } from '../hooks/redux';

export function Dashboard() {
  const role = useAppSelector((state) => state.auth.user?.role ?? 'user');

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <Navbar />
      <div className="p-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-md rounded-xl p-1 border border-gray-200 dark:border-gray-700">
          <ProductsPage />
        </div>
        <div className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-md rounded-xl p-6 border border-gray-200 dark:border-gray-700">
          {role === 'user' ? (
            <Cart />
          ) : (
            <p className="text-sm text-gray-700 dark:text-gray-300">Cart and checkout are available for user role.</p>
          )}
        </div>
      </div>
    </div>
  );
}
