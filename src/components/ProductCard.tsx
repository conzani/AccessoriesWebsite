import { ShoppingCart, Eye } from 'lucide-react';
import { Product } from '@/context/CartContext';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useState } from 'react';

interface ProductCardProps {
  product: Product;
}

const ProductCard = ({ product }: ProductCardProps) => {
  const { addToCart } = useCart();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
  };

  const handleImageLoad = () => {
    setImageLoaded(true);
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    setImageError(true);
    const target = e.target as HTMLImageElement;
    target.src = '/placeholder.svg';
  };

  const stockStatus = product.stock <= 3 ? 'low' : product.stock > 0 ? 'in-stock' : 'out-of-stock';

  return (
    <motion.div 
      className="compact-card bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden group hover:shadow-md transition-all duration-300"
      whileHover={{ y: -2 }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Link to={`/product/${product.id}`} className="block">
        <div className="product-image-container">
          {/* Loading skeleton */}
          {!imageLoaded && !imageError && (
            <div className="absolute inset-0 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 animate-pulse" />
          )}
          
          <img 
            src={product.image || '/placeholder.svg'} 
            alt={product.name}
            className={`product-image group-hover:scale-105 transition-all duration-300 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            }`}
            onLoad={handleImageLoad}
            onError={handleImageError}
            loading="lazy"
            data-loaded={imageLoaded}
          />
          
          <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity duration-300" />
          
          {/* Stock badge - Smaller and more compact */}
          {stockStatus === 'low' && (
            <div className="absolute top-1 left-1 bg-yellow-500 text-white px-1 py-0.5 rounded text-[8px] sm:text-[9px]">
              <span className="hidden sm:inline">{product.stock} left</span>
              <span className="sm:hidden">{product.stock}</span>
            </div>
          )}
          {stockStatus === 'out-of-stock' && (
            <div className="absolute top-1 left-1 bg-red-500 text-white px-1 py-0.5 rounded text-[8px] sm:text-[9px]">
              <span className="hidden sm:inline">Out</span>
              <span className="sm:hidden">×</span>
            </div>
          )}
          
          {/* Quick view button - hidden on mobile and small screens for space */}
          <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hidden lg:block">
            <Button size="sm" variant="secondary" className="p-1 h-6 w-6">
              <Eye className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </Link>
      
      <div className="p-1.5 sm:p-2 lg:p-3">
        <Link to={`/product/${product.id}`}>
          <h3 className="font-medium text-gray-900 mb-1.5 hover:text-gray-700 transition-colors text-xs sm:text-sm line-clamp-2 leading-tight">
            {product.name}
          </h3>
        </Link>
        
        <div className="flex flex-col gap-1 sm:gap-1.5">
          <div className="flex flex-col">
            <span className="text-xs sm:text-sm lg:text-base font-semibold text-gray-900">
              MK {product.price.toLocaleString()}
            </span>
            <span className="text-xs text-gray-500 hidden lg:block">
              {product.category}
            </span>
          </div>
          
          <Button 
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            size="sm"
            className="flex items-center justify-center gap-1 w-full text-xs py-1 sm:py-1.5 h-7 sm:h-8"
          >
            <ShoppingCart className="h-3 w-3" />
            <span className="hidden sm:inline">Add</span>
            <span className="sm:hidden">+</span>
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;