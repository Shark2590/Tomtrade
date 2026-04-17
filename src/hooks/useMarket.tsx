import { useState, useEffect } from 'react';
import { Product, News } from '@/src/types';
import { INITIAL_PRODUCTS } from '@/src/lib/initialData';

export const useMarket = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [news, setNews] = useState<News[]>([]);
  const [countdown, setCountdown] = useState(60);
  const [newsCountdown, setNewsCountdown] = useState(50);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadMarket = () => {
      let savedProducts: Product[] = JSON.parse(localStorage.getItem('tomtrade_products') || '[]');
      
      // Initialize with sample data if empty or merge missing products
      if (savedProducts.length === 0) {
        savedProducts = INITIAL_PRODUCTS;
        localStorage.setItem('tomtrade_products', JSON.stringify(savedProducts));
      } else {
        // Find products in INITIAL_PRODUCTS that are not in savedProducts (by ID)
        const existingIds = new Set(savedProducts.map(p => p.id));
        const missingProducts = INITIAL_PRODUCTS.filter(p => !existingIds.has(p.id));
        
        if (missingProducts.length > 0) {
          savedProducts = [...savedProducts, ...missingProducts];
          localStorage.setItem('tomtrade_products', JSON.stringify(savedProducts));
        }
      }

      const savedNews = JSON.parse(localStorage.getItem('tomtrade_news') || '[]');
      setProducts(savedProducts);
      setNews(savedNews);
      setLoading(false);
    };

    loadMarket();
    
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'tomtrade_products' || e.key === 'tomtrade_news') {
        loadMarket();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        // Trigger news exactly 10s before the price update
        if (prev === 11) {
          generateNews();
        }

        if (prev <= 1) {
          const currentProducts = JSON.parse(localStorage.getItem('tomtrade_products') || '[]');
          if (currentProducts.length > 0) {
            updateMarketPrices(currentProducts);
          }
          return 60;
        }
        return prev - 1;
      });

      // Update news countdown to be synced: it hits 1 when countdown hits 11
      setNewsCountdown((prev) => {
        if (prev <= 1) return 60;
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  return { products, news, countdown, newsCountdown, loading };
};

export const generateNews = () => {
  const currentProducts = JSON.parse(localStorage.getItem('tomtrade_products') || '[]');
  if (currentProducts.length === 0) return;

  // Pick a random product
  const product = currentProducts[Math.floor(Math.random() * currentProducts.length)];
  
  // Determine trend based on history
  const history = product.priceHistory || [];
  const lastPrice = history[history.length - 1]?.price || product.currentPrice;
  const prevPrice = history[history.length - 2]?.price || lastPrice;
  
  const isUp = lastPrice >= prevPrice;
  const changePercent = Math.abs(((lastPrice - prevPrice) / prevPrice) * 100).toFixed(1);

  const newsTemplates = isUp ? [
    { title: `Đột phá: ${product.name} tăng mạnh`, content: `Giá ${product.name} (${product.code}) vừa tăng thêm ${changePercent}%. Nhu cầu thị trường đang rất cao.` },
    { title: `Tin vui cho nhà đầu tư ${product.code}`, content: `Sản phẩm ${product.name} đang trở thành xu hướng mới, giá trị tăng vọt trong phiên giao dịch qua.` },
    { title: `Cháy hàng ${product.name}`, content: `Nguồn cung hạn chế khiến ${product.name} tăng giá liên tục. Dự báo còn tiếp tục đi lên.` }
  ] : [
    { title: `Cảnh báo: ${product.name} sụt giảm`, content: `Giá ${product.name} (${product.code}) vừa giảm ${changePercent}%. Áp lực chốt lời đang đè nặng.` },
    { title: `Thị trường ${product.code} hạ nhiệt`, content: `Sau thời gian tăng nóng, ${product.name} đang có dấu hiệu điều chỉnh giảm giá.` },
    { title: `Cơ hội mua vào ${product.name}?`, content: `Giá ${product.name} đang ở mức thấp trong phiên, giảm ${changePercent}% so với trước đó.` }
  ];
  
  const randomNews = newsTemplates[Math.floor(Math.random() * newsTemplates.length)];
  const currentNews = JSON.parse(localStorage.getItem('tomtrade_news') || '[]');
  const timestamp = Date.now();
  
  const newNewsItem: News = {
    id: `news_${timestamp}_${Math.random().toString(36).substring(2, 7)}`,
    title: randomNews.title,
    content: randomNews.content,
    timestamp: timestamp,
    impact: isUp ? 'positive' : 'negative'
  };
  
  localStorage.setItem('tomtrade_news', JSON.stringify([newNewsItem, ...currentNews].slice(0, 5)));
};

export const updateMarketPrices = (products: Product[]) => {
  const updatedProducts = products.map(product => {
    const changePercent = (Math.random() * product.volatility * 2 - product.volatility) / 100;
    let newPrice = product.currentPrice * (1 + changePercent);
    
    // Clamp price
    if (newPrice < product.floorPrice) newPrice = product.floorPrice;
    if (newPrice > product.maxPrice) newPrice = product.maxPrice;

    const roundedPrice = Math.round(newPrice);
    return {
      ...product,
      currentPrice: roundedPrice,
      priceHistory: [...(product.priceHistory || []).slice(-19), { timestamp: Date.now(), price: roundedPrice }]
    };
  });

  localStorage.setItem('tomtrade_products', JSON.stringify(updatedProducts));
};
