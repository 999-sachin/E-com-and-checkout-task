import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const { items } = useCart();
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <nav className="bg-gray-600 shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-14 sm:h-16">
          <Link to="/" className="text-xl sm:text-2xl font-bold text-white">
            🛍️ <span className="hidden sm:inline">E-COM</span>
          </Link>
          
          <div className="flex items-center space-x-4 sm:space-x-6">
            <Link
              to="/"
              className="text-sm sm:text-base text-white hover:text-green-600 font-medium"
            >
              Products
            </Link>
            <Link
              to="/cart"
              className="relative text-sm sm:text-base text-white hover:text-green-600 font-medium"
            >
              Cart
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                  {itemCount > 99 ? '99+' : itemCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

