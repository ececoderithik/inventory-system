import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { addProduct, getProducts } from '../features/products/productsSlice';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import type { SortOption } from '../types/product';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Loader } from '../components/Loader';
import { ProductCard } from '../components/ProductCard';

export function ProductsPage() {
  const dispatch = useAppDispatch();
  const { data, loading, error, responseTime, createLoading, createError } = useAppSelector(
    (state) => state.products,
  );
  const role = useAppSelector((state) => state.auth.user?.role ?? 'user');
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [name, setName] = useState('');
  const [sort, setSort] = useState<SortOption>('-createdAt');
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('0');
  const [newStock, setNewStock] = useState('0');

  useEffect(() => {
    dispatch(getProducts({ page, limit, name, sort }));
  }, [dispatch, limit, name, page, sort]);

  const onSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
    setName(event.target.value);
    setPage(1);
  };

  const onSortChange = (event: ChangeEvent<HTMLSelectElement>) => {
    setSort(event.target.value as SortOption);
    setPage(1);
  };

  const onCreateProduct = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    dispatch(
      addProduct({
        name: newName,
        price: Number(newPrice),
        stock: Number(newStock),
      }),
    );
  };

  return (
    <section className="p-6 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-xl">
      <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Products</h2>
      <div className="flex gap-2 mb-4">
        <Input
          type="text"
          placeholder="Search by name"
          value={name}
          onChange={onSearchChange}
        />
        <select
          className="border p-2 w-full bg-white dark:bg-gray-700 text-black dark:text-white border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={sort}
          onChange={onSortChange}
        >
          <option value="price">price</option>
          <option value="-price">-price</option>
          <option value="createdAt">createdAt</option>
          <option value="-createdAt">-createdAt</option>
        </select>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <Button
          className="px-3 py-2"
          onClick={() => setPage((current) => Math.max(1, current - 1))}
          disabled={page === 1}
        >
          Prev
        </Button>
        <span className="text-gray-700 dark:text-gray-300"> Page: {page} </span>
        <Button className="px-3 py-2" onClick={() => setPage((current) => current + 1)}>
          Next
        </Button>
      </div>

      {loading && <Loader />}
      {error && <p className="text-red-500">Error: {error}</p>}
      {responseTime !== null && <p className="text-sm text-gray-700 dark:text-gray-300">Response time: {responseTime}ms</p>}

      <ul className="grid grid-cols-2 gap-4">
        {data.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </ul>

      {role === 'admin' && (
        <form onSubmit={onCreateProduct} className="mt-6 space-y-3">
          <h3 className="text-2xl font-bold text-gray-800 dark:text-white">Create Product (admin only)</h3>
          <Input
            type="text"
            placeholder="Name"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            required
          />
          <Input
            type="number"
            placeholder="Price"
            min={0}
            value={newPrice}
            onChange={(event) => setNewPrice(event.target.value)}
            required
          />
          <Input
            type="number"
            placeholder="Stock"
            min={0}
            value={newStock}
            onChange={(event) => setNewStock(event.target.value)}
            required
          />
          <Button type="submit" disabled={createLoading} className="w-full md:w-auto">
            {createLoading ? 'Creating...' : 'Create Product'}
          </Button>
          {createError && <p className="text-red-500">Error: {createError}</p>}
        </form>
      )}
    </section>
  );
}

