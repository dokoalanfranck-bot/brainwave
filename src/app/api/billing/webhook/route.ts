import { NextRequest, NextResponse } from "next/server";
import { getStripe, PLANS, PlanKey } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";

// POST /api/billing/webhook — Handle Stripe webhook events
export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing stripe-signature header" },
      { status: 400 }
    );
  }

  let event;
  try {
    event = getStripe().webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 400 }
    );
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object;
        const userId = session.metadata?.userId;
        const plan = session.metadata?.plan as PlanKey;

        if (userId && plan && PLANS[plan]) {
          const subscriptionId =
            typeof session.subscription === "string"
              ? session.subscription
              : session.subscription?.id;

          await prisma.subscription.upsert({
            where: { userId },
            update: {
              stripeSubscriptionId: subscriptionId || null,
              stripeCustomerId:
                typeof session.customer === "string"
                  ? session.customer
                  : session.customer?.id || null,
              plan,
              status: "active",
              conversationsLimit: PLANS[plan].conversations,
              conversationsUsed: 0,
            },
            create: {
              userId,
              stripeSubscriptionId: subscriptionId || null,
              stripeCustomerId:
                typeof session.customer === "string"
                  ? session.customer
                  : session.customer?.id || null,
              plan,
              status: "active",
              conversationsLimit: PLANS[plan].conversations,
              conversationsUsed: 0,
            },
          });
        }
        break;
      }

      case "customer.subscription.updated": {
        const sub = event.data.object as unknown as Record<string, unknown>;
        const stripeSubId = sub.id as string;

        const existingSub = await prisma.subscription.findFirst({
          where: { stripeSubscriptionId: stripeSubId },
        });

        if (existingSub) {
          const status = sub.status as string;
          await prisma.subscription.update({
            where: { id: existingSub.id },
            data: {
              status:
                status === "active" ? "active" : status === "past_due" ? "past_due" : "canceled",
              currentPeriodStart: new Date(
                (sub.current_period_start as number) * 1000
              ),
              currentPeriodEnd: new Date(
                (sub.current_period_end as number) * 1000
              ),
            },
          });
        }
        break;
      }

      case "customer.subscription.deleted": {
        const deletedSub = event.data.object as unknown as Record<string, unknown>;
        const stripeSubId = deletedSub.id as string;

        await prisma.subscription.updateMany({
          where: { stripeSubscriptionId: stripeSubId },
          data: {
            status: "canceled",
            plan: "free",
            conversationsLimit: 50,
          },
        });
        break;
      }

      case "invoice.payment_failed": {
        const invoice = event.data.object as unknown as Record<string, unknown>;
        const customer = invoice.customer;
        const customerId =
          typeof customer === "string"
            ? customer
            : (customer as Record<string, unknown> | null)?.id as string | undefined;

        if (customerId) {
          await prisma.subscription.updateMany({
            where: { stripeCustomerId: customerId },
            data: { status: "past_due" },
          });
        }
        break;
      }
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Webhook processing error:", error);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
