import { Product } from '@/context/CartContext';

export const products: Product[] = [
  // Bags
  {
    id: "bags-001",
    name: "Premium Designer Bags",
    price: 45000,
    image: "/img/bags.jpg",
    category: "Bags",
    description: "Stylish collection of premium bags including handbags, shoulder bags, and totes. Perfect for any occasion.",
    stock: 12,
    featured: true
  },

  // Shoes
  {
    id: "shoes-001",
    name: "Comfortable Fashion Shoes",
    price: 52000,
    image: "/img/shoes.jpg",
    category: "Shoes",
    description: "High-quality shoes combining comfort and style. Perfect for daily wear and special occasions.",
    stock: 25,
    featured: true
  },

  // Watches
  {
    id: "watches-001",
    name: "Elegant Timepieces",
    price: 65000,
    image: "/img/whatches.jpg",
    category: "Watches",
    description: "Sophisticated watches with precision movement and elegant design. Perfect for business and casual wear.",
    stock: 8,
    featured: true
  },

  // Glasses
  {
    id: "glasses-001",
    name: "Designer Eyewear",
    price: 38000,
    image: "/img/glasses.jpg",
    category: "Glasses",
    description: "Stylish glasses and sunglasses with UV protection. Available in various frames and styles.",
    stock: 18,
    featured: true
  },

  // Belts
  {
    id: "belts-001",
    name: "Leather Belt Collection",
    price: 25000,
    image: "/img/belts.jpg",
    category: "Belts",
    description: "Premium leather belts in various styles and colors. Durable construction with elegant buckles.",
    stock: 20,
    featured: false
  },

  // Suits
  {
    id: "suits-001",
    name: "Professional Business Suits",
    price: 125000,
    image: "/img/suits.jpg",
    category: "Suits",
    description: "Tailored business suits made from high-quality fabrics. Perfect for professional and formal occasions.",
    stock: 6,
    featured: true
  },

  // Perfume
  {
    id: "perfume-001",
    name: "Luxury Fragrances",
    price: 35000,
    image: "/img/Perfume.jpg",
    category: "Perfume",
    description: "Exquisite collection of luxury perfumes with long-lasting scents. Perfect for any occasion.",
    stock: 15,
    featured: false
  },

  // Electronics - Phones
  {
    id: "phone-001",
    name: "Latest Smartphones",
    price: 85000,
    image: "/img/phone.jpg",
    category: "Electronics",
    description: "Cutting-edge smartphones with advanced features and sleek design. Stay connected in style.",
    stock: 10,
    featured: true
  },

  // Electronics - Laptops
  {
    id: "laptop-001",
    name: "High-Performance Laptops",
    price: 150000,
    image: "/img/laptop.jpg",
    category: "Electronics",
    description: "Powerful laptops for work and entertainment. Fast processors and stunning displays.",
    stock: 5,
    featured: true
  },

  // Electronics - Headphones
  {
    id: "headphones-001",
    name: "Premium Audio Headphones",
    price: 28000,
    image: "/img/headphones.jpg",
    category: "Electronics",
    description: "High-quality headphones with superior sound quality and comfortable design.",
    stock: 22,
    featured: false
  },

  // Electronics - Phone Chargers
  {
    id: "charger-001",
    name: "Fast Charging Solutions",
    price: 12000,
    image: "/img/phone charger.jpg",
    category: "Electronics",
    description: "Reliable phone chargers with fast charging technology. Compatible with multiple devices.",
    stock: 30,
    featured: false
  },

  // Electronics - Calculators
  {
    id: "calculator-001",
    name: "Scientific Calculators",
    price: 18000,
    image: "/img/calculators.jpg",
    category: "Electronics",
    description: "Advanced scientific calculators for students and professionals. Multiple functions and clear display.",
    stock: 16,
    featured: false
  }
];

export const categories = [
  "All",
  "Bags",
  "Shoes",
  "Watches",
  "Glasses",
  "Belts",
  "Suits",
  "Perfume",
  "Electronics"
];

export const getFeaturedProducts = () => products.filter(product => product.featured);

export const getProductsByCategory = (category: string) => {
  if (category === "All") return products;
  return products.filter(product => product.category === category);
};

export const getProductById = (id: string) => products.find(product => product.id === id);