import { Link, useNavigate } from 'react-router-dom';
import { logout } from '../features/auth/authSlice';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { ThemeToggle } from './ThemeToggle';

export function Navbar() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);
  const cartCount = useAppSelector((state) => state.cart.items.length);

  const onLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <nav className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100">
      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Inventory System</h1>
        <Link to="/dashboard" className="underline text-blue-600 dark:text-blue-400">
          Dashboard
        </Link>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-200">Cart ({cartCount})</span>
        <span className="text-sm text-gray-700 dark:text-gray-200">{user?.email} ({user?.role})</span>
        <ThemeToggle />
        <button
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg"
          onClick={onLogout}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}
