"use server";

import { polar } from "@/lib/polar";
import { getClientSession } from "@/lib/client-session";
import prisma from "@/lib/db";
import { revalidatePath } from "next/cache";
import { sendPaymentReportedEmail } from "@/lib/sendPortalUrl";

export async function createPortalCheckout(data: { amount: number; milestoneId: string; title: string }) {
  const session = await getClientSession();

  if (!session) {
    throw new Error("Unauthorized");
  }

  try {
    const checkout = await polar.checkouts.create({
      projectName: "Project Milestone: " + data.title,
      successUrl: `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/portal/payments/success?milestoneId=${data.milestoneId}`,
      customerExternalId: session.clientId,
      customerEmail: session.clientEmail,
      prices: [
        {
          type: "fixed",
          priceAmount: Math.round(data.amount * 100), // convert to cents
          priceCurrency: "usd",
        } as any,
      ],
      metadata: {
        milestoneId: data.milestoneId,
        projectId: session.projectId,
        agencyId: session.agencyId,
        clientId: session.clientId,
      },
    } as any);

    return { url: checkout.url };
  } catch (error) {
    console.error("Polar Checkout Error:", error);
    return { error: "Failed to create checkout session" };
  }
}

export async function verifyMilestonePayment(milestoneId: string) {
  const session = await getClientSession();
  if (!session) throw new Error("Unauthorized");

  const milestone = await prisma.milestone.findUnique({
    where: { id: milestoneId },
    include: { payments: true },
  });

  if (!milestone) return { error: "Milestone not found" };

  // If already paid in DB, great
  if (milestone.status === "PAID" || milestone.payments?.status === "PAID") {
    return { paid: true };
  }

  // If not paid in DB yet, we could potentially check Polar API directly here
  // But for now, we'll just return the current status and let the webhook handle it
  // or the user refresh.
  
  return { paid: false };
}

export async function reportManualPayment(data: {
  milestoneId: string;
  reference: string;
  receiptUrl: string;
}) {
  const session = await getClientSession();
  if (!session) {
    return { error: "Unauthorized" };
  }

  const reference = data.reference?.trim();
  const receiptUrl = data.receiptUrl?.trim();

  if (!reference) {
    return { error: "Transaction reference (UTR/UPI ref) is required" };
  }
  if (!receiptUrl) {
    return { error: "Payment screenshot or slip is required" };
  }

  try {
    const milestone = await prisma.milestone.findFirst({
      where: {
        id: data.milestoneId,
        projectId: session.projectId,
        agencyId: session.agencyId,
      },
      include: {
        payments: true,
        project: {
          include: {
            agency: {
              include: {
                owner: { select: { id: true, name: true, email: true } },
              },
            },
            client: { select: { id: true, name: true, email: true } },
          },
        },
      },
    });

    if (!milestone) {
      return { error: "Milestone not found" };
    }

    if (milestone.status === "PAID" || milestone.payments?.status === "PAID") {
      return { error: "This milestone is already marked as paid" };
    }

    const payment = await prisma.payment.upsert({
      where: { milestoneId: milestone.id },
      create: {
        agencyId: session.agencyId,
        milestoneId: milestone.id,
        amount: milestone.amount || 0,
        status: "CLIENT_REPORTED",
        paymentMethod: "MANUAL",
        gatewayPaymentId: reference,
        receiptUrl,
        rejectionReason: null,
      },
      update: {
        status: "CLIENT_REPORTED",
        paymentMethod: "MANUAL",
        gatewayPaymentId: reference,
        receiptUrl,
        rejectionReason: null,
      },
    });

    const clientName = milestone.project.client?.name || "Client";
    const owner = milestone.project.agency?.owner;

    // Step 6: In-app notification to agency
    if (owner) {
      await prisma.notification.create({
        data: {
          agencyId: session.agencyId,
          projectId: session.projectId,
          recipientUserId: owner.id,
          type: "PAYMENT_REPORTED",
          title: "Client says payment done, verify now",
          body: `${clientName} reported payment for "${milestone.title}" (Ref: ${reference}). Please verify in your bank/UPI app.`,
          entityType: "PAYMENT",
          entityId: payment.id,
        },
      });
    }

    await prisma.activityLog.create({
      data: {
        agencyId: session.agencyId,
        projectId: session.projectId,
        actorClientId: session.clientId,
        action: `reported payment for milestone "${milestone.title}" (Ref: ${reference}) — pending verification`,
        entityType: "PAYMENT",
        entityId: payment.id,
        metadata: {
          label: milestone.title,
          reference,
          receiptUrl,
        },
      },
    });

    // Step 6: Email notification to agency
    if (owner?.email) {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
      await sendPaymentReportedEmail({
        email: owner.email,
        agencyName: milestone.project.agency.name || owner.name || "Agency",
        clientName,
        projectName: milestone.project.name,
        milestoneTitle: milestone.title,
        amount: Number(milestone.amount || 0),
        reference,
        dashboardUrl: `${baseUrl}/dashboard/projects/${session.projectId}/milestones`,
      });
    }

    revalidatePath("/portal/payments");
    revalidatePath("/portal/milestones");
    revalidatePath(`/dashboard/projects/${session.projectId}/milestones`);

    return {
      success: true,
      payment: {
        id: payment.id,
        status: payment.status,
        gatewayPaymentId: payment.gatewayPaymentId,
        receiptUrl: payment.receiptUrl,
      },
    };
  } catch (error) {
    console.error("Report manual payment error:", error);
    return { error: "Failed to submit payment report" };
  }
}
