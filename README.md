# 🧠 Brainwave AI

**AI-Powered Customer Support Chatbot SaaS**

Turn your knowledge base into an intelligent 24/7 support agent. Brainwave AI lets businesses deploy custom AI chatbots that learn from their documentation, handle customer queries, and escalate when needed.

---

## Features

- **AI Chat Agent** — Powered by GPT-4o-mini with custom instructions, tone, and knowledge context
- **Knowledge Base** — Upload URLs or text, automatically chunked and vectorized for retrieval
- **Embeddable Widget** — One-line script install for any website, fully customizable
- **Real-time Analytics** — Conversation metrics, satisfaction tracking, top questions
- **Auto-Escalation** — Detects frustrated users and escalates with email notifications
- **Subscription Billing** — Stripe integration with 4 tiers (Free / Starter / Growth / Business)
- **Rate Limiting** — Built-in abuse protection on all API endpoints
- **Multi-tenant** — Each user gets their own agent, knowledge base, and analytics

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS v3 |
| Database | PostgreSQL + Prisma v5 |
| Auth | NextAuth v4 (JWT, Credentials, Google, GitHub) |
| AI | OpenAI GPT-4o-mini + text-embedding-3-small |
| Billing | Stripe Checkout + Webhooks |
| Email | Resend (optional, for escalation) |
| Deployment | Vercel |

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL database (local or hosted — e.g. [Neon](https://neon.tech), [Supabase](https://supabase.com), [Railway](https://railway.app))
- OpenAI API key
- Stripe account (for billing)

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd brainwave
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials:

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `NEXTAUTH_URL` | ✅ | Your app URL (http://localhost:3000 for dev) |
| `NEXTAUTH_SECRET` | ✅ | Random secret (`openssl rand -base64 32`) |
| `OPENAI_API_KEY` | ✅ | OpenAI API key |
| `STRIPE_SECRET_KEY` | ⚡ | Stripe secret key (for billing) |
| `STRIPE_WEBHOOK_SECRET` | ⚡ | Stripe webhook signing secret |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | ⚡ | Stripe publishable key |
| `STRIPE_STARTER_PRICE_ID` | ⚡ | Stripe price ID for Starter plan |
| `STRIPE_GROWTH_PRICE_ID` | ⚡ | Stripe price ID for Growth plan |
| `STRIPE_BUSINESS_PRICE_ID` | ⚡ | Stripe price ID for Business plan |
| `GOOGLE_CLIENT_ID` | 📎 | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | 📎 | Google OAuth client secret |
| `GITHUB_ID` | 📎 | GitHub OAuth app ID |
| `GITHUB_SECRET` | 📎 | GitHub OAuth app secret |
| `RESEND_API_KEY` | 📎 | Resend API key (for escalation emails) |
| `EMAIL_FROM` | 📎 | Sender email address |

✅ = Required, ⚡ = Required for billing, 📎 = Optional

### 3. Setup Database

```bash
npx prisma migrate dev --name init
npx prisma generate
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — register an account and you're ready to go.

## Project Structure

```
brainwave/
├── prisma/
│   └── schema.prisma          # Database schema
├── public/
│   └── widget.js              # Embeddable chat widget
├── src/
│   ├── app/
│   │   ├── page.tsx           # Landing page
│   │   ├── login/             # Login page
│   │   ├── register/          # Registration page
│   │   ├── dashboard/         # Protected dashboard
│   │   │   ├── page.tsx       # Overview
│   │   │   ├── analytics/     # Analytics & metrics
│   │   │   ├── conversations/ # Conversation viewer
│   │   │   ├── knowledge-base/# Knowledge management
│   │   │   ├── settings/      # Agent settings
│   │   │   └── widget/        # Widget setup & embed code
│   │   └── api/
│   │       ├── auth/          # NextAuth + registration
│   │       ├── chat/          # Chat endpoint (widget uses this)
│   │       ├── agents/        # Agent CRUD
│   │       ├── analytics/     # Analytics data
│   │       ├── billing/       # Stripe checkout + webhooks
│   │       ├── conversations/ # Conversation management
│   │       ├── dashboard/     # Dashboard stats
│   │       └── knowledge/     # Knowledge base operations
│   ├── components/
│   │   └── providers.tsx      # Session provider
│   └── lib/
│       ├── auth.ts            # NextAuth configuration
│       ├── email.ts           # Escalation email sender
│       ├── embeddings.ts      # Vector embeddings & search
│       ├── openai.ts          # AI response generation
│       ├── prisma.ts          # Database client
│       ├── rate-limit.ts      # Rate limiting
│       └── stripe.ts          # Stripe billing
├── .env.example               # Environment template
├── vercel.json                # Vercel deployment config
└── package.json
```

## Widget Installation

After creating your account, go to **Dashboard → Widget Setup** and copy the embed code:

```html
<script
  src="https://your-domain.com/widget.js"
  data-agent-id="YOUR_AGENT_ID"
  data-color="#4f46e5"
  data-position="right"
></script>
```

Place it before `</body>` on any page of your website.

## Deployment to Vercel

1. Push your code to GitHub
2. Import the repository in [Vercel](https://vercel.com)
3. Add all environment variables from `.env.example`
4. Deploy — Vercel auto-detects Next.js and runs `prisma generate` before build

### Stripe Webhook Setup

After deploying, create a webhook in Stripe Dashboard:
- **Endpoint URL**: `https://your-domain.com/api/billing/webhook`
- **Events**: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_succeeded`

## Pricing Plans

| Plan | Price | Conversations/mo | Features |
|------|-------|-------------------|----------|
| Free | $0 | 50 | Basic AI chat, 1 agent |
| Starter | $49/mo | 500 | Knowledge base, custom branding |
| Growth | $149/mo | 2,000 | Analytics, email escalation |
| Business | $399/mo | 10,000 | Priority support, API access |

## License

MIT
