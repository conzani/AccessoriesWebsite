import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, SlidersHorizontal, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import PageLayout from '@/components/PageLayout';
import ProductCard from '@/components/ProductCard';
import Pagination from '@/components/Pagination';
import SEO from '@/components/SEO';
import { Product } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { motion } from 'framer-motion';
import apiService from '@/services/api';

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [priceRange, setPriceRange] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(6);
  
  // Carousel state
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState(false);
  
  // API state
  const [categories, setCategories] = useState(['All']);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState(null);
  
  // Products API state
  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState(null);

  // Fetch categories from API
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setCategoriesLoading(true);
        setCategoriesError(null);
        const response = await apiService.getCategories();
        
        // Extract category names from the API response
        const categoryNames = response.map(category => category.name);
        
        // Add "All" option at the beginning
        setCategories(['All', ...categoryNames]);
      } catch (error) {
        console.error('Failed to fetch categories:', error);
        setCategoriesError(error.message);
        // Keep only "All" if API fails - no hardcoded categories
        setCategories(['All']);
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Handle URL parameters for category selection
  useEffect(() => {
    const categoryFromUrl = searchParams.get('category');
    if (categoryFromUrl && categories.length > 1) { // Wait for categories to load
      // Check if the category from URL exists in our categories list
      const decodedCategory = decodeURIComponent(categoryFromUrl);
      if (categories.includes(decodedCategory)) {
        setSelectedCategory(decodedCategory);
        setCurrentPage(1); // Reset to first page when category changes
      }
    }
  }, [searchParams, categories]);

  // Fetch products from API
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setProductsLoading(true);
        setProductsError(null);
        const response = await apiService.getProducts();
        
        // Transform API response to match Product interface
        const transformedProducts: Product[] = (response.products || response).map((product: any) => ({
          id: product.id,
          name: product.name,
          price: product.selling_price_mwk || 0, // Use the final selling price directly
          image: product.image || '/img/placeholder.jpg',
          category: product.category,
          description: product.description || '',
          stock: product.stock || 0,
          featured: product.featured || false
        }));
        
        setProducts(transformedProducts);
      } catch (error) {
        console.error('Failed to fetch products:', error);
        setProductsError(error.message);
        // Keep empty array if API fails - no hardcoded products
        setProducts([]);
      } finally {
        setProductsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Auto-slide carousel with smooth timing
  useEffect(() => {
    if (!isCarouselPaused && products.length > 0) {
      const featuredProducts = products.filter(product => 
        product.featured === true && product.stock > 0
      );
      
      if (featuredProducts.length > 1) {
        const interval = setInterval(() => {
          setCarouselIndex((prev) => (prev + 1) % featuredProducts.length);
        }, 4000); // Change slide every 4 seconds for better viewing
        
        return () => clearInterval(interval);
      }
    }
  }, [isCarouselPaused, products]);

  // Get all filtered products (without pagination)
  const allFilteredProducts = useMemo(() => {
    let filtered = [...products];

    // Filter out out-of-stock products (website only - customers shouldn't see them)
    filtered = filtered.filter(product => {
      const stockQuantity = Number(product.stock_quantity) || Number(product.stock) || 0;
      return stockQuantity > 0;
    });

    // Filter by category
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(product => product.category === selectedCategory);
    }

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(product =>
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Filter by price range
    if (priceRange !== 'all') {
      switch (priceRange) {
        case 'under-30k':
          filtered = filtered.filter(product => product.price < 30000);
          break;
        case '30k-50k':
          filtered = filtered.filter(product => product.price >= 30000 && product.price <= 50000);
          break;
        case 'over-50k':
          filtered = filtered.filter(product => product.price > 50000);
          break;
      }
    }

    // Sort products
    switch (sortBy) {
      case 'price-low':
        filtered.sort((a, b) => a.price - b.price);
        break;
      case 'price-high':
        filtered.sort((a, b) => b.price - a.price);
        break;
      case 'name':
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'stock':
        filtered.sort((a, b) => b.stock - a.stock);
        break;
    }

    return filtered;
  }, [products, selectedCategory, searchQuery, sortBy, priceRange]);

  // Calculate pagination values
  const totalPages = Math.ceil(allFilteredProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  
  // Get current page products
  const filteredProducts = useMemo(() => {
    return allFilteredProducts.slice(startIndex, endIndex);
  }, [allFilteredProducts, startIndex, endIndex]);

  // Pagination handlers
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Scroll to top of products section
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1); // Reset to first page
  };

  // Reset pagination when filters change
  const resetPagination = () => {
    setCurrentPage(1);
  };

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, searchQuery, priceRange, sortBy]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  return (
    <PageLayout>
      <SEO 
        title="Shop Accessories - Premium Collection"
        description="Browse our premium collection of bags, jewelry, watches, sunglasses, and shoes. Find your perfect style with fast delivery."
        keywords={['accessories', 'bags', 'jewelry', 'watches', 'sunglasses', 'shoes', 'fashion']}
      />
      
      <div className="min-h-screen bg-gray-50 pt-24 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Our Premium Collection
            </h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Discover high-quality accessories that complement your style. From elegant bags to stunning jewelry, find everything you need.
            </p>
          </div>

          {/* Error Messages */}
          {categoriesError && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <div className="flex items-center">
                <div className="text-yellow-600 mr-3">⚠️</div>
                <div>
                  <h3 className="text-yellow-800 font-medium">Categories temporarily unavailable</h3>
                  <p className="text-yellow-600 text-sm mt-1">
                    Unable to connect to the server. Please ensure the system-api is running on port 3000.
                  </p>
                </div>
              </div>
            </div>
          )}

          {productsError && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-center">
                <div className="text-red-600 mr-3">❌</div>
                <div>
                  <h3 className="text-red-800 font-medium">Products temporarily unavailable</h3>
                  <p className="text-red-600 text-sm mt-1">
                    Unable to load products from the server. Please ensure the system-api is running on port 3000.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Main Layout with Sidebar */}
          <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
            {/* Left Sidebar - Categories */}
            <div className="w-full lg:w-64 lg:flex-shrink-0">
              <div className="bg-white rounded-lg shadow-sm p-4 lg:p-6 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto" style={{ position: 'sticky', top: '6rem' }}>
                <h3 className="text-base lg:text-lg font-semibold text-gray-900 mb-3 lg:mb-4">Categories</h3>
                
                {/* Mobile Dropdown - Categories */}
                <div className="block lg:hidden mb-4">
                  {categoriesLoading ? (
                    <div className="h-10 bg-gray-200 rounded-md animate-pulse"></div>
                  ) : (
                    <Select value={selectedCategory} onValueChange={(value) => {
                      setSelectedCategory(value);
                      resetPagination();
                      // Update URL parameter
                      if (value === 'All') {
                        searchParams.delete('category');
                      } else {
                        searchParams.set('category', encodeURIComponent(value));
                      }
                      setSearchParams(searchParams);
                    }}>
                      <SelectTrigger className="w-full">
                        <Filter className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Select Category" />
                      </SelectTrigger>
                      <SelectContent className="max-h-60 overflow-y-auto">
                        {categories.map(category => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                {/* Desktop Grid - Categories */}
                <div className="hidden lg:block">
                  <div className="space-y-2">
                    {categoriesLoading ? (
                      // Loading skeleton for categories
                      Array.from({ length: 8 }).map((_, index) => (
                        <div
                          key={index}
                          className="h-10 bg-gray-200 rounded-md animate-pulse"
                        />
                      ))
                    ) : (
                      categories.map(category => (
                        <button
                          key={category}
                          onClick={() => {
                            setSelectedCategory(category);
                            resetPagination();
                            // Update URL parameter
                            if (category === 'All') {
                              searchParams.delete('category');
                            } else {
                              searchParams.set('category', encodeURIComponent(category));
                            }
                            setSearchParams(searchParams);
                          }}
                          className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                            selectedCategory === category
                              ? 'bg-gray-100 text-gray-900 font-medium'
                              : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                          }`}
                        >
                          {category}
                        </button>
                      ))
                    )}
                  </div>
                </div>

                {/* Price Filter */}
                <div className="mt-4 lg:mt-6 pt-4 lg:pt-6 border-t border-gray-200">
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Price Range</h4>
                  
                  {/* Mobile Dropdown - Price Range */}
                  <div className="block lg:hidden">
                    <Select value={priceRange} onValueChange={(value) => {
                      setPriceRange(value);
                      resetPagination();
                    }}>
                      <SelectTrigger className="w-full">
                        <SlidersHorizontal className="h-4 w-4 mr-2" />
                        <SelectValue placeholder="Select Price Range" />
                      </SelectTrigger>
                      <SelectContent>
                        {[
                          { value: 'all', label: 'All Prices' },
                          { value: 'under-30k', label: 'Under MK 30,000' },
                          { value: '30k-50k', label: 'MK 30,000 - 50,000' },
                          { value: 'over-50k', label: 'Over MK 50,000' }
                        ].map(option => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Desktop Grid - Price Range */}
                  <div className="hidden lg:block">
                    <div className="space-y-2">
                      {[
                        { value: 'all', label: 'All Prices' },
                        { value: 'under-30k', label: 'Under MK 30,000' },
                        { value: '30k-50k', label: 'MK 30,000 - 50,000' },
                        { value: 'over-50k', label: 'Over MK 50,000' }
                      ].map(option => (
                        <button
                          key={option.value}
                          onClick={() => {
                            setPriceRange(option.value);
                            resetPagination();
                          }}
                          className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                            priceRange === option.value
                              ? 'bg-gray-100 text-gray-900 font-medium'
                              : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                          }`}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Content Area */}
            <div className="flex-1 min-w-0">
              {/* Top Bar with Search and Sort */}
              <div className="bg-white rounded-lg shadow-sm p-3 lg:p-4 mb-4 lg:mb-6">
                <div className="flex flex-col gap-3 lg:gap-4">
                  {/* Search */}
                  <div className="relative w-full">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      placeholder="Search products..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        resetPagination();
                      }}
                      className="pl-10 text-sm"
                    />
                  </div>

                  {/* Sort */}
                  <Select value={sortBy} onValueChange={(value) => {
                    setSortBy(value);
                    resetPagination();
                  }}>
                    <SelectTrigger className="w-full lg:w-48">
                      <SlidersHorizontal className="h-4 w-4 mr-2" />
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="name">Name A-Z</SelectItem>
                      <SelectItem value="price-low">Price: Low to High</SelectItem>
                      <SelectItem value="price-high">Price: High to Low</SelectItem>
                      <SelectItem value="stock">Stock Level</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Results Count */}
              {!productsLoading && (
                <div className="mb-6">
                  <p className="text-gray-600">
                    Showing {startIndex + 1} to {Math.min(endIndex, allFilteredProducts.length)} of {allFilteredProducts.length} products
                    {allFilteredProducts.length !== products.length && (
                      <span className="text-gray-400"> (filtered from {products.length} total)</span>
                    )}
                  </p>
                </div>
              )}

              {/* Products Grid */}
              {productsLoading ? (
                // Loading skeleton for products - 3 per row on desktop
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6">
                  {Array.from({ length: 12 }).map((_, index) => (
                    <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden animate-pulse">
                      <div className="aspect-square bg-gray-200"></div>
                      <div className="p-2 sm:p-3 space-y-1 sm:space-y-2">
                        <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-2 bg-gray-200 rounded w-1/2 hidden sm:block"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <motion.div 
                  className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-3 sm:gap-4 lg:gap-6"
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  {filteredProducts.map(product => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </motion.div>
              )}

              {/* No Results */}
              {!productsLoading && allFilteredProducts.length === 0 && (
                <div className="text-center py-12">
                  <div className="text-gray-400 text-6xl mb-4">
                    {products.length === 0 ? '📦' : '🔍'}
                  </div>
                  <h3 className="text-xl font-medium text-gray-900 mb-2">
                    {products.length === 0 ? 'No products available' : 'No products found'}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {products.length === 0 
                      ? 'Products will appear here once they are added to the system.'
                      : 'Try adjusting your filters or search terms'
                    }
                  </p>
                  {products.length > 0 && (
                    <Button onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('All');
                      setPriceRange('all');
                      setSortBy('name');
                      resetPagination();
                      // Clear URL parameters
                      searchParams.delete('category');
                      setSearchParams(searchParams);
                    }}>
                      Clear all filters
                    </Button>
                  )}
                </div>
              )}

              {/* Pagination */}
              {!productsLoading && allFilteredProducts.length > 0 && (
                <Pagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  totalItems={allFilteredProducts.length}
                  itemsPerPage={itemsPerPage}
                  onPageChange={handlePageChange}
                  onItemsPerPageChange={handleItemsPerPageChange}
                />
              )}
            </div>
          </div>

          {/* Explore Our Recommendations Section */}
          <div className="mt-8 sm:mt-12 lg:mt-16 mb-6 sm:mb-8">
            <div className="text-center mb-4 sm:mb-6 lg:mb-8">
              <h2 className="text-lg sm:text-xl lg:text-2xl xl:text-3xl font-bold text-gray-900 mb-2 sm:mb-4">
                Explore Our Recommendations
              </h2>
              <p className="text-sm sm:text-base text-gray-600 max-w-xl lg:max-w-2xl mx-auto px-4">
                Discover our handpicked featured products that our customers love most
              </p>
            </div>

            {/* Featured Products Carousel */}
            <div className="relative overflow-hidden group">
              {(() => {
                // Filter for featured products with stock
                const featuredProducts = products.filter(product => 
                  product.featured === true && product.stock > 0
                );
                
                if (featuredProducts.length === 0) {
                  return (
                    <div className="text-center py-12">
                      <p className="text-gray-500">No featured products available</p>
                    </div>
                  );
                }
                
                // Use responsive design instead of window.innerWidth
                const isMobile = typeof window !== 'undefined' && window.innerWidth < 640;
                const cardWidth = isMobile ? 200 : 240; // Smaller responsive card width
                const visibleCards = isMobile ? 2 : Math.min(4, featuredProducts.length); // Show 2 cards on mobile, max 4 on desktop
                const containerWidth = visibleCards * cardWidth - (isMobile ? 8 : 16); // Smaller gap subtraction
                
                const nextSlide = () => {
                  setCarouselIndex((prev) => (prev + 1) % featuredProducts.length);
                };
                
                const prevSlide = () => {
                  setCarouselIndex((prev) => (prev - 1 + featuredProducts.length) % featuredProducts.length);
                };
                
                return (
                  <>
                    <div className="overflow-hidden mx-auto rounded-lg sm:rounded-xl max-w-xs sm:max-w-2xl lg:max-w-4xl xl:max-w-5xl">
                      <motion.div 
                        className="flex gap-2 sm:gap-3 lg:gap-4"
                        animate={{ 
                          x: `${-carouselIndex * (isMobile ? 50 : 25)}%`
                        }}
                        transition={{
                          duration: 0.6,
                          ease: [0.25, 0.46, 0.45, 0.94], // Custom cubic-bezier for smooth easing
                          type: "tween"
                        }}
                        onMouseEnter={() => setIsCarouselPaused(true)}
                        onMouseLeave={() => setIsCarouselPaused(false)}
                      >
                        {featuredProducts.map((product, index) => (
                          <motion.div 
                            key={product.id} 
                            className="flex-shrink-0 w-1/2 sm:w-48 lg:w-52 xl:w-56"
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ 
                              delay: index * 0.06,
                              duration: 0.3,
                              ease: "easeOut"
                            }}
                            whileHover={{ 
                              scale: 1.02,
                              transition: { duration: 0.2 }
                            }}
                          >
                            <ProductCard product={product} />
                          </motion.div>
                        ))}
                      </motion.div>
                    </div>
                    
                    {/* Navigation Buttons */}
                    {featuredProducts.length > 1 && (
                      <>
                        <motion.button
                          onClick={prevSlide}
                          className="absolute left-1 sm:left-2 top-1/2 -translate-y-1/2 bg-white/95 hover:bg-white shadow-lg rounded-full p-2 sm:p-3 opacity-0 group-hover:opacity-100 transition-all duration-300 z-10 backdrop-blur-sm border border-gray-200"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5 text-gray-700" />
                        </motion.button>
                        <motion.button
                          onClick={nextSlide}
                          className="absolute right-1 sm:right-2 top-1/2 -translate-y-1/2 bg-white/95 hover:bg-white shadow-lg rounded-full p-2 sm:p-3 opacity-0 group-hover:opacity-100 transition-all duration-300 z-10 backdrop-blur-sm border border-gray-200"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5 text-gray-700" />
                        </motion.button>
                      </>
                    )}
                    
                    {/* Dots Indicator - Hidden on mobile, visible on larger screens */}
                    {featuredProducts.length > 1 && (
                      <div className="hidden sm:flex justify-center mt-3 sm:mt-4 lg:mt-2 space-x-1 sm:space-x-2">
                        {featuredProducts.map((_, index) => (
                          <motion.button
                            key={index}
                            onClick={() => setCarouselIndex(index)}
                            className={`rounded-full transition-all duration-300 ${
                              index === carouselIndex 
                                ? 'w-6 h-2 md:w-8 md:h-2 bg-gradient-to-r from-blue-500 to-purple-600' 
                                : 'w-2 h-2 md:w-2 md:h-2 bg-gray-300 hover:bg-gray-400'
                            }`}
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          />
                        ))}
                      </div>
                    )}
                  </>
                );
              })()}
            </div>

            {/* Loading state for recommendations - Smaller cards */}
            {productsLoading && (
              <div className="flex gap-2 sm:gap-3 lg:gap-4 overflow-hidden">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="flex-shrink-0 w-1/2 sm:w-48 lg:w-52 xl:w-56">
                    <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden animate-pulse">
                      <div className="aspect-square bg-gray-200"></div>
                      <div className="p-2 sm:p-3 space-y-1 sm:space-y-2">
                        <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                        <div className="h-2 bg-gray-200 rounded w-full hidden sm:block"></div>
                        <div className="h-2 bg-gray-200 rounded w-2/3 hidden sm:block"></div>
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-2">
                          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                          <div className="h-5 bg-gray-200 rounded w-full sm:w-1/4"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PageLayout>
  );
};

export default Products;