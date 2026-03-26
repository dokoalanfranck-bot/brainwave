const steps = [
  {
    step: "01",
    title: "Upload Your Knowledge",
    description:
      "Drop your PDFs, paste your website URL, or type your FAQ. Our AI processes everything in under 2 minutes.",
    color: "from-blue-500 to-brand-600",
  },
  {
    step: "02",
    title: "Customize Your Agent",
    description:
      "Set your brand tone, colors, and personality. Your AI agent sounds exactly like your team.",
    color: "from-brand-600 to-purple-600",
  },
  {
    step: "03",
    title: "Embed & Go Live",
    description:
      "Copy one line of code. Paste it on your site. Your AI agent starts answering customers instantly.",
    color: "from-purple-600 to-pink-500",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <div className="text-brand-600 font-semibold text-sm uppercase tracking-wider mb-3">
            How It Works
          </div>
          <h2 className="text-4xl font-extrabold text-gray-900 mb-4">
            Live in 5 Minutes. Seriously.
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            No developers needed. No complex setup. Just results.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {steps.map((item, i) => (
            <div key={item.step} className="relative">
              {i < steps.length - 1 && (
                <div className="hidden md:block absolute top-12 left-full w-full h-0.5 bg-gradient-to-r from-gray-300 to-transparent -translate-x-1/2 z-0" />
              )}
              <div className="relative bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                <div
                  className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-r ${item.color} text-white text-lg font-bold mb-6`}
                >
                  {item.step}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
