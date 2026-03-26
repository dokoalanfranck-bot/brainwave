import Link from "next/link";

const plans = [
  {
    name: "Starter",
    price: 49,
    description: "Perfect for small websites and startups",
    features: [
      "1 AI Agent",
      "500 conversations/month",
      "Upload up to 50 pages",
      "Chat widget",
      "Email support",
      "Basic analytics",
    ],
    cta: "Start Free Trial",
    popular: false,
  },
  {
    name: "Growth",
    price: 149,
    description: "For growing businesses with real support volume",
    features: [
      "3 AI Agents",
      "2,000 conversations/month",
      "Upload up to 500 pages",
      "Chat widget + Email bot",
      "Slack integration",
      "Advanced analytics",
      "Custom branding",
      "Priority support",
    ],
    cta: "Start Free Trial",
    popular: true,
  },
  {
    name: "Business",
    price: 399,
    description: "For teams that need enterprise-level automation",
    features: [
      "Unlimited AI Agents",
      "10,000 conversations/month",
      "Unlimited pages",
      "All integrations",
      "API access",
      "Team management",
      "Custom AI training",
      "Dedicated account manager",
      "SLA guarantee",
    ],
    cta: "Start Free Trial",
    popular: false,
  },
];

export function Pricing() {
  return (
    <section id="pricing" className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="text-brand-600 font-semibold text-sm uppercase tracking-wider mb-3">
            Pricing
          </div>
          <h2 className="text-4xl font-extrabold text-gray-900 mb-4">
            Cheaper Than One Support Agent
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            14-day free trial. No credit card required. Cancel anytime.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 items-start">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-2xl p-8 ${
                plan.popular
                  ? "bg-white shadow-xl border-2 border-brand-500 scale-105"
                  : "bg-white shadow-sm border border-gray-200"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 gradient-bg text-white text-sm font-semibold px-4 py-1 rounded-full">
                  Most Popular
                </div>
              )}
              <div className="mb-6">
                <h3 className="text-xl font-bold text-gray-900">
                  {plan.name}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  {plan.description}
                </p>
              </div>
              <div className="mb-6">
                <span className="text-5xl font-extrabold text-gray-900">
                  ${plan.price}
                </span>
                <span className="text-gray-500 ml-1">/month</span>
              </div>
              <ul className="space-y-3 mb-8">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <svg
                      className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4.5 12.75l6 6 9-13.5"
                      />
                    </svg>
                    <span className="text-gray-700 text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/register"
                className={`block w-full text-center py-3 rounded-xl font-semibold transition ${
                  plan.popular
                    ? "gradient-bg text-white hover:opacity-90 shadow-lg shadow-brand-500/25"
                    : "bg-gray-100 text-gray-900 hover:bg-gray-200"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
