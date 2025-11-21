import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import PageLayout from '@/components/PageLayout';
import SEO from '@/components/SEO';
import apiService from '@/services/api';

interface Category {
  id: string;
  name: string;
  description: string;
  image: string;
  productCount: number;
  status: string;
}

const Categories = () => {
  const [featuredCategories, setFeaturedCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(8); // Show 8 categories per page (2 rows of 4)

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  // Handle items per page change
  const handleItemsPerPageChange = (newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage);
    setCurrentPage(1); // Reset to first page when changing items per page
  };

  // Fetch categories using the same approach as home page
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const categoriesResponse = await apiService.getCategories();
        
        // Use full category objects with images
        const categories = categoriesResponse
          .filter((cat: any) => cat.name !== 'All');
        
        setFeaturedCategories(categories);
        console.log('Categories loaded:', categories);
      } catch (error) {
        console.error('Failed to fetch categories:', error);
        setFeaturedCategories([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  // Category images mapping
  const categoryImages: { [key: string]: string } = {
    'Shoes': '/img/shoes.jpg',
    'Bags': '/img/bags.jpg', 
    'Watches': '/img/watches.jpg',
    'Jewelry': '/img/jewelry.jpg',
    'Electronics': '/img/electronics.jpg',
    'Sunglasses': '/img/sunglasses.jpg',
    'Accessories': '/img/accessories.jpg',
    'Fashion': '/img/fashion.jpg'
  };

  return (
    <PageLayout>
      <SEO 
        title="Shop Categories - Browse by Category"
        description="Explore our featured product categories. Find exactly what you're looking for."
        keywords={['categories', 'bags', 'jewelry', 'watches', 'sunglasses', 'shoes', 'fashion', 'accessories']}
      />
      
      <div className="min-h-screen bg-white pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-8 sm:mb-12 lg:mb-16">
            <motion.h1 
              className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-gray-900 mb-4 sm:mb-6"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              Our Catalogue
            </motion.h1>
            <motion.p 
              className="text-base sm:text-lg lg:text-xl text-gray-600 max-w-2xl lg:max-w-3xl mx-auto px-4"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
            >
              Discover our curated collection of premium accessories
            </motion.p>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 xl:gap-8">
              {[...Array(6)].map((_, index) => (
                <div key={index} className="relative h-64 sm:h-80 lg:h-96 bg-gray-200 rounded-lg sm:rounded-xl lg:rounded-2xl animate-pulse overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                  <div className="absolute bottom-4 sm:bottom-6 lg:bottom-8 left-4 sm:left-6 lg:left-8 right-4 sm:right-6 lg:right-8">
                    <div className="h-4 sm:h-6 lg:h-8 bg-gray-300 rounded mb-2 sm:mb-3 lg:mb-4"></div>
                    <div className="h-6 sm:h-8 lg:h-12 bg-gray-300 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Categories Grid */}
          {!loading && (
            featuredCategories.length === 0 ? (
              <div className="text-center py-20">
                <h3 className="text-2xl font-medium text-gray-900 mb-4">
                  No categories available
                </h3>
                <p className="text-gray-600 text-lg">
                  Featured categories will appear here once products are added.
                </p>
              </div>
            ) : (
              <>
                {/* Categories Count */}
                <div className="mb-4 sm:mb-6">
                  <p className="text-xs sm:text-sm text-gray-600">
                    Showing {Math.min((currentPage - 1) * itemsPerPage + 1, featuredCategories.length)}-{Math.min(currentPage * itemsPerPage, featuredCategories.length)} of {featuredCategories.length} categories
                  </p>
                </div>

                <motion.div
                  className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 xl:gap-8"
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  {featuredCategories
                    .slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
                    .map((category, index) => (
                  <motion.div key={category.id || category.name} variants={itemVariants}>
                    <Link to={`/products?category=${encodeURIComponent(category.name)}`}>
                      <div className="relative h-64 sm:h-80 lg:h-96 rounded-lg sm:rounded-xl lg:rounded-2xl overflow-hidden group cursor-pointer shadow-md sm:shadow-lg hover:shadow-xl sm:hover:shadow-2xl transition-all duration-500">
                        {/* Background Image */}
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
                            <div 
                              className="w-full h-full bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                              style={{
                                backgroundImage: `url(${categoryImages[category.name] || '/img/placeholder.jpg'})`
                              }}
                            />
                          )}
                        </div>
                        
                        {/* Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                        
                        {/* Content */}
                        <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4 lg:p-6 xl:p-8">
                          <motion.h3 
                            className="text-sm sm:text-lg lg:text-2xl xl:text-3xl font-bold text-white mb-2 sm:mb-3 lg:mb-4 tracking-wide leading-tight"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 + index * 0.1 }}
                          >
                            {category.name.toUpperCase()}
                          </motion.h3>
                          
                          <motion.button
                            className="bg-white text-black px-3 sm:px-4 lg:px-6 xl:px-8 py-1.5 sm:py-2 lg:py-3 rounded-full font-semibold text-xs sm:text-sm tracking-wide hover:bg-gray-100 transition-all duration-300 flex items-center gap-1 sm:gap-2 group-hover:gap-2 sm:group-hover:gap-4"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 + index * 0.1 }}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                          >
                            <span className="hidden sm:inline">SHOP NOW</span>
                            <span className="sm:hidden">SHOP</span>
                            <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 transition-transform duration-300" />
                          </motion.button>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
                </motion.div>

                {/* Pagination and Controls */}
                {Math.ceil(featuredCategories.length / itemsPerPage) > 1 && (
                  <div className="mt-6 sm:mt-8 lg:mt-12">
                    {/* Pagination Controls - Centered */}
                    <div className="flex justify-center items-center gap-1 sm:gap-2 mb-4">
                      {/* Previous Button */}
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="px-3 sm:px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        <span className="hidden sm:inline">Previous</span>
                        <span className="sm:hidden">Prev</span>
                      </button>

                      {/* Page Numbers */}
                      {Array.from({ length: Math.ceil(featuredCategories.length / itemsPerPage) }, (_, i) => i + 1).map(page => (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`px-3 sm:px-4 py-2 text-sm font-medium rounded-md min-w-[40px] transition-colors ${
                            currentPage === page
                              ? 'text-white bg-teal-600 border border-teal-600'
                              : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {page}
                        </button>
                      ))}

                      {/* Next Button */}
                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, Math.ceil(featuredCategories.length / itemsPerPage)))}
                        disabled={currentPage === Math.ceil(featuredCategories.length / itemsPerPage)}
                        className="px-3 sm:px-4 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                      >
                        <span className="hidden sm:inline">Next</span>
                        <span className="sm:hidden">Next</span>
                      </button>
                    </div>

                    {/* Items Per Page Selector - Centered */}
                    <div className="flex justify-center items-center gap-2 text-sm">
                      <span className="text-gray-600">Show:</span>
                      <select
                        value={itemsPerPage}
                        onChange={(e) => handleItemsPerPageChange(Number(e.target.value))}
                        className="px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent bg-white"
                      >
                        <option value={8}>8</option>
                        <option value={12}>12</option>
                        <option value={16}>16</option>
                        <option value={20}>20</option>
                      </select>
                      <span className="text-gray-600">per page</span>
                    </div>

                    {/* Page Info - Centered */}
                    <div className="flex justify-center mt-4">
                      <span className="text-sm text-gray-700">
                        Page {currentPage} of {Math.ceil(featuredCategories.length / itemsPerPage)}
                      </span>
                    </div>
                  </div>
                )}
              </>
            )
          )}
        </div>
      </div>
    </PageLayout>
  );
};

export default Categories;
