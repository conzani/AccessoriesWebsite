import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart, Product } from '@/context/CartContext';
import { useShopPhone } from '@/hooks/useShopPhone';

interface WhatsAppButtonProps {
  variant?: 'floating' | 'button';
  phoneNumber?: string;
  product?: Product;
  quantity?: number;
}

const WhatsAppButton = ({ 
  variant = 'button', 
  phoneNumber, // Optional override
  product,
  quantity = 1
}: WhatsAppButtonProps) => {
  const { generateWhatsAppMessage } = useCart();
  const { phoneNumber: shopPhone, loading, error } = useShopPhone();
  
  // Use provided phoneNumber or shop phone from database
  const whatsappPhone = phoneNumber || shopPhone;
  
  // Don't render button if no phone number is available
  if (!loading && !whatsappPhone && !phoneNumber) {
    return null;
  }

  const generateProductMessage = (product: Product, quantity: number) => {
    const totalPrice = product.price * quantity;
    return `Hello! I'm interested in this product:

📦 *${product.name}*
💰 Price: MK ${product.price.toLocaleString()} each
📊 Quantity: ${quantity}
💵 Total: MK ${totalPrice.toLocaleString()}

Please let me know about availability and how to proceed with the order.

Thank you!`;
  };

  const handleWhatsAppClick = () => {
    if (!whatsappPhone) {
      console.error('❌ No phone number available for WhatsApp');
      return;
    }
    
    console.log('🟢 WhatsApp button clicked - Using phone number:', whatsappPhone);
    
    let message;
    
    if (product) {
      // Product-specific message
      message = generateProductMessage(product, quantity);
    } else {
      // Cart message (for floating button)
      message = generateWhatsAppMessage();
    }
    
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${whatsappPhone}?text=${encodedMessage}`;
    console.log('📱 Opening WhatsApp URL:', whatsappUrl);
    window.open(whatsappUrl, '_blank');
  };

  if (variant === 'floating') {
    return (
      <Button
        onClick={handleWhatsAppClick}
        className="fixed bottom-6 right-6 z-50 bg-green-500 hover:bg-green-600 text-white rounded-full p-3 shadow-lg hover:shadow-xl transition-all animate-pulse-slow"
        size="icon"
        aria-label="Contact via WhatsApp"
      >
        <MessageCircle className="h-6 w-6" />
      </Button>
    );
  }

  return (
    <Button
      onClick={handleWhatsAppClick}
      disabled={loading || !whatsappPhone}
      className="w-full bg-green-500 hover:bg-green-600 text-white flex items-center justify-center gap-2 disabled:opacity-50"
      size="lg"
    >
      <MessageCircle className="h-5 w-5" />
      {loading 
        ? 'Loading...' 
        : error 
        ? 'Phone number required' 
        : (product ? 'Inquire via WhatsApp' : 'Order via WhatsApp')
      }
    </Button>
  );
};

export default WhatsAppButton;