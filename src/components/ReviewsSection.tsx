import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { Star, ShieldCheck, CheckCircle2, MessageSquarePlus, X } from 'lucide-react';

export const ReviewsSection: React.FC = () => {
  const { reviews, addReview, products } = useCart();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [author, setAuthor] = useState('');
  const [city, setCity] = useState('');
  const [productId, setProductId] = useState(products[0]?.id || '');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !comment.trim() || !city.trim()) {
      setFormError('Please fill in all required fields.');
      return;
    }

    const selectedProduct = products.find((p) => p.id === productId);
    addReview({
      productId,
      productTitle: selectedProduct ? selectedProduct.title : 'Sree Sathya Sai Silks Ethnic Creation',
      author: author.trim(),
      city: city.trim(),
      rating,
      comment: comment.trim(),
    });

    // Reset
    setAuthor('');
    setCity('');
    setComment('');
    setFormError('');
    setIsModalOpen(false);
  };

  return (
    <section className="py-16 bg-[#E6D7C3] border-b border-[#C85A3E]/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-[#0D3B4E]">
              Verified Client Experiences
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif text-stone-900 mt-1">
              Cherished Words from Our Patrons
            </h2>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-6 py-3 bg-[#5A6B44] hover:bg-[#5A6B44] active:scale-95 text-white text-xs font-semibold uppercase tracking-wider rounded-full transition-all flex items-center gap-2 self-start md:self-auto shadow-xs cursor-pointer"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            <span>Write a Review</span>
          </button>
        </div>

        {/* Reviews Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-[#F2E9DC] p-6 border border-[#C85A3E]/40 rounded-2xl shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div className="space-y-3">
                {/* Stars */}
                <div className="flex items-center gap-1 text-[#C85A3E]">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < rev.rating ? 'fill-current text-[#C85A3E]' : 'text-stone-300'
                      }`}
                    />
                  ))}
                  <span className="text-xs text-stone-500 ml-1.5 tabular-nums font-medium">
                    {rev.rating}.0
                  </span>
                </div>

                {/* Comment */}
                <p className="text-xs text-stone-700 leading-relaxed font-light italic">
                  "{rev.comment}"
                </p>
              </div>

              {/* Author & Product */}
              <div className="pt-4 mt-4 border-t border-[#C85A3E]/25 space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-stone-900">
                  <span>{rev.author}</span>
                  <span className="text-stone-400 font-normal">{rev.city}</span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-stone-500">
                  <span className="line-clamp-1 max-w-[170px]" title={rev.productTitle}>
                    {rev.productTitle}
                  </span>
                  {rev.verifiedPurchase && (
                    <span className="flex items-center gap-1 text-emerald-800 font-medium shrink-0">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Verified</span>
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Review Submission Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-[#F2E9DC] max-w-lg w-full p-6 sm:p-8 rounded-2xl border border-[#C85A3E]/40 shadow-2xl relative space-y-5">
            <div className="flex items-center justify-between border-b border-[#C85A3E]/40 pb-3">
              <h3 className="text-lg font-serif font-semibold text-stone-900">
                Share Your Boutique Experience
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-stone-500 hover:text-stone-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block text-stone-700 font-semibold mb-1">Your Name *</label>
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="e.g. Swathi Chennupati"
                  className="w-full px-3 py-2 border border-[#C85A3E]/60 rounded focus:border-[#5A6B44] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">City / Region *</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Tirupati / Hyderabad / Dallas"
                  className="w-full px-3 py-2 border border-[#C85A3E]/60 rounded focus:border-[#5A6B44] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Purchased Product *</label>
                <select
                  value={productId}
                  onChange={(e) => setProductId(e.target.value)}
                  className="w-full px-3 py-2 border border-[#C85A3E]/60 rounded focus:border-[#5A6B44] focus:outline-none bg-[#F2E9DC]"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Rating *</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 text-stone-400 hover:text-[#C85A3E] transition-colors"
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= rating ? 'fill-current text-[#C85A3E]' : 'text-stone-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-stone-600 font-semibold ml-2 tabular-nums">
                    {rating} out of 5 Stars
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-stone-700 font-semibold mb-1">Your Review *</label>
                <textarea
                  rows={4}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Tell us about the fabric texture, zari luster, fit, and your shopping experience with Sree Sathya Sai Silks..."
                  className="w-full px-3 py-2 border border-[#C85A3E]/60 rounded focus:border-[#5A6B44] focus:outline-none"
                />
              </div>

              {formError && <p className="text-rose-600 font-medium">{formError}</p>}

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-[#C85A3E]/60 text-stone-700 hover:bg-[#E6D7C3] active:scale-95 uppercase tracking-wider font-semibold rounded-lg text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-[#5A6B44] hover:bg-[#5A6B44] active:scale-95 text-white uppercase tracking-wider font-semibold rounded-lg shadow-sm text-xs"
                >
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
