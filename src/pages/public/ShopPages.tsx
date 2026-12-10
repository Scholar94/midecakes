import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  MessageCircle,
  Minus,
  Plus,
  Printer,
  Search,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, generateSafeId, handleFirestoreError, OperationType } from '../../firebase';
import { useApp } from '../../context/AppContext';
import { SmartImage } from '../../components/SmartImage';
import { downloadOrderPdf } from '../../services/pdfService';
import {
  formatNaira,
  formatTimestamp,
  PRODUCT_CATEGORIES,
  sanitizeStr,
  type OrderItemRecord,
  type OrderRecord,
} from '../../types';

export const ShopPage: React.FC = () => {
  const { products, categories, navigate, addToCart } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState('featured');

  const categoryNames = useMemo(() => {
    const names = categories.map((c) => c.name);
    for (const c of PRODUCT_CATEGORIES) {
      if (!names.includes(c)) names.push(c);
    }
    return ['All', ...names];
  }, [categories]);

  const filtered = useMemo(() => {
    return products
      .filter((p) => p.active)
      .filter((p) => {
        if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
        if (onlyFeatured && !p.featured) return false;
        if (availabilityFilter === 'in_stock' && p.stockStatus !== 'in_stock') return false;
        if (availabilityFilter === 'made_to_order' && p.stockStatus !== 'made_to_order') return false;
        const effectivePrice = p.discountPrice && p.discountPrice > 0 ? p.discountPrice : p.price;
        if (priceRange === 'under_15000' && (effectivePrice === 0 || effectivePrice > 15000)) return false;
        if (priceRange === '15000_50000' && (effectivePrice < 15000 || effectivePrice > 50000)) return false;
        if (priceRange === 'over_50000' && effectivePrice <= 50000) return false;
        if (priceRange === 'quote_only' && effectivePrice > 0) return false;
        if (searchTerm.trim()) {
          const q = searchTerm.toLowerCase();
          return (
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return a.price - b.price;
        if (sortBy === 'price_desc') return b.price - a.price;
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });
  }, [products, selectedCategory, onlyFeatured, availabilityFilter, priceRange, searchTerm, sortBy]);

  return (
    <div className="bg-[#FFF9F0] text-[#292323] py-14">
      <div className="max-w-[1380px] mx-auto px-4 lg:px-8 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-widest uppercase text-[#581D32]">
              MISS DAILY KAY Online Store
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-bold">
              Shop Cakes, Small Chops, Fans & Custard
            </h1>
          </div>
          <button
            type="button"
            onClick={() => navigate('/cart')}
            className="px-5 py-2.5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-semibold inline-flex items-center gap-2 self-start cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            View Shopping Cart
          </button>
        </div>

        {/* Search & Filters */}
        <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-[#581D32]/60 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search cakes, small chops, meat pie, puff puff, custard..."
                className="w-full pl-10 pr-4 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              />
            </div>
            <div className="md:col-span-2">
              <select
                value={availabilityFilter}
                onChange={(e) => setAvailabilityFilter(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                aria-label="Availability filter"
              >
                <option value="all">All Availability</option>
                <option value="in_stock">In Stock</option>
                <option value="made_to_order">Made to Order</option>
              </select>
            </div>
            <div className="md:col-span-3">
              <select
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                aria-label="Price filter"
              >
                <option value="all">All Prices (NGN)</option>
                <option value="under_15000">Under ₦15,000</option>
                <option value="15000_50000">₦15,000 – ₦50,000</option>
                <option value="over_50000">Above ₦50,000</option>
                <option value="quote_only">Custom Quote Items</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                aria-label="Sort products"
              >
                <option value="featured">Featured First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="name">Name (A–Z)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {categoryNames.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-[#581D32] text-[#FFF9F0]'
                      : 'bg-[#F4EBDD] text-[#292323] hover:bg-[#C9A35C]/30'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={onlyFeatured}
                onChange={(e) => setOnlyFeatured(e.target.checked)}
                className="accent-[#581D32]"
              />
              Featured Only
            </label>
          </div>
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-12 text-center space-y-3">
            <p className="font-serif text-2xl font-bold text-[#581D32]">No Matching Products</p>
            <p className="text-sm text-[#292323]/75">
              Adjust your search keywords or filters to view available Miss Daily Kay products.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('All');
                setOnlyFeatured(false);
                setAvailabilityFilter('all');
                setPriceRange('all');
              }}
              className="px-4 py-2 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((p) => {
              const hasDiscount = Boolean(p.discountPrice && p.discountPrice > 0 && p.discountPrice < p.price);
              return (
                <div
                  key={p.id}
                  className="group bg-white border border-[#C9A35C]/30 rounded-xl overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md hover:border-[#581D32]/60 transition-all duration-300"
                >
                  <div onClick={() => navigate(`/shop/${p.id}`)} className="cursor-pointer">
                    <div className="aspect-[4/3] bg-[#F4EBDD] overflow-hidden">
                      <SmartImage
                        src={p.mainImage}
                        alt={p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-5 space-y-1.5">
                      <div className="flex items-center gap-2 text-xs text-[#581D32]/85">
                        <span>{p.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">{p.stockStatus.replace(/_/g, ' ')}</span>
                        {p.featured && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-semibold">Featured</span>
                          </>
                        )}
                      </div>
                      <h2 className="font-serif text-xl font-bold text-[#292323]">{p.name}</h2>
                      <p className="text-xs text-[#292323]/75 line-clamp-2">{p.description}</p>
                    </div>
                  </div>
                  <div className="px-5 pb-5 flex items-center justify-between gap-2">
                    <div>
                      {p.price > 0 ? (
                        <div className="flex items-baseline gap-2 tabular-nums">
                          <span className="text-base font-bold text-[#581D32]">
                            {formatNaira(hasDiscount ? p.discountPrice! : p.price)}
                          </span>
                          {hasDiscount && (
                            <span className="text-xs line-through text-[#292323]/50">
                              {formatNaira(p.price)}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs font-semibold text-[#581D32]">
                          Custom Quote
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/shop/${p.id}`)}
                        className="px-3 py-2 rounded-lg border border-[#C9A35C] text-xs font-semibold text-[#292323] hover:bg-[#F4EBDD] cursor-pointer"
                      >
                        Details
                      </button>
                      <button
                        type="button"
                        disabled={p.stockStatus === 'out_of_stock'}
                        onClick={() =>
                          addToCart({
                            productId: p.id,
                            productName: p.name,
                            image: p.mainImage,
                            unitPrice: p.price,
                            discountPrice: p.discountPrice,
                            quantity: p.minOrderQty || 1,
                            minOrderQty: p.minOrderQty || 1,
                            maxOrderQty: p.maxOrderQty,
                            variation: p.variations?.[0],
                            size: p.sizes?.[0],
                          })
                        }
                        className="px-3.5 py-2 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold hover:bg-[#431425] disabled:opacity-40 cursor-pointer"
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export const ProductDetailPage: React.FC<{ productId: string }> = ({ productId }) => {
  const { products, settings, navigate, addToCart } = useApp();
  const product = products.find((p) => p.id === productId);

  const [activeImage, setActiveImage] = useState(product?.mainImage || '');
  const [selectedVariation, setSelectedVariation] = useState(product?.variations?.[0] || '');
  const [selectedSize, setSelectedSize] = useState(product?.sizes?.[0] || '');
  const [quantity, setQuantity] = useState(product?.minOrderQty || 1);
  const [instructions, setInstructions] = useState('');

  useEffect(() => {
    if (product) {
      setActiveImage(product.mainImage);
      setSelectedVariation(product.variations?.[0] || '');
      setSelectedSize(product.sizes?.[0] || '');
      setQuantity(product.minOrderQty || 1);
    }
  }, [product]);

  if (!product) {
    return (
      <div className="bg-[#FFF9F0] py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-[#581D32]">Product Not Found</h1>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-5 py-2.5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-semibold"
        >
          Back to Shop
        </button>
      </div>
    );
  }

  const allImages = [product.mainImage, ...(product.additionalImages || [])].filter(Boolean);
  const effectivePrice =
    product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price
      ? product.discountPrice
      : product.price;

  return (
    <div className="bg-[#FFF9F0] text-[#292323] py-12">
      <div className="max-w-[1250px] mx-auto px-4 lg:px-8 space-y-8">
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#581D32] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Online Store
        </button>

        <div className="grid lg:grid-cols-12 gap-10 items-start">
          {/* Gallery */}
          <div className="lg:col-span-6 space-y-3">
            <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#C9A35C]/40 bg-white">
              <SmartImage
                src={activeImage || product.mainImage}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {allImages.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto">
                {allImages.map((img, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`w-20 h-16 rounded-lg overflow-hidden border-2 shrink-0 cursor-pointer ${
                      activeImage === img ? 'border-[#581D32]' : 'border-transparent'
                    }`}
                  >
                    <SmartImage src={img} alt={`${product.name} ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Contiguous Purchase Module */}
          <div className="lg:col-span-6 bg-white border border-[#C9A35C]/30 rounded-xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2 text-xs text-[#581D32]">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span className="capitalize">{product.stockStatus.replace(/_/g, ' ')}</span>
              {product.preparationTime && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>Prep: {product.preparationTime}</span>
                </>
              )}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-bold">{product.name}</h1>

            <div className="tabular-nums">
              {product.price > 0 ? (
                <div className="flex items-baseline gap-3">
                  <span className="text-2xl font-bold text-[#581D32]">
                    {formatNaira(effectivePrice)}
                  </span>
                  {product.discountPrice && product.discountPrice > 0 && product.discountPrice < product.price && (
                    <span className="text-sm line-through text-[#292323]/50">
                      {formatNaira(product.price)}
                    </span>
                  )}
                </div>
              ) : (
                <p className="text-sm font-medium text-[#581D32] bg-[#F4EBDD] px-3.5 py-2 rounded-lg">
                  Bespoke pricing tailored to your order specifications. Add to cart to submit your request or enquire on WhatsApp.
                </p>
              )}
            </div>

            <p className="text-sm text-[#292323]/80 leading-relaxed">{product.description}</p>

            {product.sizes && product.sizes.length > 0 && (
              <div>
                <label className="block text-xs font-semibold mb-1.5">Available Size / Pack</label>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                        selectedSize === sz
                          ? 'bg-[#581D32] text-[#FFF9F0] border-[#581D32]'
                          : 'bg-[#FFF9F0] text-[#292323] border-[#C9A35C]/40'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.variations && product.variations.length > 0 && (
              <div>
                <label className="block text-xs font-semibold mb-1.5">Variation / Flavour / Style</label>
                <div className="flex flex-wrap gap-2">
                  {product.variations.map((vr) => (
                    <button
                      key={vr}
                      type="button"
                      onClick={() => setSelectedVariation(vr)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                        selectedVariation === vr
                          ? 'bg-[#581D32] text-[#FFF9F0] border-[#581D32]'
                          : 'bg-[#FFF9F0] text-[#292323] border-[#C9A35C]/40'
                      }`}
                    >
                      {vr}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Quantity (Min: {product.minOrderQty || 1}
                  {product.maxOrderQty ? `, Max: ${product.maxOrderQty}` : ''})
                </label>
                <div className="inline-flex items-center border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(product.minOrderQty || 1, q - 1))}
                    className="p-2.5 hover:bg-[#F4EBDD]"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-semibold tabular-nums">{quantity}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) =>
                        product.maxOrderQty ? Math.min(product.maxOrderQty, q + 1) : q + 1
                      )
                    }
                    className="p-2.5 hover:bg-[#F4EBDD]"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {product.allowCustomisation && (
              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  Personalised Message / Colour / Custom Instructions
                </label>
                <textarea
                  rows={3}
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  placeholder="Cake inscription, preferred icing colours, spice level, or Aso-Ebi colour match..."
                  className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                />
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                disabled={product.stockStatus === 'out_of_stock'}
                onClick={() => {
                  addToCart({
                    productId: product.id,
                    productName: product.name,
                    image: product.mainImage,
                    unitPrice: product.price,
                    discountPrice: product.discountPrice,
                    quantity,
                    minOrderQty: product.minOrderQty || 1,
                    maxOrderQty: product.maxOrderQty,
                    variation: selectedVariation,
                    size: selectedSize,
                    instructions: sanitizeStr(instructions, 500),
                  });
                }}
                className="flex-1 py-3 px-5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-semibold hover:bg-[#431425] disabled:opacity-40 cursor-pointer"
              >
                Add to Shopping Cart
              </button>
              <a
                href={`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(
                  `Hello Miss Daily Kay, I am enquiring about "${product.name}" (Size: ${selectedSize || 'Standard'}, Variation: ${selectedVariation || 'Standard'}, Qty: ${quantity}).`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-3 px-5 rounded-lg bg-[#1B6B3A] text-white text-sm font-semibold inline-flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                Enquire on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CartPage: React.FC = () => {
  const {
    cart,
    settings,
    navigate,
    removeFromCart,
    updateCartQty,
    updateCartInstructions,
  } = useApp();

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discountTotal = cart.reduce((sum, item) => {
    if (item.discountPrice && item.discountPrice > 0 && item.discountPrice < item.unitPrice) {
      return sum + (item.unitPrice - item.discountPrice) * item.quantity;
    }
    return sum;
  }, 0);
  const deliveryFee = cart.length > 0 ? settings.deliveryFee : 0;
  const total = Math.max(0, subtotal - discountTotal + deliveryFee);

  return (
    <div className="bg-[#FFF9F0] text-[#292323] py-14">
      <div className="max-w-[1200px] mx-auto px-4 lg:px-8 space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="font-serif text-4xl font-bold">Shopping Cart</h1>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="text-sm font-semibold text-[#581D32] hover:underline cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-12 text-center space-y-4">
            <ShoppingBag className="w-10 h-10 text-[#C9A35C] mx-auto" />
            <h2 className="font-serif text-2xl font-bold text-[#581D32]">Your Cart is Empty</h2>
            <p className="text-sm text-[#292323]/75">
              Browse cakes, small chops, meat pies, puff puff, egg rolls, bridal fans, and homemade custard.
            </p>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-6 py-2.5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-semibold cursor-pointer"
            >
              Explore Shop
            </button>
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-4">
              {cart.map((item) => {
                const eff =
                  item.discountPrice && item.discountPrice > 0 && item.discountPrice < item.unitPrice
                    ? item.discountPrice
                    : item.unitPrice;
                return (
                  <div
                    key={item.cartKey}
                    className="bg-white border border-[#C9A35C]/30 rounded-xl p-5 flex flex-col sm:flex-row gap-4"
                  >
                    <div className="w-full sm:w-28 h-24 rounded-lg overflow-hidden bg-[#F4EBDD] shrink-0">
                      <SmartImage
                        src={item.image}
                        alt={item.productName}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-serif text-lg font-bold">{item.productName}</h3>
                          <p className="text-xs text-[#581D32]/80">
                            {[item.size, item.variation].filter(Boolean).join(' · ') || 'Standard'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartKey)}
                          aria-label={`Remove ${item.productName}`}
                          className="p-1.5 rounded text-[#581D32] hover:bg-[#F4EBDD]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="inline-flex items-center border border-[#C9A35C]/40 rounded-lg">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.cartKey, item.quantity - 1)}
                            className="p-1.5 hover:bg-[#F4EBDD]"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-semibold tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.cartKey, item.quantity + 1)}
                            className="p-1.5 hover:bg-[#F4EBDD]"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-bold text-[#581D32] tabular-nums">
                          {eff > 0 ? formatNaira(eff * item.quantity) : 'Custom Quote'}
                        </span>
                      </div>

                      <input
                        type="text"
                        value={item.instructions || ''}
                        onChange={(e) => updateCartInstructions(item.cartKey, e.target.value)}
                        placeholder="Add customisation or preparation instructions..."
                        className="w-full px-3 py-1.5 text-xs border border-[#C9A35C]/30 rounded-lg bg-[#FFF9F0]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-4 bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-4">
              <h2 className="font-serif text-2xl font-bold text-[#581D32]">Order Summary</h2>
              <div className="space-y-2 text-sm tabular-nums border-b border-[#C9A35C]/25 pb-4">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatNaira(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#1B6B3A]">
                  <span>Discounts</span>
                  <span>-{formatNaira(discountTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Charge</span>
                  <span>{deliveryFee > 0 ? formatNaira(deliveryFee) : 'Confirmed per location'}</span>
                </div>
              </div>
              <div className="flex justify-between font-bold text-lg text-[#581D32] tabular-nums">
                <span>Total</span>
                <span>{total > 0 ? formatNaira(total) : 'Quote on Review'}</span>
              </div>
              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full py-3 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-semibold hover:bg-[#431425] cursor-pointer"
              >
                Proceed to Checkout
              </button>
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="w-full py-2.5 rounded-lg border border-[#C9A35C] text-[#292323] text-xs font-semibold hover:bg-[#F4EBDD] cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    settings,
    user,
    signIn,
    clearCart,
    saveRecentOrder,
    navigate,
    showToast,
  } = useApp();

  const [fullName, setFullName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState(user?.email || '');
  const [fulfilmentType, setFulfilmentType] = useState<'delivery' | 'pickup'>('delivery');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredTime, setPreferredTime] = useState('12:00');
  const [instructions, setInstructions] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const discountTotal = cart.reduce((sum, item) => {
    if (item.discountPrice && item.discountPrice > 0 && item.discountPrice < item.unitPrice) {
      return sum + (item.unitPrice - item.discountPrice) * item.quantity;
    }
    return sum;
  }, 0);
  const deliveryFee = fulfilmentType === 'delivery' ? settings.deliveryFee : 0;
  const totalAmount = Math.max(0, subtotal - discountTotal + deliveryFee);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (fulfilmentType === 'delivery' && !deliveryAddress.trim()) {
      showToast('Please enter a delivery address.', 'error');
      return;
    }
    setSubmitting(true);
    const orderId = generateSafeId('ord');
    const orderRef = `MDK-${Date.now().toString(36).toUpperCase()}-${Math.random()
      .toString(36)
      .slice(2, 6)
      .toUpperCase()}`;

    try {
      const batch = writeBatch(db);
      const orderPayload = {
        orderRef,
        customerUid: user && user.emailVerified ? user.uid : '',
        customerName: sanitizeStr(fullName, 120),
        phone: sanitizeStr(phone, 30),
        whatsapp: sanitizeStr(whatsapp || phone, 30),
        email: sanitizeStr(email, 160),
        fulfilmentType,
        deliveryAddress: fulfilmentType === 'delivery' ? sanitizeStr(deliveryAddress, 300) : 'Pickup',
        preferredDate: sanitizeStr(preferredDate, 30),
        preferredTime: sanitizeStr(preferredTime, 30),
        instructions: sanitizeStr(instructions, 1000),
        subtotal,
        discountTotal,
        deliveryFee,
        totalAmount,
        amountPaid: 0,
        balanceDue: totalAmount,
        paymentStatus: 'Unpaid' as const,
        status: 'Pending' as const,
        adminNotes: '',
        itemCount: cart.reduce((a, b) => a + b.quantity, 0),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      batch.set(doc(db, 'orders', orderId), orderPayload);

      const itemRecords: OrderItemRecord[] = [];
      for (const c of cart) {
        const itemId = generateSafeId('oi');
        const eff =
          c.discountPrice && c.discountPrice > 0 && c.discountPrice < c.unitPrice
            ? c.discountPrice
            : c.unitPrice;
        const lineTotal = eff * c.quantity;
        const itemPayload = {
          orderId,
          orderRef,
          productId: c.productId,
          productName: sanitizeStr(c.productName, 140),
          variation: sanitizeStr(c.variation || '', 100),
          size: sanitizeStr(c.size || '', 60),
          quantity: c.quantity,
          unitPrice: eff,
          lineTotal,
          instructions: sanitizeStr(c.instructions || '', 500),
          createdAt: serverTimestamp(),
        };
        batch.set(doc(db, 'orderItems', itemId), itemPayload);
        itemRecords.push({ id: itemId, ...itemPayload, createdAt: new Date().toISOString() });
      }

      await batch.commit();

      const savedOrder: OrderRecord = {
        id: orderId,
        ...orderPayload,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        items: itemRecords,
      };
      saveRecentOrder(savedOrder);
      clearCart();
      showToast(`Order ${orderRef} submitted!`, 'success');
      navigate(`/order-confirmation/${orderRef}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'orders');
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="bg-[#FFF9F0] py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-[#581D32]">Nothing in Cart to Checkout</h1>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-6 py-2.5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-semibold"
        >
          Go to Shop
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#FFF9F0] text-[#292323] py-14">
      <div className="max-w-[1150px] mx-auto px-4 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-4xl font-bold">Checkout</h1>
            <p className="text-sm text-[#292323]/75">
              Complete your delivery or pickup preferences below to submit your order.
            </p>
          </div>
          {!user && (
            <button
              type="button"
              onClick={signIn}
              className="px-4 py-2 rounded-lg border border-[#C9A35C] text-xs font-semibold text-[#581D32] hover:bg-[#F4EBDD] cursor-pointer"
            >
              Sign in with Google
            </button>
          )}
        </div>

        <form onSubmit={handleCheckout} className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white border border-[#C9A35C]/30 rounded-xl p-6 sm:p-8 space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#581D32]">Customer & Fulfilment Details</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">WhatsApp Number *</label>
                <input
                  type="tel"
                  required
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="Same or separate WhatsApp line"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Email Address (Optional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              {(['delivery', 'pickup'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFulfilmentType(type)}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-semibold border cursor-pointer ${
                    fulfilmentType === type
                      ? 'bg-[#581D32] text-[#FFF9F0] border-[#581D32]'
                      : 'bg-[#FFF9F0] text-[#292323] border-[#C9A35C]/40'
                  }`}
                >
                  {type === 'delivery' ? 'Delivery' : 'Store Pickup'}
                </button>
              ))}
            </div>

            {fulfilmentType === 'delivery' && (
              <div>
                <label className="block text-xs font-semibold mb-1">Delivery Address *</label>
                <input
                  type="text"
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Street, estate/landmark, city, state"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                />
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Preferred Date *</label>
                <input
                  type="date"
                  required
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Preferred Time *</label>
                <input
                  type="time"
                  required
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Additional Instructions</label>
              <textarea
                rows={3}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Any delivery notes or special requests..."
                className="w-full px-3.5 py-2.5 text-sm border border-[#C9A35C]/40 rounded-lg bg-[#FFF9F0]"
              />
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#C9A35C]/30 rounded-xl p-6 space-y-4">
            <h2 className="font-serif text-2xl font-bold text-[#581D32]">Review & Submit</h2>
            <div className="space-y-2 max-h-60 overflow-y-auto border-b border-[#C9A35C]/25 pb-3 text-xs">
              {cart.map((c) => (
                <div key={c.cartKey} className="flex justify-between gap-2">
                  <span>
                    {c.quantity}× {c.productName} {c.size ? `(${c.size})` : ''}
                  </span>
                  <span className="font-semibold tabular-nums">
                    {c.unitPrice > 0 ? formatNaira(c.unitPrice * c.quantity) : 'Quote'}
                  </span>
                </div>
              ))}
            </div>
            <div className="space-y-1.5 text-sm tabular-nums">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatNaira(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#1B6B3A]">
                <span>Discounts</span>
                <span>-{formatNaira(discountTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Delivery Charge</span>
                <span>{deliveryFee > 0 ? formatNaira(deliveryFee) : 'Confirmed per location'}</span>
              </div>
              <div className="flex justify-between font-bold text-lg text-[#581D32] pt-2 border-t border-[#C9A35C]/25">
                <span>Total</span>
                <span>{totalAmount > 0 ? formatNaira(totalAmount) : 'Pending Quote'}</span>
              </div>
            </div>

            <div className="bg-[#F4EBDD] p-3.5 rounded-lg text-xs text-[#292323]/85 leading-relaxed">
              <strong>Payment Instructions:</strong> {settings.paymentInstructions}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-semibold hover:bg-[#431425] cursor-pointer"
            >
              {submitting ? 'Submitting Order...' : 'Place Order Now'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const OrderConfirmationPage: React.FC<{ orderRef: string }> = ({ orderRef }) => {
  const { recentOrders, settings, navigate } = useApp();
  const order = recentOrders.find((o) => o.orderRef === orderRef) || recentOrders[0];

  if (!order) {
    return (
      <div className="bg-[#FFF9F0] py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-bold text-[#581D32]">Order Summary</h1>
        <p className="text-sm text-[#292323]/75">
          Check your WhatsApp confirmation or sign in to view your order details.
        </p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-5 py-2.5 rounded-lg bg-[#581D32] text-[#FFF9F0] text-sm font-semibold"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  const waOrderUrl = `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(
    `Hello Miss Daily Kay, I just placed Order ${order.orderRef} for ${order.customerName} (${order.itemCount} items). Please review and confirm.`
  )}`;

  return (
    <div className="bg-[#FFF9F0] text-[#292323] py-14">
      <div className="max-w-3xl mx-auto px-4 space-y-6">
        <div className="bg-white border border-[#C9A35C]/40 rounded-xl p-6 sm:p-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#C9A35C]/30 pb-6">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-8 h-8 text-[#1B6B3A] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#581D32]">
                  Order Received (Status: {order.status})
                </p>
                <h1 className="font-serif text-3xl font-bold">
                  Reference: <span className="font-mono">{order.orderRef}</span>
                </h1>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 no-print">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3.5 py-2 rounded-lg border border-[#C9A35C] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print
              </button>
              <button
                type="button"
                onClick={() => downloadOrderPdf(order, settings)}
                className="px-3.5 py-2 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download PDF
              </button>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-[#581D32] font-semibold">Customer</p>
              <p className="font-medium">{order.customerName}</p>
              <p className="text-xs text-[#292323]/75">Phone: {order.phone} · WhatsApp: {order.whatsapp}</p>
            </div>
            <div>
              <p className="text-xs text-[#581D32] font-semibold">Fulfilment</p>
              <p className="font-medium capitalize">{order.fulfilmentType}</p>
              <p className="text-xs text-[#292323]/75">
                Preferred: {order.preferredDate} at {order.preferredTime}
              </p>
              {order.deliveryAddress && <p className="text-xs text-[#292323]/75">{order.deliveryAddress}</p>}
            </div>
          </div>

          <div className="border-t border-b border-[#C9A35C]/25 py-4 space-y-2">
            {(order.items || []).map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <span>
                  {item.quantity}× {item.productName}
                  {item.size ? ` (${item.size})` : ''}
                  {item.variation ? ` · ${item.variation}` : ''}
                </span>
                <span className="font-semibold tabular-nums">
                  {item.lineTotal > 0 ? formatNaira(item.lineTotal) : 'Custom Quote'}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-1 text-sm tabular-nums text-right">
            <p>Subtotal: {formatNaira(order.subtotal)}</p>
            <p>Delivery: {order.deliveryFee > 0 ? formatNaira(order.deliveryFee) : 'To be confirmed'}</p>
            <p className="text-lg font-bold text-[#581D32]">
              Total: {order.totalAmount > 0 ? formatNaira(order.totalAmount) : 'Pending Quote'}
            </p>
          </div>

          <div className="bg-[#F4EBDD] rounded-lg p-4 text-xs text-[#292323]/85 leading-relaxed">
            <strong>Next Steps:</strong> {settings.paymentInstructions}
          </div>

          <div className="flex flex-wrap gap-3 no-print">
            <a
              href={waOrderUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 rounded-lg bg-[#1B6B3A] text-white text-sm font-semibold inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              Send Order Ref on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="px-5 py-2.5 rounded-lg border border-[#C9A35C] text-sm font-semibold cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const MyOrdersPage: React.FC = () => {
  const { user, authReady, signIn, recentOrders, navigate } = useApp();
  const [accountOrders, setAccountOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;
    setLoading(true);
    getDocs(
      query(
        collection(db, 'orders'),
        where('customerUid', '==', user.uid),
        orderBy('createdAt', 'desc'),
        limit(25)
      )
    )
      .then((snap) => {
        setAccountOrders(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<OrderRecord, 'id'>) }))
        );
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [authReady, user]);

  return (
    <div className="bg-[#FFF9F0] text-[#292323] py-14">
      <div className="max-w-[1000px] mx-auto px-4 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-4xl font-bold">My Orders</h1>
            <p className="text-sm text-[#292323]/75">
              View recent orders placed on this device or signed into your optional Google account.
            </p>
          </div>
          {!user && (
            <button
              type="button"
              onClick={signIn}
              className="px-4 py-2 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold cursor-pointer"
            >
              Sign in with Google
            </button>
          )}
        </div>

        {user && (
          <div className="space-y-3">
            <h2 className="font-serif text-2xl font-bold text-[#581D32]">Account Orders</h2>
            {loading ? (
              <p className="text-sm">Loading account orders...</p>
            ) : accountOrders.length === 0 ? (
              <p className="text-sm text-[#292323]/70">No orders linked to this Google account yet.</p>
            ) : (
              <div className="grid gap-3">
                {accountOrders.map((o) => (
                  <div
                    key={o.id}
                    className="bg-white border border-[#C9A35C]/30 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <p className="font-mono text-sm font-bold text-[#581D32]">{o.orderRef}</p>
                      <p className="text-xs text-[#292323]/75">
                        {formatTimestamp(o.createdAt)} · {o.itemCount} items · Status: {o.status}
                      </p>
                    </div>
                    <div className="text-right tabular-nums">
                      <p className="font-bold text-sm">{formatNaira(o.totalAmount)}</p>
                      <p className="text-xs text-[#581D32]">{o.paymentStatus}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="space-y-3">
          <h2 className="font-serif text-2xl font-bold text-[#581D32]">Recent Device Orders</h2>
          {recentOrders.length === 0 ? (
            <div className="bg-white border border-[#C9A35C]/30 rounded-xl p-8 text-center space-y-3">
              <p className="text-sm text-[#292323]/75">No orders placed from this browser yet.</p>
              <button
                type="button"
                onClick={() => navigate('/shop')}
                className="px-5 py-2 rounded-lg bg-[#581D32] text-[#FFF9F0] text-xs font-semibold"
              >
                Browse Shop
              </button>
            </div>
          ) : (
            <div className="grid gap-3">
              {recentOrders.map((o) => (
                <div
                  key={o.orderRef}
                  onClick={() => navigate(`/order-confirmation/${o.orderRef}`)}
                  className="bg-white border border-[#C9A35C]/30 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:border-[#581D32]"
                >
                  <div>
                    <p className="font-mono text-sm font-bold text-[#581D32]">{o.orderRef}</p>
                    <p className="text-xs text-[#292323]/75">
                      {o.customerName} · {o.itemCount} items · {formatTimestamp(o.createdAt)}
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#581D32] underline">
                    View Summary / PDF
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
