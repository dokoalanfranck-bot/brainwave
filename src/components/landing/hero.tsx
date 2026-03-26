import Link from "next/link";

export function Hero() {
  return (
    <section className="relative pt-32 pb-20 overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-brand-50 via-white to-purple-50" />
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-brand-400/10 rounded-full blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-4xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-100 text-brand-700 text-sm font-medium mb-8">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            Now in public beta — 500+ businesses already using it
          </div>

          {/* Headline */}
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-gray-900 mb-6">
            Your AI Support Agent
            <br />
            <span className="gradient-text">That Never Sleeps</span>
          </h1>

          {/* Subheadline */}
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10 leading-relaxed">
            Upload your docs, FAQ, or website — get an AI agent that answers
            your customers <strong>24/7</strong> with{" "}
            <strong>95% accuracy</strong>. Setup in 5 minutes. No code required.
          </p>

          {/* CTA buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link
              href="/register"
              className="inline-flex items-center justify-center gap-2 text-lg font-semibold text-white gradient-bg px-8 py-4 rounded-xl hover:opacity-90 transition shadow-xl shadow-brand-500/30"
            >
              Start Free — No Credit Card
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
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2 text-lg font-semibold text-gray-700 bg-white px-8 py-4 rounded-xl border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition"
            >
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
                  d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15.91 11.672a.375.375 0 010 .656l-5.603 3.113a.375.375 0 01-.557-.328V8.887c0-.286.307-.466.557-.327l5.603 3.112z"
                />
              </svg>
              Watch Demo
            </a>
          </div>

          {/* Social proof */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div
                    key={i}
                    className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-purple-400 border-2 border-white flex items-center justify-center text-white text-xs font-bold"
                  >
                    {String.fromCharCode(64 + i)}
                  </div>
                ))}
              </div>
              <span className="ml-2">
                <strong className="text-gray-900">2,400+</strong> businesses
                trust us
              </span>
            </div>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <svg
                  key={i}
                  className="w-4 h-4 text-yellow-400 fill-current"
                  viewBox="0 0 20 20"
                >
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
              <span>
                <strong className="text-gray-900">4.9/5</strong> average rating
              </span>
            </div>
          </div>
        </div>

        {/* Hero image / Mock dashboard */}
        <div className="mt-16 relative">
          <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent z-10 pointer-events-none" />
          <div className="relative bg-gray-900 rounded-2xl shadow-2xl border border-gray-800 overflow-hidden mx-auto max-w-5xl">
            {/* Browser chrome */}
            <div className="flex items-center gap-2 px-4 py-3 bg-gray-800 border-b border-gray-700">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
              </div>
              <div className="flex-1 flex justify-center">
                <div className="bg-gray-700 rounded-md px-4 py-1 text-xs text-gray-400">
                  app.brainwave.ai/dashboard
                </div>
              </div>
            </div>
            {/* Dashboard mock */}
            <div className="p-6 space-y-4">
              <div className="flex gap-4">
                {/* Sidebar */}
                <div className="w-48 space-y-2 hidden md:block">
                  {[
                    "Dashboard",
                    "Knowledge Base",
                    "Conversations",
                    "Analytics",
                    "Settings",
                  ].map((item, i) => (
                    <div
                      key={item}
                      className={`px-3 py-2 rounded-lg text-sm ${
                        i === 0
                          ? "bg-brand-600 text-white"
                          : "text-gray-400 hover:text-gray-200"
                      }`}
                    >
                      {item}
                    </div>
                  ))}
                </div>
                {/* Main content */}
                <div className="flex-1 space-y-4">
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      {
                        label: "Conversations Today",
                        value: "1,284",
                        change: "+12%",
                      },
                      {
                        label: "Resolution Rate",
                        value: "94.7%",
                        change: "+3.2%",
                      },
                      {
                        label: "Avg Response Time",
                        value: "1.2s",
                        change: "-45%",
                      },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="bg-gray-800 rounded-lg p-4"
                      >
                        <div className="text-xs text-gray-500">
                          {stat.label}
                        </div>
                        <div className="text-xl font-bold text-white mt-1">
                          {stat.value}
                        </div>
                        <div className="text-xs text-green-400 mt-1">
                          {stat.change}
                        </div>
                      </div>
                    ))}
                  </div>
                  {/* Chat preview */}
                  <div className="bg-gray-800 rounded-lg p-4">
                    <div className="text-sm text-gray-400 mb-3">
                      Live Conversations
                    </div>
                    <div className="space-y-3">
                      <div className="flex gap-3">
                        <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          C
                        </div>
                        <div className="bg-gray-700 rounded-lg px-3 py-2 text-sm text-gray-200">
                          How do I reset my password?
                        </div>
                      </div>
                      <div className="flex gap-3 justify-end">
                        <div className="bg-brand-600 rounded-lg px-3 py-2 text-sm text-white max-w-sm">
                          Sure! Go to Settings → Security → Reset Password. You
                          will receive a confirmation email. Need more help?
                        </div>
                        <div className="w-8 h-8 gradient-bg rounded-full flex items-center justify-center flex-shrink-0">
                          <svg
                            className="w-4 h-4 text-white"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth={2}
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
                            />
                          </svg>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
