import React from 'react';
import { Product, Language } from '../types';
import { Plus, Eye } from 'lucide-react';
import { t } from '../translations';

interface ProductCardProps {
  product: Product;
  onAddToCart: (p: Product) => void;
  onTryOn: (p: Product) => void;
  lang: Language;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart, onTryOn, lang }) => {
  const name = lang === 'ar' && product.nameAr ? product.nameAr : product.name;
  
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <div className="relative h-40 bg-gray-100">
        <img 
          src={product.image} 
          alt={name} 
          className="w-full h-full object-cover"
        />
        <div className="absolute top-2 right-2 bg-deshret-light/90 px-2 py-1 rounded text-xs font-bold text-deshret-dark">
          {product.material === 'Silver 925' ? '925' : 'SS'}
        </div>
      </div>
      <div className="p-3 flex-1 flex flex-col">
        <h3 className={`font-bold text-gray-800 text-sm truncate ${lang === 'ar' ? 'font-cairo' : ''}`}>{name}</h3>
        <p className="text-deshret-red font-bold mt-1">{product.price} EGP</p>
        
        <div className="mt-auto pt-3 flex gap-2">
          <button 
            onClick={() => onTryOn(product)}
            className={`flex-1 flex items-center justify-center gap-1 bg-gray-100 text-gray-700 py-2 rounded-lg text-xs font-medium hover:bg-gray-200 transition-colors ${lang === 'ar' ? 'font-cairo' : ''}`}
          >
            <Eye size={14} /> {t('tryAr', lang)}
          </button>
          <button 
            onClick={() => onAddToCart(product)}
            className={`flex-1 flex items-center justify-center gap-1 bg-deshret-red text-white py-2 rounded-lg text-xs font-medium hover:bg-deshret-dark transition-colors ${lang === 'ar' ? 'font-cairo' : ''}`}
          >
            <Plus size={14} /> {t('add', lang)}
          </button>
        </div>
      </div>
    </div>
  );
};