import { ShoppingCart } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';

interface CartIconProps {
  isScrolled: boolean;
}

const CartIcon = ({ isScrolled }: CartIconProps) => {
  const { getTotalItems } = useCart();
  const totalItems = getTotalItems();

  return (
    <Link to="/cart">
      <Button 
        variant="ghost" 
        size="icon"
        className={`relative ${isScrolled ? 'text-gray-700 hover:text-gray-900' : 'text-gray-100 hover:text-white hover:bg-gray-800'}`}
      >
        <ShoppingCart className="h-5 w-5" />
        {totalItems > 0 && (
          <motion.span 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium"
          >
            {totalItems > 99 ? '99+' : totalItems}
          </motion.span>
        )}
      </Button>
    </Link>
  );
};

export default CartIcon;