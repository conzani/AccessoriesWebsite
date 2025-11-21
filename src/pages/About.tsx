
import { ArrowLeft, CheckCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from "framer-motion";
import { useEffect } from 'react';
import PageLayout from '@/components/PageLayout';
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";

const About = () => {
  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  
  return (
    <PageLayout>
      <section className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto">
          <div className="max-w-6xl mx-auto">
            <Link to="/" className="inline-flex items-center text-gray-500 hover:text-gray-700 mb-6 transition-colors">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Link>
            
            <motion.h1 
              initial={{ opacity: 0, y: -10 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ duration: 0.5 }} 
              className="text-4xl font-bold mb-6"
            >
              About Accessories Shop
            </motion.h1>
            
            <div className="prose prose-lg max-w-none">
              <motion.p 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                transition={{ duration: 0.5, delay: 0.2 }} 
                className="text-xl text-gray-600 mb-12"
              >
                Your premier destination for quality accessories in Blantyre, Malawi. We bring you the latest in fashion, electronics, and lifestyle products.
              </motion.p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
                <motion.div 
                  initial={{ opacity: 0, x: -20 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  transition={{ duration: 0.6 }}
                  className="space-y-6"
                >
                  <h2 className="text-3xl font-bold">Our Mission</h2>
                  <p className="text-gray-600">
                    To provide the people of Malawi with access to high-quality, stylish, and affordable accessories 
                    that enhance their lifestyle and express their personal style.
                  </p>
                  <p className="text-gray-600">
                    We believe everyone deserves to look and feel their best, which is why we carefully curate 
                    our collection to offer the perfect blend of fashion, functionality, and value.
                  </p>
                </motion.div>
                
                <motion.div
                  initial={{ opacity: 0, x: 20 }} 
                  animate={{ opacity: 1, x: 0 }} 
                  transition={{ duration: 0.6, delay: 0.2 }}
                  className="bg-gray-50 rounded-2xl p-8 border border-gray-100"
                >
                  <h3 className="text-2xl font-bold mb-4">What We Offer</h3>
                  <ul className="space-y-3">
                    <li className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-teal-600 mt-1 mr-3 flex-shrink-0" />
                      <span><strong>Premium Bags:</strong> Stylish handbags, backpacks, and travel accessories for every occasion.</span>
                    </li>
                    <li className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-teal-600 mt-1 mr-3 flex-shrink-0" />
                      <span><strong>Fashion Accessories:</strong> Watches, glasses, belts, and jewelry to complete your look.</span>
                    </li>
                    <li className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-teal-600 mt-1 mr-3 flex-shrink-0" />
                      <span><strong>Electronics:</strong> Latest smartphones, laptops, and tech accessories at competitive prices.</span>
                    </li>
                    <li className="flex items-start">
                      <CheckCircle className="h-5 w-5 text-teal-600 mt-1 mr-3 flex-shrink-0" />
                      <span><strong>Fast Delivery:</strong> Quick and reliable delivery across Blantyre and surrounding areas.</span>
                    </li>
                  </ul>
                </motion.div>
              </div>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ duration: 0.6, delay: 0.4 }}
                className="mb-16"
              >
                <h2 className="text-3xl font-bold mb-6">Our Story</h2>
                <div className="bg-white rounded-xl border border-gray-200 p-8 shadow-sm">
                  <p className="text-gray-600 mb-4">
                    Founded in the heart of Blantyre, Accessories Shop began with a simple vision: to bring high-quality, 
                    fashionable accessories to the people of Malawi. We recognized that style shouldn't be a luxury, 
                    but an accessible way for everyone to express themselves.
                  </p>
                  <p className="text-gray-600 mb-4">
                    Starting with a carefully curated selection of bags and fashion accessories, we quickly expanded 
                    our offerings based on what our customers wanted most. Today, we're proud to offer everything from 
                    the latest smartphones to elegant watches, all at prices that work for our community.
                  </p>
                  <p className="text-gray-600">
                    What sets us apart is our commitment to customer service and our understanding of local needs. 
                    We're not just a shop - we're part of the Blantyre community, and we're here to help you find 
                    exactly what you're looking for.
                  </p>
                </div>
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ duration: 0.6, delay: 0.6 }}
                className="mb-16"
              >
                <h2 className="text-3xl font-bold mb-6">Why Choose Us?</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="h-8 w-8 text-teal-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Quality Guaranteed</h3>
                    <p className="text-gray-600">
                      We carefully select every product to ensure you receive only the highest quality accessories and electronics.
                    </p>
                  </div>
                  
                  <div className="text-center">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="h-8 w-8 text-blue-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Local Service</h3>
                    <p className="text-gray-600">
                      Based in Blantyre, we understand our customers' needs and provide personalized service you can trust.
                    </p>
                  </div>
                  
                  <div className="text-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle className="h-8 w-8 text-green-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Fast Delivery</h3>
                    <p className="text-gray-600">
                      Quick and reliable delivery across Malawi, with special focus on Blantyre and surrounding areas.
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
            
            <div className="mt-16 pt-8 border-t border-gray-200 text-center">
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Visit Our Store</h3>
              <p className="text-gray-600 mb-6">
                Come see our full collection in person at our Blantyre location, or contact us via WhatsApp for personalized service.
              </p>
              <Link to="/products" className="inline-flex items-center px-6 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-all group">
                Shop Now
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageLayout>
  );
};

export default About;
