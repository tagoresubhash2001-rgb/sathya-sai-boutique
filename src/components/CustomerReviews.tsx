import React, { useState, useMemo } from 'react';
import { Product, Review } from '../types';
import { useCart } from '../context/CartContext';
import {
  Star,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  MessageSquarePlus,
  ThumbsUp,
  X,
  Filter,
  Check,
  ShoppingBag,
  Loader2
} from 'lucide-react';

interface CustomerReviewsProps {
  product: Product;
}

export const CustomerReviews: React.FC<CustomerReviewsProps> = ({ product }) => {
  const { reviews, addReview, orders, verifyPurchaser, showToast } = useCart();

  // Filter reviews for this product
  const productReviews = useMemo(() => {
    return reviews.filter(
      (r) => r.productId === product.id || r.productTitle.toLowerCase() === product.title.toLowerCase()
    );
  }, [reviews, product.id, product.title]);

  // Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    verified: boolean;
    message?: string;
  } | null>(null);

  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [reviewTitle, setReviewTitle] = useState('');
  const [comment, setComment] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [city, setCity] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Filter & Sort State
  const [filterRating, setFilterRating] = useState<number | 'all'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'highest' | 'helpful'>('newest');
  const [helpfulVotes, setHelpfulVotes] = useState<Record<string, number>>({});

  // Rating Stats Calculation: strictly derived from actual recorded reviews
  const stats = useMemo(() => {
    const total = productReviews.length;
    if (total === 0) {
      return {
        avgRating: 0,
        totalCount: 0,
        distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
      };
    }

    const sum = productReviews.reduce((acc, r) => acc + r.rating, 0);
    const avgRating = +(sum / total).toFixed(1);

    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    productReviews.forEach((r) => {
      const star = Math.min(5, Math.max(1, Math.round(r.rating)));
      counts[star] = (counts[star] || 0) + 1;
    });

    const distribution: Record<number, number> = {
      5: Math.round(((counts[5] || 0) / total) * 100),
      4: Math.round(((counts[4] || 0) / total) * 100),
      3: Math.round(((counts[3] || 0) / total) * 100),
      2: Math.round(((counts[2] || 0) / total) * 100),
      1: Math.round(((counts[1] || 0) / total) * 100)
    };

    return { avgRating, totalCount: total, distribution };
  }, [productReviews]);

  // Filtered & Sorted Reviews
  const displayedReviews = useMemo(() => {
    let list = [...productReviews];
    if (filterRating !== 'all') {
      list = list.filter((r) => Math.round(r.rating) === filterRating);
    }
    if (sortBy === 'highest') {
      list.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'helpful') {
      list.sort((a, b) => (helpfulVotes[b.id] || 0) - (helpfulVotes[a.id] || 0));
    }
    return list;
  }, [productReviews, filterRating, sortBy, helpfulVotes]);

  // Verify purchaser action
  const handleVerifyOrderId = async () => {
    if (!orderId.trim()) {
      setVerificationResult({
        verified: false,
        message: 'Please provide your Sree Sathya Sai Silks Order ID (e.g. SSS-2026-89421).'
      });
      return;
    }

    setIsVerifying(true);
    setVerificationResult(null);

    try {
      const res = await verifyPurchaser(orderId, product.id);
      setVerificationResult(res);
      if (res.verified && res.order) {
        setAuthorName(res.order.shippingAddress.fullName);
        setCity(`${res.order.shippingAddress.city}, ${res.order.shippingAddress.state}`);
      }
    } catch {
      setVerificationResult({
        verified: false,
        message: 'Verification service error. Please try again.'
      });
    } finally {
      setIsVerifying(false);
    }
  };

  // Submit Review Form
  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Verified purchaser check
    if (!verificationResult?.verified) {
      setFormError(
        'Please enter and verify your Sree Sathya Sai Silks Order ID for this item before submitting a review.'
      );
      return;
    }

    if (!comment.trim() || !authorName.trim() || !city.trim()) {
      setFormError('Please complete all required fields.');
      return;
    }

    setIsSubmitting(true);
    try {
      await addReview({
        productId: product.id,
        productTitle: product.title,
        author: authorName.trim(),
        city: city.trim(),
        rating,
        comment: comment.trim(),
        reviewTitle: reviewTitle.trim() || 'Review for ' + product.title,
        orderId: orderId.trim().toUpperCase(),
        verifiedPurchase: true
      });

      setSubmitSuccess(true);
      setComment('');
      setReviewTitle('');
      setTimeout(() => {
        setSubmitSuccess(false);
        setIsFormOpen(false);
      }, 4000);
    } catch {
      setFormError('Unable to save review. Please check connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleHelpfulVote = (id: string) => {
    setHelpfulVotes((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) + 1
    }));
    showToast('Thank you for your feedback!', 'info');
  };

  const starLabels: Record<number, string> = {
    5: 'Excellent — Superior Quality',
    4: 'Very Good — High Quality Finish',
    3: 'Good — Satisfactory',
    2: 'Fair — Met Expectations',
    1: 'Needs Improvement'
  };

  return (
    <section aria-labelledby="customer-reviews-heading" className="pt-10 border-t border-[#C85A3E]/40 space-y-6">
      {/* SECTION HEADER & SUMMARY */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-widest text-[#0D3B4E] font-bold">
            Customer Feedback
          </span>
          <h2 id="customer-reviews-heading" className="text-xl sm:text-2xl font-serif font-bold text-stone-900 mt-1">
            Customer Reviews &amp; Ratings
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Verified customer reviews from patrons who purchased this item from Sree Sathya Sai Silks.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setIsFormOpen(!isFormOpen);
            setSubmitSuccess(false);
            setFormError(null);
          }}
          className="px-5 py-2.5 bg-[#5A6B44] hover:bg-[#5A6B44] active:scale-95 text-white text-xs font-semibold uppercase tracking-wider rounded-full transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer self-start sm:self-auto shrink-0"
        >
          <MessageSquarePlus className="w-4 h-4" />
          <span>{isFormOpen ? 'Close Form' : 'Write a Review'}</span>
        </button>
      </div>

      {/* RATING BREAKDOWN CARD - Only render full breakdown if reviews exist */}
      {stats.totalCount > 0 && (
        <div className="bg-[#F2E9DC] p-5 rounded-2xl border border-[#C85A3E]/40 shadow-2xs grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Left: Overall Score */}
          <div className="md:col-span-4 flex flex-col items-center justify-center text-center p-3 border-b md:border-b-0 md:border-r border-[#C85A3E]/40">
            <span className="text-4xl sm:text-5xl font-serif font-bold text-stone-900 tabular-nums">
              {stats.avgRating}
            </span>
            <div className="flex items-center gap-1 my-1.5 text-[#C85A3E]">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-4 h-4 ${
                    star <= Math.round(stats.avgRating)
                      ? 'fill-current text-[#C85A3E]'
                      : 'text-stone-200'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs font-medium text-stone-600">
              Based on {stats.totalCount} {stats.totalCount === 1 ? 'Review' : 'Reviews'}
            </span>
          </div>

          {/* Center: Rating Distribution Bars */}
          <div className="md:col-span-8 space-y-1.5">
            {[5, 4, 3, 2, 1].map((num) => {
              const pct = stats.distribution[num] || 0;
              return (
                <div key={num} className="flex items-center gap-2.5 text-xs">
                  <span className="w-10 font-medium text-stone-600 flex items-center gap-1 shrink-0">
                    <span>{num}</span>
                    <Star className="w-3 h-3 fill-current text-[#C85A3E]" />
                  </span>
                  <div className="flex-1 h-2 bg-[#E6D7C3] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#C85A3E] to-[#0D3B4E] rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-right text-stone-400 font-mono text-[11px] tabular-nums">
                    {pct}%
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VERIFIED REVIEW SUBMISSION FORM MODAL / PANEL */}
      {isFormOpen && (
        <div className="bg-[#E6D7C3] p-5 sm:p-7 rounded-2xl border-2 border-[#C85A3E]/40 shadow-md space-y-6 animate-in fade-in duration-200">
          <div className="flex items-start justify-between pb-3 border-b border-[#C85A3E]/40 gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#5A6B44] text-white">
                  Verified Purchaser Portal
                </span>
                <span className="text-[11px] text-stone-500">
                  Cloud Firestore <code className="font-mono text-stone-700">reviews</code> collection
                </span>
              </div>
              <h3 className="text-lg font-serif font-bold text-stone-900 mt-1">
                Share Your Experience with "{product.title}"
              </h3>
              <p className="text-xs text-stone-600 mt-0.5">
                To guarantee 100% authentic feedback, only patrons with an official Sree Sathya Sai Silks Order ID can leave a review.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              aria-label="Close review form"
              className="w-8 h-8 rounded-full bg-[#F2E9DC] hover:bg-[#DCCAB2] text-stone-600 flex items-center justify-center border border-[#C85A3E]/40 shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {submitSuccess ? (
            <div className="p-6 bg-emerald-50 border border-emerald-200 rounded-2xl text-center space-y-3">
              <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
              <h4 className="text-base font-serif font-bold text-emerald-950">
                Verified Review Published Live!
              </h4>
              <p className="text-xs text-emerald-800 max-w-md mx-auto">
                Thank you, {authorName}! Your review has been saved with the Verified Purchaser trust badge and is now visible to our patrons.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmitReview} className="space-y-5 text-xs">
              {/* STEP 1: VERIFY PURCHASER WITH ORDER ID */}
              <div className="p-4 bg-[#F2E9DC] rounded-xl border border-[#C85A3E]/60 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-800 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#5A6B44]" />
                    <span>Step 1: Enter Sree Sathya Sai Silks Order ID *</span>
                  </label>
                  <span className="text-[11px] text-[#0D3B4E] font-medium">
                    Order ID from invoice or SMS
                  </span>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={orderId}
                    onChange={(e) => {
                      setOrderId(e.target.value);
                      setVerificationResult(null);
                    }}
                    placeholder="e.g. SSS-2026-89421"
                    className="flex-1 bg-[#E6D7C3] border border-[#C85A3E]/60 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 font-mono focus:outline-hidden focus:border-[#5A6B44] uppercase"
                    required
                  />
                  <button
                    type="button"
                    onClick={handleVerifyOrderId}
                    disabled={isVerifying}
                    className="px-5 py-2.5 bg-[#5A6B44] hover:bg-[#5A6B44] text-white text-xs font-bold uppercase tracking-wider rounded-xl transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer disabled:bg-stone-400"
                  >
                    {isVerifying ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Verifying...</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Verify Order</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Quick session order picker helper */}
                {orders.length > 0 && (
                  <div className="pt-1 flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="text-stone-500">Pick from your placed orders:</span>
                    {orders.map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => {
                          setOrderId(o.id);
                          verifyPurchaser(o.id, product.id).then((res) => {
                            setVerificationResult(res);
                            if (res.verified && res.order) {
                              setAuthorName(res.order.shippingAddress.fullName);
                              setCity(`${res.order.shippingAddress.city}, ${res.order.shippingAddress.state}`);
                            }
                          });
                        }}
                        className="px-2.5 py-1 bg-[#E6D7C3] hover:bg-[#DCCAB2] border border-[#C85A3E]/60 rounded-lg font-mono text-[11px] text-stone-800 transition-colors cursor-pointer"
                      >
                        {o.id}
                      </button>
                    ))}
                  </div>
                )}

                {/* Verification result notification */}
                {verificationResult && (
                  <div
                    className={`p-3 rounded-xl flex items-center gap-2.5 text-xs ${
                      verificationResult.verified
                        ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                        : 'bg-rose-50 border border-rose-200 text-rose-800'
                    }`}
                  >
                    {verificationResult.verified ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    )}
                    <span>{verificationResult.message}</span>
                  </div>
                )}
              </div>

              {/* STEP 2: STAR RATING & EVALUATION */}
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-800 block mb-1.5">
                    Your Rating *
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(null)}
                        onClick={() => setRating(star)}
                        className="p-1 hover:scale-110 transition-transform cursor-pointer"
                      >
                        <Star
                          className={`w-7 h-7 ${
                            star <= (hoverRating || rating)
                              ? 'fill-current text-[#C85A3E]'
                              : 'text-stone-300'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-stone-800 ml-2">
                      {starLabels[hoverRating || rating]}
                    </span>
                  </div>
                </div>

                {/* Review Headline */}
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-800 block">
                    Review Headline (Summary) *
                  </label>
                  <input
                    type="text"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    placeholder="e.g. Magnificent Bridal Kanjeevaram with pure gold zari luster!"
                    className="w-full bg-[#F2E9DC] border border-[#C85A3E]/60 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 focus:outline-hidden focus:border-[#5A6B44]"
                    required
                  />
                </div>

                {/* Detailed Written Feedback */}
                <div className="space-y-1">
                  <label className="text-xs font-bold uppercase tracking-wider text-stone-800 block">
                    Detailed Written Feedback *
                  </label>
                  <textarea
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Please share details on the fabric hand-feel, zari luster, pleat fall, color precision, blouse piece, and boutique packaging..."
                    className="w-full bg-[#F2E9DC] border border-[#C85A3E]/60 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 focus:outline-hidden focus:border-[#5A6B44]"
                    required
                  />
                </div>

                {/* Patron Details: Name & City */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-stone-800 block">
                      Your Full Name *
                    </label>
                    <input
                      type="text"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder="e.g. Swathi Chennupati"
                      className="w-full bg-[#F2E9DC] border border-[#C85A3E]/60 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 focus:outline-hidden focus:border-[#5A6B44]"
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold uppercase tracking-wider text-stone-800 block">
                      City / Region *
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Tirupati / Hyderabad / Dallas, TX"
                      className="w-full bg-[#F2E9DC] border border-[#C85A3E]/60 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 focus:outline-hidden focus:border-[#5A6B44]"
                      required
                    />
                  </div>
                </div>
              </div>

              {formError && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-5 py-2.5 border border-[#C85A3E]/60 hover:bg-[#E6D7C3] text-stone-700 rounded-full font-semibold uppercase tracking-wider text-xs transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !verificationResult?.verified}
                  className="px-7 py-2.5 bg-[#5A6B44] hover:bg-[#5A6B44] disabled:bg-stone-400 text-white font-bold uppercase tracking-wider text-xs rounded-full shadow-sm transition-all flex items-center gap-2 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Saving to Firestore...</span>
                    </>
                  ) : (
                    <>
                      <span>Publish Verified Review</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* FILTER & SORT TOOLBAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 pb-2 border-b border-[#C85A3E]/40 text-xs">
        {/* Star Rating Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          <span className="text-stone-500 font-semibold flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5" />
            <span>Filter:</span>
          </span>
          <button
            type="button"
            onClick={() => setFilterRating('all')}
            className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
              filterRating === 'all'
                ? 'bg-[#5A6B44] text-white border-[#5A6B44] shadow-xs'
                : 'bg-[#F2E9DC] text-stone-700 border-[#C85A3E]/40 hover:border-[#C85A3E]'
            }`}
          >
            All ({productReviews.length})
          </button>
          {[5, 4, 3, 2, 1].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilterRating(s)}
              className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-all flex items-center gap-1 cursor-pointer ${
                filterRating === s
                  ? 'bg-[#5A6B44] text-white border-[#5A6B44] shadow-xs'
                  : 'bg-[#F2E9DC] text-stone-700 border-[#C85A3E]/40 hover:border-[#C85A3E]'
              }`}
            >
              <span>{s}</span>
              <Star className="w-3 h-3 fill-current text-[#C85A3E]" />
            </button>
          ))}
        </div>

        {/* Sort Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-stone-500 font-semibold">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-[#F2E9DC] border border-[#C85A3E]/40 rounded-lg px-2.5 py-1 text-xs text-stone-800 font-medium focus:outline-hidden focus:border-[#5A6B44] cursor-pointer"
          >
            <option value="newest">Most Recent</option>
            <option value="highest">Highest Rating</option>
            <option value="helpful">Most Helpful</option>
          </select>
        </div>
      </div>

      {/* REVIEWS LIST */}
      {displayedReviews.length === 0 ? (
        <div className="text-center py-12 bg-[#F2E9DC] rounded-2xl border border-[#C85A3E]/40 space-y-3">
          <ShoppingBag className="w-12 h-12 text-stone-300 mx-auto" />
          <h4 className="text-sm sm:text-base font-serif font-bold text-stone-800">
            {filterRating !== 'all' ? `No ${filterRating}-Star Reviews Found` : 'No Customer Reviews Yet'}
          </h4>
          <p className="text-xs text-stone-500 max-w-md mx-auto">
            {filterRating !== 'all'
              ? 'Try selecting another star rating filter or viewing all reviews.'
              : 'Have you purchased this creation? Share your feedback with your Sree Sathya Sai Silks Order ID.'}
          </p>
          <button
            type="button"
            onClick={() => setIsFormOpen(true)}
            className="px-5 py-2 bg-[#5A6B44] hover:bg-[#5A6B44] text-white text-xs font-semibold uppercase tracking-wider rounded-full transition-colors cursor-pointer"
          >
            Write a Review
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {displayedReviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-[#F2E9DC] p-5 sm:p-6 rounded-2xl border border-[#C85A3E]/40 shadow-2xs space-y-3"
            >
              {/* Header: Author + Verified Badge + Date */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#C85A3E]/25">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[#F2E9DC] text-[#0D3B4E] border border-[#C85A3E]/40 flex items-center justify-center font-serif font-bold text-xs shrink-0">
                    {rev.author
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs text-stone-900">{rev.author}</span>
                      <span className="text-[10px] text-stone-400 font-normal">· {rev.city}</span>
                    </div>
                    {rev.verifiedPurchase && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.2 rounded-full border border-emerald-200 mt-0.5">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>Verified Sree Sathya Sai Silks Patron</span>
                        {rev.orderId && (
                          <span className="font-mono text-emerald-700 ml-1">({rev.orderId})</span>
                        )}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {/* Rating Stars */}
                  <div className="flex items-center gap-1 text-[#C85A3E]">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < rev.rating ? 'fill-current text-[#C85A3E]' : 'text-stone-200'
                        }`}
                      />
                    ))}
                    <span className="text-xs text-stone-700 font-bold ml-1 tabular-nums">
                      {rev.rating}.0
                    </span>
                  </div>
                  <span className="text-[11px] text-stone-400">· {rev.date}</span>
                </div>
              </div>

              {/* Review Content */}
              <div className="space-y-1.5">
                {rev.reviewTitle && (
                  <h4 className="font-serif font-bold text-sm text-stone-900">
                    {rev.reviewTitle}
                  </h4>
                )}
                <p className="text-xs text-stone-700 leading-relaxed font-light">
                  "{rev.comment}"
                </p>
              </div>

              {/* Helpful vote CTA */}
              <div className="pt-2 flex items-center justify-between text-xs text-stone-500">
                <span className="text-[11px]">Was this feedback helpful to you?</span>
                <button
                  type="button"
                  onClick={() => handleHelpfulVote(rev.id)}
                  className="flex items-center gap-1.5 px-3 py-1 bg-[#E6D7C3] hover:bg-[#E6D7C3] border border-[#C85A3E]/40 rounded-full text-[11px] text-stone-700 font-medium transition-colors cursor-pointer"
                >
                  <ThumbsUp className="w-3 h-3 text-stone-400" />
                  <span>Helpful ({helpfulVotes[rev.id] || rev.helpfulCount || 0})</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};
