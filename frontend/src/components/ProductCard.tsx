import type { Product } from '../types/product';
import { addToCart } from '../features/cart/cartSlice';
import { useAppDispatch } from '../hooks/redux';
import { Button } from './Button';

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  const dispatch = useAppDispatch();

  return (
    <li className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-md rounded-xl p-4 border border-gray-200 dark:border-gray-700">
      <p className="font-semibold text-gray-800 dark:text-white">{product.name}</p>
      <p className="text-gray-700 dark:text-gray-200">Price: ${product.price}</p>
      <p className="text-gray-700 dark:text-gray-200">Stock: {product.stock}</p>
      <Button
        className="mt-3 w-full"
        onClick={() =>
          dispatch(
            addToCart({
              productId: product._id,
              name: product.name,
              price: product.price,
            }),
          )
        }
      >
        Add to Cart
      </Button>
    </li>
  );
}
