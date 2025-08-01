// Enhanced button hover effects for the entire site

export const buttonHoverEffects = {
  // Primary action buttons
  primary: "transform transition-all duration-300 hover:scale-105 hover:shadow-lg active:scale-95",
  
  // Secondary action buttons  
  secondary: "transform transition-all duration-300 hover:scale-102 hover:shadow-md active:scale-98",
  
  // Icon buttons
  icon: "transform transition-all duration-200 hover:scale-110 hover:shadow-md active:scale-95",
  
  // Navigation arrows
  arrow: "transform transition-all duration-300 hover:scale-110 hover:bg-opacity-90 active:scale-95",
  
  // Card hover effects
  card: "transform transition-all duration-300 hover:scale-105 hover:shadow-2xl cursor-pointer",
  
  // Stats cards
  stats: "transform transition-all duration-300 hover:scale-105 hover:shadow-2xl cursor-pointer",
  
  // Feature cards
  feature: "transform transition-all duration-300 hover:scale-105 hover:shadow-xl cursor-pointer"
};

// Global CSS variables for consistent hover effects
export const hoverStyles = `
  .hover-scale-sm { transform: scale(1); transition: all 0.3s ease; }
  .hover-scale-sm:hover { transform: scale(1.02); box-shadow: 0 10px 25px rgba(0,0,0,0.1); }
  
  .hover-scale-md { transform: scale(1); transition: all 0.3s ease; }
  .hover-scale-md:hover { transform: scale(1.05); box-shadow: 0 20px 40px rgba(0,0,0,0.15); }
  
  .hover-scale-lg { transform: scale(1); transition: all 0.3s ease; }
  .hover-scale-lg:hover { transform: scale(1.1); box-shadow: 0 25px 50px rgba(0,0,0,0.2); }
  
  .hover-lift { transform: translateY(0); transition: all 0.3s ease; }
  .hover-lift:hover { transform: translateY(-5px); box-shadow: 0 15px 30px rgba(0,0,0,0.15); }
`;

export default buttonHoverEffects;