// Image utility functions for handling assets with fallbacks
export const getHeroImage = (index) => {
  // For now, return gradient backgrounds instead of external URLs
  const gradients = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
  ];
  return gradients[index % gradients.length];
};

export const getFeatureIcon = (feature) => {
  const icons = {
    crop: '🌾',
    weather: '🌤️',
    market: '💰',
    pest: '🐛',
    soil: '🌱',
    yield: '📈',
    irrigation: '💧',
    farm: '🚜',
    default: '🌟'
  };
  return icons[feature] || icons.default;
};

// Placeholder image URLs for development (these will work)
export const placeholderImages = {
  hero1: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1200&auto=format&fit=crop',
  hero2: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?q=80&w=1200&auto=format&fit=crop',
  hero3: 'https://images.unsplash.com/photo-1592982143390-03c8962945db?q=80&w=1200&auto=format&fit=crop',
  farmer: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop',
  farm: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?q=80&w=400&auto=format&fit=crop'
};