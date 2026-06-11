const Products = [
  {
  id: 1,
  name: "Classic Interlocking Grating",
  category: "classic",
  categoryName: "Classic Series",
  tagline: "Standard for car wash centers, efficient drainage",
  price: "$2.50 / piece",
  image: "1.png",
  images: [
    "1.png",
    "1.png",
    "1.png"
  ],
  description: "Classic interlocking grating tiles are made of high-strength Polypropylene (PP), specifically designed for car wash shops, garages, and workshops. The unique gap structure ensures excellent drainage and mud removal, keeping the floor dry and clean. Easy to install without professional tools.",
  specs: {
    Material: "High-strength Polypropylene (PP)",
    Size: "400 x 400 x 18mm",
    Weight: "approx. 550g / piece",
    "Load Capacity": "approx. 8 tons (Static)",
    Colors: "Black, Grey, Red, Yellow, Blue, Green",
    Features: "Anti-slip, Acid/Alkali Resistant, UV Resistant",
    Lifespan: "8-10 years"
  }
  },
  {
  id: 2,
  name: "Heavy-Duty Drainage Floor",
  category: "heavy-duty",
  categoryName: "Heavy Series",
  tagline: "Ultra load capacity, deep channel drainage",
  price: "$3.50 / piece",
  image: "1.png",
  images: [
    "1.png",
    "1.png",
    "1.png"
  ],
  description: "Designed for high-frequency and heavy-load environments, this floor features an increased thickness of 30mm with deeper drainage channels. The reinforced bottom structure provides superior load capacity, ensuring no deformation even under heavy vehicles for long periods.",
  specs: {
    Material: "Modified Engineering Plastic (PP)",
    Size: "400 x 400 x 30mm",
    Weight: "approx. 850g / piece",
    "Load Capacity": "approx. 15 tons (Static)",
    "Drainage Depth": "25mm",
    Colors: "Classic Grey, Deep Sea Blue",
    Lifespan: "10+ years"
  }
  },
  {
  id: 3,
  name: "Anti-Slip Textured Tile",
  category: "safety",
  categoryName: "Safety Series",
  tagline: "Extreme anti-slip, ensuring workplace safety",
  price: "$2.80 / piece",
  image: "1.png",
  images: [
    "1.png",
    "1.png",
    "1.png"
  ],
  description: "Safety Series anti-slip flooring features a special micro-texture design that provides extreme grip even in environments full of foam and water. It effectively prevents technicians from slipping during operations, making it ideal for wash bays and ramp areas.",
  specs: {
    Material: "Anti-slip Composite PP",
    Size: "400 x 400 x 18mm",
    Weight: "approx. 600g / piece",
    "Anti-slip Grade": "R11",
    "Surface Finish": "Diamond Texture",
    Colors: "Fluorescent Yellow, Warning Red",
    Features: "Oil Resistant, Anti-slip, Easy to Clean"
  }
  },
  {
  id: 4,
  name: "Metallic Premium Grating",
  category: "premium",
  categoryName: "Premium Series",
  tagline: "Elevate your shop image, choice for 4S showrooms",
  price: "$5.50 / piece",
  image: "1.png",
  images: [
    "1.png",
    "1.png",
    "1.png"
  ],
  description: "Premium Series utilizes a special metal powder injection molding process, giving the floor surface a texture similar to aluminum alloy or carbon fiber. Not only does it perform exceptionally, but it also instantly elevates the overall style of showrooms or high-end detailing shops.",
  specs: {
    Material: "Metallic Modified PP",
    Size: "400 x 400 x 18mm",
    Process: "Dual-color Injection",
    Appearance: "Matte Metallic / Brushed",
    Colors: "Titanium Grey, Brushed Silver",
    "Load Capacity": "approx. 10 tons",
    Warranty: "5 years"
  }
  }
];

/**
 * Get all products
 * @returns {Array} Array of product objects
 */
function getProducts() {
  return Products;
}

/**
 * Get product by ID
 * @param {number|string} id Product ID
 * @returns {Object|undefined} Product object
 */
function getProductById(id) {
  return Products.find(p => p.id === parseInt(id, 10));
}

/**
 * Get products filtered by category
 * @param {string} category Category ID
 * @returns {Array} Filtered products
 */
function getProductsByCategory(category) {
  if (!category || category === 'all') {
    return Products;
  }
  return Products.filter(p => p.category === category);
}

/**
 * Get related products based on category
 * @param {number|string} productId Current product ID
 * @param {number} limit Number of products to return
 * @returns {Array} Related products
 */
function getRelatedProducts(productId, limit = 4) {
  const product = getProductById(productId);
  if (!product) return [];

  return Products
    .filter(p => p.id !== product.id && p.category === product.category)
    .slice(0, limit);
}

/**
 * Get category metadata for filters
 * @returns {Array} Array of category objects
 */
function getCategories() {
  return [
    { id: 'all', name: 'All' },
    { id: 'classic', name: 'Classic' },
    { id: 'heavy-duty', name: 'Heavy-Duty' },
    { id: 'safety', name: 'Safety' },
    { id: 'premium', name: 'Premium' }
  ];
}

export { Products, getProductById, getProductsByCategory, getRelatedProducts, getCategories };
