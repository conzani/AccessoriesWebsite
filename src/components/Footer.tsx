
import { MessageCircle, MapPin, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useShopPhone } from "@/hooks/useShopPhone";
import apiService from "@/services/api";

const Footer = () => {
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [featuredCategories, setFeaturedCategories] = useState<string[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const { toast } = useToast();
  const { phoneNumber: shopPhone, loading } = useShopPhone();
  
  // Use shop phone from database or fallback
  const displayPhone = shopPhone || "+265 888 123 456";
  const whatsappPhone = shopPhone || "265888123456";

  // Fetch categories using the same approach as home page and categories page
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoadingCategories(true);
        // Fetch only featured categories for footer display
        const categoriesResponse = await apiService.getCategories({ status: 'Featured' });
        
        // Extract featured category names and limit to top 5 for footer
        const categoryNames: string[] = categoriesResponse
          .filter((cat: any) => cat.name !== 'All')
          .map((cat: any) => cat.name)
          .slice(0, 5); // Show only top 5 featured categories
        
        setFeaturedCategories(categoryNames);
        console.log('Footer categories loaded:', categoryNames);
      } catch (error) {
        console.error('Failed to fetch categories:', error);
        setFeaturedCategories([]);
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  const handleWhatsAppMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!message) {
      toast({
        title: "Error",
        description: "Please enter your message.",
        variant: "destructive"
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Format message for WhatsApp
      const whatsappMessage = `Hello! ${message}`;
      const encodedMessage = encodeURIComponent(whatsappMessage);
      const whatsappUrl = `https://wa.me/${whatsappPhone}?text=${encodedMessage}`;
      
      // Open WhatsApp
      window.open(whatsappUrl, '_blank');
      
      toast({
        title: "Success!",
        description: "Opening WhatsApp with your message...",
        variant: "default"
      });
      
      setMessage("");
    } catch (error) {
      console.error("Error opening WhatsApp:", error);
      
      toast({
        title: "Error",
        description: "There was a problem opening WhatsApp. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer id="contact" className="bg-black text-white pt-16 pb-8 w-full">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-12 pb-10 border-b border-gray-700">
          <div className="lg:col-span-4 md:col-span-2">
            <img 
              src="/black_logo2.png" 
              alt="Accessories Shop Logo"
              className="h-10 w-auto mb-6"
            />
            <p className="text-gray-300 mb-8 text-sm leading-relaxed">
              Your premier destination for quality accessories in Blantyre. We offer premium bags, shoes, watches, electronics, and lifestyle products with fast delivery across Malawi.
            </p>
            <div className="space-y-4">
              <div className="flex items-center text-gray-300">
                <MapPin className="w-4 h-4 mr-3 text-green-400 flex-shrink-0" />
                <span className="text-sm">Blantyre, Malawi</span>
              </div>
              <div className="flex items-center text-gray-300">
                <Phone className="w-4 h-4 mr-3 text-green-400 flex-shrink-0" />
                <span className="text-sm">{loading ? "Loading..." : displayPhone}</span>
              </div>
            </div>
          </div>
          
          {/* Quick Links and Top Categories side by side for better responsiveness */}
          <div className="lg:col-span-4 md:col-span-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div>
                <h3 className="text-lg font-bold mb-4 text-white">Quick Links</h3>
                <ul className="space-y-2">
                  <li><Link to="/products" className="text-sm text-gray-300 hover:text-white transition-colors">All Products</Link></li>
                  <li><Link to="/categories" className="text-sm text-gray-300 hover:text-white transition-colors">Categories</Link></li>
                  <li><Link to="/about" className="text-sm text-gray-300 hover:text-white transition-colors">About Us</Link></li>
                </ul>
              </div>
              
              <div>
                <h3 className="text-lg font-bold mb-4 text-white">Top Categories</h3>
                {loadingCategories ? (
                  <div className="space-y-2">
                    {Array.from({ length: 3 }).map((_, index) => (
                      <div key={index} className="h-4 bg-gray-700 rounded animate-pulse"></div>
                    ))}
                  </div>
                ) : featuredCategories.length > 0 ? (
                  <ul className="space-y-2">
                    {featuredCategories.map((category) => (
                      <li key={category}>
                        <Link 
                          to={`/products?category=${encodeURIComponent(category)}`} 
                          className="text-sm text-gray-300 hover:text-white transition-colors"
                        >
                          {category}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-400">No categories available</p>
                )}
              </div>
            </div>
          </div>
          
          <div className="lg:col-span-4 md:col-span-2">
            <h3 className="text-lg font-bold mb-4 text-white">Send us a Message</h3>
            <form className="space-y-4" onSubmit={handleWhatsAppMessage}>
              <div>
                <textarea 
                  placeholder="Your message..." 
                  rows={3}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-white placeholder-gray-400 resize-none text-sm"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  disabled={isSubmitting}
                />
              </div>
              <button 
                type="submit" 
                className="w-full px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Sending..." : (
                  <>
                    <MessageCircle className="mr-2 w-4 h-4" />
                    Send via WhatsApp
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
        
        <div className="pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-400 text-sm mb-4 md:mb-0">
            © {new Date().getFullYear()} Accessories Shop Blantyre. All rights reserved.
          </p>
          <div className="flex space-x-6">
            <Link to="/privacy-policy" className="text-sm text-gray-400 hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/privacy-policy" className="text-sm text-gray-400 hover:text-white transition-colors">Terms and conditions</Link>  
            </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
