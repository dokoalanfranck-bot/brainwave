import Link from "next/link";

export function CTA() {
  return (
    <section className="py-24 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="gradient-bg rounded-3xl p-12 md:p-16 shadow-2xl shadow-brand-500/20">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">
            Stop Losing Customers to Slow Support
          </h2>
          <p className="text-lg text-white/80 mb-8 max-w-xl mx-auto">
            Join 2,400+ businesses that use Brainwave AI to answer customers
            instantly. Free 14-day trial.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 text-lg font-semibold text-brand-700 bg-white px-8 py-4 rounded-xl hover:bg-gray-100 transition shadow-lg"
            >
              Start Free Trial
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                />
              </svg>
            </Link>
          </div>
          <p className="text-white/60 text-sm mt-4">
            No credit card required &middot; Setup in 5 minutes
          </p>
        </div>
      </div>
    </section>
  );
}
