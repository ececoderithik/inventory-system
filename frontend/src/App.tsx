import { useEffect } from 'react';
import Cookies from 'js-cookie';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Loader } from './components/Loader';
import { ProtectedRoute } from './components/ProtectedRoute';
import { restoreSession } from './features/auth/authSlice';
import { useAppDispatch, useAppSelector } from './hooks/redux';
import { Dashboard } from './pages/Dashboard';
import { Login } from './pages/Login';
import { Register } from './pages/Register';

function App() {
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector((state) => state.auth);

  useEffect(() => {
    const migrationFlag = Cookies.get('inventory-storage-migrated');
    if (!migrationFlag) {
      localStorage.clear();
      Cookies.set('inventory-storage-migrated', '1', { expires: 7 });
    }
  }, []);

  useEffect(() => {
    dispatch(restoreSession());
  }, [dispatch]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </div>
  );
}

export default App;
