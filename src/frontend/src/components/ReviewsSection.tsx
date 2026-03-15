const reviews = [
  {
    name: "Rahul Sharma",
    avatar: "RS",
    rating: 4,
    date: "March 2026",
    text: "Amazing collection of videos! The Premium Pack is totally worth it. Got all the content I needed at a great price.",
    pack: "Premium Pack",
  },
  {
    name: "Priya Verma",
    avatar: "PV",
    rating: 4,
    date: "February 2026",
    text: "Super easy to buy and the WhatsApp support is very helpful. Delivery was quick and videos are high quality.",
    pack: "Standard Pack",
  },
  {
    name: "Amit Patel",
    avatar: "AP",
    rating: 4,
    date: "February 2026",
    text: "The Special Offer with 1000+ videos is unbelievable value. Payment was smooth through Google Pay. Highly recommend!",
    pack: "Special Offer",
  },
  {
    name: "Sneha Rao",
    avatar: "SR",
    rating: 4,
    date: "January 2026",
    text: "Started with the Starter Pack and loved it so much I upgraded to Premium. Great experience overall.",
    pack: "Starter Pack",
  },
  {
    name: "Vikram Singh",
    avatar: "VS",
    rating: 4,
    date: "January 2026",
    text: "Very good platform. The bundle variety is impressive and the admin responds fast on WhatsApp. Will buy again.",
    pack: "Premium Pack",
  },
  {
    name: "Meena Joshi",
    avatar: "MJ",
    rating: 4,
    date: "December 2025",
    text: "Smooth payment process via PhonePe. Got my video bundle access quickly. Happy with the purchase!",
    pack: "Standard Pack",
  },
];

function StarRating({ rating, max = 5 }: { rating: number; max?: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${rating} out of ${max} stars`}>
      {Array.from({ length: max }).map((_, i) => (
        <svg
          // biome-ignore lint/suspicious/noArrayIndexKey: star positions are stable
          key={i}
          className={`w-4 h-4 ${
            i < rating
              ? "text-amber-400 fill-amber-400"
              : "text-muted-foreground/30 fill-muted-foreground/10"
          }`}
          viewBox="0 0 20 20"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export function ReviewsSection() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      {/* Header */}
      <div className="mb-10 text-center">
        <h2 className="font-display font-bold text-3xl sm:text-4xl text-foreground mb-2">
          What Our <span className="text-gradient-amber">Customers Say</span>
        </h2>
        <p className="text-muted-foreground">
          Trusted by hundreds of happy buyers
        </p>
        <div className="flex items-center justify-center gap-2 mt-3">
          <StarRating rating={4} />
          <span className="text-sm font-semibold text-foreground">4.0 / 5</span>
          <span className="text-sm text-muted-foreground">
            ({reviews.length * 18}+ reviews)
          </span>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {reviews.map((review, i) => (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: review positions are stable
            key={i}
            data-ocid={`reviews.item.${i + 1}`}
            className="bg-card border border-border rounded-xl p-5 flex flex-col gap-3 hover:border-amber-500/40 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-amber-500/20 text-amber-400 font-bold text-sm flex items-center justify-center shrink-0">
                {review.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-foreground truncate">
                  {review.name}
                </p>
                <p className="text-xs text-muted-foreground">{review.date}</p>
              </div>
              <span className="text-xs bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-full shrink-0">
                {review.pack}
              </span>
            </div>
            <StarRating rating={review.rating} />
            <p className="text-sm text-muted-foreground leading-relaxed">
              {review.text}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
