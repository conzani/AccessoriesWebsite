
import PageLayout from '@/components/PageLayout';
import SEO from '@/components/SEO';
import ProductCard from '@/components/ProductCard';
import WhatsAppButton from '@/components/WhatsAppButton';
import { Product } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { ArrowRight, Star, Truck, Shield, HeartHandshake, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import apiService from '@/services/api';

const Index = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const [featuredError, setFeaturedError] = useState<string | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState<string | null>(null);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [galleryLoading, setGalleryLoading] = useState(true);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  // Fallback images and alt texts
  const fallbackImages = [
    { src: "/img/bags.jpg", alt: "Premium Bags" },
    { src: "/img/shoes.jpg", alt: "Fashion Shoes" },
    { src: "/img/whatches.jpg", alt: "Elegant Watches" },
    { src: "/img/glasses.jpg", alt: "Designer Glasses" },
    { src: "/img/suits.jpg", alt: "Business Suits" },
    { src: "/img/phone.jpg", alt: "Latest Phones" }
  ];

  // Get image source and alt text for each position
  const getImageData = (index: number) => {
    // If still loading, return empty to show loading state
    if (galleryLoading) {
      return { src: '', alt: 'Loading...' };
    }
    
    // If gallery images are available, use them
    if (galleryImages.length > index && galleryImages[index]) {
      return {
        src: galleryImages[index],
        alt: `Gallery Image ${index + 1}`
      };
    }
    
    // Only use fallback after loading is complete and no gallery images
    return fallbackImages[index] || { src: "/img/bags.jpg", alt: "Accessories" };
  };

  // Preload images to prevent flash
  const preloadImages = (imageUrls: string[]) => {
    return Promise.all(
      imageUrls.map((url) => {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = resolve;
          img.onerror = resolve; // Continue even if image fails to load
          img.src = url;
        });
      })
    );
  };

  // Fetch gallery images from shop info
  const fetchGalleryImages = async () => {
    try {
      setGalleryLoading(true);
      const response = await apiService.getShopInfo();
      
      if (response.success && response.data && response.data.galleryImages) {
        // Filter out empty images and take only the first 6
        const validImages = response.data.galleryImages
          .filter((img: string) => img && img.trim() !== '')
          .slice(0, 6);
        
        // Preload images before setting them
        if (validImages.length > 0) {
          await preloadImages(validImages);
        }
        
        setGalleryImages(validImages);
      }
    } catch (error) {
      console.log('Gallery images not available, using fallback images');
      // Use fallback images if gallery is not available
      setGalleryImages([]);
    } finally {
      setGalleryLoading(false);
    }
  };

  // Fetch featured products and categories independently
  useEffect(() => {
    const fetchFeaturedProducts = async () => {
      try {
        setFeaturedLoading(true);
        setFeaturedError(null);
        
        const productsResponse = await apiService.getProducts();
        
        // Transform products
        const allProducts: Product[] = (productsResponse.products || productsResponse).map((product: any) => ({
          id: product.id,
          name: product.name,
          price: product.price || product.selling_price || product.final_selling_price || 0,
          image: product.image || '/placeholder.svg',
          category: product.category,
          description: product.description || '',
          stock: product.stock || 0,
          featured: product.featured || false
        }));
        
        // Filter for only featured products with stock
        const featuredProducts = allProducts.filter(product => 
          product.featured === true && product.stock > 0
        );
        
        // Show up to 8 featured products
        const displayProducts = featuredProducts.slice(0, 8);
        setFeaturedProducts(displayProducts);
        
        console.log('Featured products loaded:', displayProducts.length, 'out of', featuredProducts.length, 'featured products');
        console.log('Featured products:', displayProducts.map(p => `${p.name} (featured: ${p.featured}, stock: ${p.stock})`));
        
      } catch (error) {
        console.error('Failed to fetch featured products:', error);
        setFeaturedError('Failed to load featured products');
        setFeaturedProducts([]);
      } finally {
        setFeaturedLoading(false);
      }
    };

    const fetchCategories = async () => {
      try {
        setCategoriesLoading(true);
        setCategoriesError(null);
        
        // Fetch only featured categories for home page display
        const categoriesResponse = await apiService.getCategories({ status: 'Featured' });
        
        // Use featured category objects with images (exclude 'All' category)
        const filteredCategories = categoriesResponse.filter((cat: any) => cat.name !== 'All');
        setCategories(filteredCategories);
        
        console.log('Categories loaded:', categoriesResponse.length, 'categories');
        
      } catch (error) {
        console.error('Failed to fetch categories:', error);
        setCategoriesError('Failed to load categories');
        setCategories([]);
      } finally {
        setCategoriesLoading(false);
      }
    };

    // Fetch all data independently
    fetchFeaturedProducts();
    fetchCategories();
    fetchGalleryImages();
  }, []);

  return (
    <PageLayout>
      <SEO 
        title="Accessories - Find Your Style, Fast" 
        description="Discover premium bags, jewelry, watches, sunglasses, and shoes. Quality accessories with fast delivery across Malawi."
        keywords={['accessories', 'bags', 'jewelry', 'watches', 'sunglasses', 'shoes', 'fashion', 'Malawi']}
      />
      
      {/* Hero Section */}
      <section className="relative bg-gray-50 flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-8 w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <motion.div 
              className="text-left"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
            >
              <h1 className="text-5xl md:text-7xl font-bold mb-6 text-gray-900 leading-tight">
                Where Fashion
                <span className="block">Meets Freedom</span>
              </h1>
              
              <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-lg">
                Get ready to turn heads with accessories that speak louder than words
              </p>
              
              <motion.div 
                className="flex flex-col sm:flex-row gap-4"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
              >
                <Link to="/products">
                  <motion.div
                    whileHover={{ 
                      scale: 1.05,
                      boxShadow: "0 10px 25px rgba(0,0,0,0.1)"
                    }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                  >
                    <Button size="lg" className="px-8 py-3 rounded-full group relative overflow-hidden">
                      <motion.span
                        className="relative z-10 flex items-center"
                        initial={{ x: 0 }}
                        whileHover={{ x: 2 }}
                        transition={{ type: "spring", stiffness: 400, damping: 17 }}
                      >
                        New collections
                        <motion.div
                          className="ml-2"
                          initial={{ x: 0 }}
                          whileHover={{ x: 4 }}
                          transition={{ type: "spring", stiffness: 400, damping: 17 }}
                        >
                          <ArrowRight className="h-5 w-5" />
                        </motion.div>
                      </motion.span>
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-teal-600 to-teal-700 opacity-0"
                        whileHover={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
                      />
                    </Button>
                  </motion.div>
                </Link>
              </motion.div>
            </motion.div>

            {/* Right Product Slider - Optimized */}
            <motion.div 
              className="relative"
              initial={{ opacity: 0, x: 30 }}
              animate={{ 
                opacity: 1, 
                x: 0,
                y: [0, -10, 0]
              }}
              transition={{ 
                opacity: { duration: 0.8, delay: 0.2 },
                x: { duration: 0.8, delay: 0.2 },
                y: { 
                  duration: 4, 
                  repeat: Infinity, 
                  ease: "easeInOut",
                  delay: 1
                }
              }}
            >
              <div className="grid grid-cols-3 gap-4 h-[600px]">
                {/* Column 1 */}
                <motion.div 
                  className="space-y-4"
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.3 }}
                >
                  <motion.div 
                    className="bg-gray-200 rounded-2xl overflow-hidden shadow-lg h-48 relative cursor-pointer"
                    whileHover={{ 
                      scale: 1.05,
                      rotateY: 5,
                      boxShadow: "0 20px 40px rgba(0,0,0,0.15)"
                    }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-200 via-gray-100 to-gray-200 animate-pulse" />
                    {getImageData(0).src && (
                      <motion.img 
                        src={getImageData(0).src} 
                        alt={getImageData(0).alt} 
                        className="w-full h-full object-cover absolute inset-0 opacity-0 transition-opacity duration-500"
                        loading="eager"
                        whileHover={{ scale: 1.1 }}
                        transition={{ duration: 0.3 }}
                        onLoad={(e) => {
                          e.currentTarget.style.opacity = '1';
                          e.currentTarget.previousElementSibling?.remove();
                        }}
                      />
                    )}
                  </motion.div>
                  <motion.div 
                    className="bg-gray-200 rounded-2xl overflow-hidden shadow-lg h-64 relative cursor-pointer"
                    whileHover={{ 
                      scale: 1.05,
                      rotateY: -5,
                      boxShadow: "0 20px 40px rgba(0,0,0,0.15)"
                    }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-200 via-gray-100 to-gray-200 animate-pulse" />
                    {getImageData(1).src && (
                      <motion.img 
                        src={getImageData(1).src} 
                        alt={getImageData(1).alt} 
                        className="w-full h-full object-cover absolute inset-0 opacity-0 transition-opacity duration-500"
                        loading="lazy"
                        whileHover={{ scale: 1.1 }}
                        transition={{ duration: 0.3 }}
                        onLoad={(e) => {
                          e.currentTarget.style.opacity = '1';
                          e.currentTarget.previousElementSibling?.remove();
                        }}
                      />
                    )}
                  </motion.div>
                </motion.div>

                {/* Column 2 */}
                <motion.div 
                  className="space-y-4 mt-8"
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.5 }}
                >
                  <motion.div 
                    className="bg-gray-200 rounded-2xl overflow-hidden shadow-lg h-56 relative cursor-pointer"
                    whileHover={{ 
                      scale: 1.05,
                      rotateY: 8,
                      boxShadow: "0 20px 40px rgba(0,0,0,0.15)"
                    }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-200 via-gray-100 to-gray-200 animate-pulse" />
                    {getImageData(2).src && (
                      <motion.img 
                        src={getImageData(2).src} 
                        alt={getImageData(2).alt} 
                        className="w-full h-full object-cover absolute inset-0 opacity-0 transition-opacity duration-500"
                        loading="lazy"
                        whileHover={{ scale: 1.1 }}
                        transition={{ duration: 0.3 }}
                        onLoad={(e) => {
                          e.currentTarget.style.opacity = '1';
                          e.currentTarget.previousElementSibling?.remove();
                        }}
                      />
                    )}
                  </motion.div>
                  <motion.div 
                    className="bg-gray-200 rounded-2xl overflow-hidden shadow-lg h-48 relative cursor-pointer"
                    whileHover={{ 
                      scale: 1.05,
                      rotateY: -8,
                      boxShadow: "0 20px 40px rgba(0,0,0,0.15)"
                    }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-200 via-gray-100 to-gray-200 animate-pulse" />
                    {getImageData(3).src && (
                      <motion.img 
                        src={getImageData(3).src} 
                        alt={getImageData(3).alt} 
                        className="w-full h-full object-cover absolute inset-0 opacity-0 transition-opacity duration-500"
                        loading="lazy"
                        whileHover={{ scale: 1.1 }}
                        transition={{ duration: 0.3 }}
                        onLoad={(e) => {
                          e.currentTarget.style.opacity = '1';
                          e.currentTarget.previousElementSibling?.remove();
                        }}
                      />
                    )}
                  </motion.div>
                </motion.div>

                {/* Column 3 */}
                <motion.div 
                  className="space-y-4"
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.7 }}
                >
                  <motion.div 
                    className="bg-gray-200 rounded-2xl overflow-hidden shadow-lg h-52 relative cursor-pointer"
                    whileHover={{ 
                      scale: 1.05,
                      rotateY: 10,
                      boxShadow: "0 20px 40px rgba(0,0,0,0.15)"
                    }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-200 via-gray-100 to-gray-200 animate-pulse" />
                    {getImageData(4).src && (
                      <motion.img 
                        src={getImageData(4).src} 
                        alt={getImageData(4).alt} 
                        className="w-full h-full object-cover absolute inset-0 opacity-0 transition-opacity duration-500"
                        loading="lazy"
                        whileHover={{ scale: 1.1 }}
                        transition={{ duration: 0.3 }}
                        onLoad={(e) => {
                          e.currentTarget.style.opacity = '1';
                          e.currentTarget.previousElementSibling?.remove();
                        }}
                      />
                    )}
                  </motion.div>
                  <motion.div 
                    className="bg-gray-200 rounded-2xl overflow-hidden shadow-lg h-44 relative cursor-pointer"
                    whileHover={{ 
                      scale: 1.05,
                      rotateY: -10,
                      boxShadow: "0 20px 40px rgba(0,0,0,0.15)"
                    }}
                    transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-gray-200 via-gray-100 to-gray-200 animate-pulse" />
                    {getImageData(5).src && (
                      <motion.img 
                        src={getImageData(5).src} 
                        alt={getImageData(5).alt} 
                        className="w-full h-full object-cover absolute inset-0 opacity-0 transition-opacity duration-500"
                        loading="lazy"
                        whileHover={{ scale: 1.1 }}
                        transition={{ duration: 0.3 }}
                        onLoad={(e) => {
                          e.currentTarget.style.opacity = '1';
                          e.currentTarget.previousElementSibling?.remove();
                        }}
                      />
                    )}
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section Separator */}
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200"></div>
        </div>
        <div className="relative flex justify-center">
          <div className="bg-gray-50 px-8 py-4">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
              <div className="w-2 h-2 bg-teal-400 rounded-full"></div>
              <div className="w-2 h-2 bg-teal-300 rounded-full"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Featured Products */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Products</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Our most popular accessories, loved by customers across Malawi
            </p>
          </motion.div>

          {/* Loading State - Skeleton Wireframes */}
          {featuredLoading && (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
              {[...Array(4)].map((_, index) => (
                <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden animate-pulse">
                  {/* Image Skeleton */}
                  <div className="aspect-square bg-gray-200"></div>
                  
                  {/* Content Skeleton */}
                  <div className="p-4">
                    {/* Title Skeleton */}
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    
                    {/* Description Skeleton */}
                    <div className="space-y-2 mb-3">
                      <div className="h-3 bg-gray-200 rounded w-full"></div>
                      <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                    </div>
                    
                    {/* Price and Button Skeleton */}
                    <div className="flex items-center justify-between">
                      <div className="space-y-1">
                        <div className="h-5 bg-gray-200 rounded w-20"></div>
                        <div className="h-3 bg-gray-200 rounded w-16"></div>
                      </div>
                      <div className="h-8 bg-gray-200 rounded w-24"></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Error State */}
          {featuredError && (
            <div className="text-center py-12">
              <p className="text-red-600 mb-4">{featuredError}</p>
              <Button onClick={() => window.location.reload()} variant="outline">
                Try Again
              </Button>
            </div>
          )}

          {/* No Featured Products */}
          {!featuredLoading && !featuredError && featuredProducts.length === 0 && (
            <div className="text-center py-12">
              <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Featured Products Yet</h3>
              <p className="text-gray-600 mb-6">
                Featured products will appear here once they are marked as featured in the admin panel.
              </p>
              <Link to="/products">
                <Button>Browse All Products</Button>
              </Link>
            </div>
          )}

          {/* Featured Products Grid */}
          {!featuredLoading && !featuredError && featuredProducts.length > 0 && (
            <motion.div 
              className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {featuredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </motion.div>
          )}

          <div className="text-center">
            <Link to="/products">
              <Button size="lg" variant="outline">
                View All Products
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Shop by Category</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Discover our curated collection of premium accessories, electronics, and lifestyle products
            </p>
          </motion.div>

          {/* Categories Loading State */}
          {categoriesLoading && (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {[...Array(4)].map((_, index) => (
                <div key={index} className="relative overflow-hidden rounded-lg bg-gray-200 h-80 animate-pulse">
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-300 to-transparent"></div>
                  <div className="absolute bottom-6 left-6">
                    <div className="w-32 h-8 bg-gray-400 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Categories Error State */}
          {categoriesError && !categoriesLoading && (
            <div className="text-center py-12">
              <p className="text-red-600 mb-4">{categoriesError}</p>
              <button 
                onClick={() => window.location.reload()} 
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          )}

          {/* Categories Content */}
          {!categoriesLoading && !categoriesError && (
            <motion.div 
              className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6"
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
            >
              {categories.filter(cat => cat.name !== 'All').slice(0, 4).map((category) => (
                <motion.div key={category.id || category.name} variants={itemVariants}>
                  <Link 
                    to={`/products?category=${category.name}`}
                    className="group block"
                  >
                    <div className="relative overflow-hidden rounded-lg h-80 transform transition-all duration-500 hover:scale-105 hover:shadow-2xl">
                      {/* Category Image Background */}
                      <div className="absolute inset-0 bg-gray-200">
                        {category.image ? (
                          <img 
                            src={category.image} 
                            alt={category.name}
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                            onError={(e) => {
                              console.error(`Failed to load category image: ${category.image}`);
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-gray-300 to-gray-400"></div>
                        )}
                      </div>
                      
                      {/* Dark Overlay */}
                      <div className="absolute inset-0 bg-black bg-opacity-40 transition-opacity duration-300 group-hover:bg-opacity-50"></div>
                      
                      {/* Category Title */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <h3 className="text-white font-bold text-2xl md:text-3xl tracking-wider uppercase">
                            {category.name.toUpperCase()}
                          </h3>
                        </div>
                      </div>
                      
                      {/* Hover Effect Border */}
                      <div className="absolute inset-0 border-2 border-transparent group-hover:border-white transition-all duration-300 opacity-0 group-hover:opacity-100"></div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* View All Categories Link */}
          {!categoriesLoading && !categoriesError && categories.length > 4 && (
            <div className="text-center mt-12">
              <Link to="/categories">
                <Button size="lg" variant="outline" className="group">
                  View All Categories
                  <ArrowRight className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* WhatsApp Floating Button */}
      <WhatsAppButton variant="floating" />
    </PageLayout>
  );
};

export default Index;
