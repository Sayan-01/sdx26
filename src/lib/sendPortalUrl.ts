import { transporter } from "./sendOtpViaNodeMailer";


export const sendPortalUrl = async (email: string, name: string, portalUrl: string) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Your Project Portal Link",
    text: `Hay ${name}, you've been invited to your project portal, your project Portal Link is: ${portalUrl}`,
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true, message: "Email sent successfully" };
  } catch (error) {
    console.error("Email sending failed:", error);
    return { success: false, message: "Email sending failed" };
  }
}; 

export const sendInviteEmaill = async (email: string, name: string, inviteLink: string) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Your Invitation Link",
    text: `Hay ${name}, you've been invited to your agency, your invitation Link is: ${inviteLink}`,
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true, message: "Email sent successfully" };
  } catch (error) {
    console.error("Email sending failed:", error);
    return { success: false, message: "Email sending failed" };
  }
};

export const sendPaymentReportedEmail = async (params: {
  email: string;
  agencyName: string;
  clientName: string;
  projectName: string;
  milestoneTitle: string;
  amount: number;
  reference: string;
  dashboardUrl: string;
}) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: params.email,
    subject: `Payment Reported: ${params.milestoneTitle} (${params.projectName})`,
    text: `Hi ${params.agencyName},\n\n${params.clientName} says payment is done for milestone "${params.milestoneTitle}" ($${params.amount}) in project "${params.projectName}".\n\nTransaction Reference (UTR/UPI Ref): ${params.reference}\n\nPlease verify in your bank/UPI app and mark as paid or reject here: ${params.dashboardUrl}`,
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error("Payment reported email failed:", error);
    return { success: false };
  }
};

export const sendDeliverableUnlockedEmail = async (params: {
  email: string;
  clientName: string;
  projectName: string;
  milestoneTitle: string;
  portalFilesUrl: string;
}) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: params.email,
    subject: `Deliverable Unlocked: ${params.milestoneTitle} (${params.projectName})`,
    text: `Hi ${params.clientName},\n\nYour payment for milestone "${params.milestoneTitle}" in project "${params.projectName}" has been verified. Your deliverable is now unlocked!\n\nDownload your files here: ${params.portalFilesUrl}`,
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error("Deliverable unlocked email failed:", error);
    return { success: false };
  }
};

export const sendPaymentRejectedEmail = async (params: {
  email: string;
  clientName: string;
  projectName: string;
  milestoneTitle: string;
  reason: string;
  portalPaymentsUrl: string;
}) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: params.email,
    subject: `Payment Verification Failed: ${params.milestoneTitle}`,
    text: `Hi ${params.clientName},\n\nYour reported payment for milestone "${params.milestoneTitle}" in project "${params.projectName}" could not be verified.\n\nReason: ${params.reason}\n\nYou can submit the payment reference again here: ${params.portalPaymentsUrl}`,
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error("Payment rejected email failed:", error);
    return { success: false };
  }
};