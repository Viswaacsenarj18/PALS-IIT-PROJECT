import nodemailer from "nodemailer";
import dotenv from "dotenv";
import { fileURLToPath } from "url";

dotenv.config({ path: fileURLToPath(new URL("../.env", import.meta.url)) });

const EMAIL_USER = process.env.EMAIL_USER?.trim();
const EMAIL_HOST = process.env.EMAIL_HOST?.trim() || "smtp.gmail.com";
const rawEmailPassword =
  process.env.EMAIL_PASSWORD?.trim() || process.env.EMAIL_PASS?.trim() || "";
const EMAIL_PASSWORD =
  EMAIL_HOST.toLowerCase().includes("gmail")
    ? rawEmailPassword.replace(/\s+/g, "")
    : rawEmailPassword;
const configuredPort = Number(process.env.EMAIL_PORT || 587);
const EMAIL_PORT = Number.isInteger(configuredPort) ? configuredPort : 587;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const transporter =
  EMAIL_USER && EMAIL_PASSWORD
    ? nodemailer.createTransport({
        host: EMAIL_HOST,
        port: EMAIL_PORT,
        secure: EMAIL_PORT === 465,
        auth: {
          user: EMAIL_USER,
          pass: EMAIL_PASSWORD,
        },
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 20000,
      })
    : null;

let lastEmailError = null;

export const getEmailDeliveryError = () => lastEmailError;

const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });

const formatDate = (value) =>
  new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Kolkata",
  });

if (!transporter) {
  lastEmailError =
    "Email service is not configured. Set EMAIL_USER and EMAIL_PASSWORD.";
  console.warn(
    "Email notifications are disabled: configure EMAIL_USER and EMAIL_PASSWORD (or EMAIL_PASS)."
  );
} else {
  transporter.verify((error) => {
    if (error) {
      lastEmailError = `SMTP verification failed: ${error.code || error.message}`;
      console.error("Email transporter verification failed:", error.message);
    } else {
      lastEmailError = null;
      console.log("Email transporter ready.");
    }
  });
}

const sendEmail = async ({ to, subject, html, text }, emailType) => {
  if (!transporter || !EMAIL_USER) {
    lastEmailError =
      "Email service is not configured. Set EMAIL_USER and EMAIL_PASSWORD.";
    console.error(`${emailType} email not sent: email service is not configured.`);
    return false;
  }

  if (!EMAIL_PATTERN.test(String(to || "").trim())) {
    lastEmailError = "Recipient email address is invalid.";
    console.error(`${emailType} email not sent: recipient address is invalid.`);
    return false;
  }

  try {
    const result = await transporter.sendMail({
      from: `"HillSmart" <${EMAIL_USER}>`,
      to: String(to).trim(),
      subject,
      html,
      text,
    });

    const accepted = result.accepted || [];
    if (
      !accepted.some(
        (recipient) =>
          String(recipient).trim().toLowerCase() === String(to).trim().toLowerCase()
      )
    ) {
      lastEmailError = "The mail server rejected the recipient.";
      console.error(`${emailType} email was rejected by the mail server.`);
      return false;
    }

    lastEmailError = null;
    console.log(`${emailType} email sent to ${String(to).trim()}.`);
    return true;
  } catch (error) {
    lastEmailError = `SMTP send failed: ${error.code || error.message}`;
    console.error(`${emailType} email failed:`, error.message);
    return false;
  }
};

export const sendRegistrationEmail = async ({
  ownerName,
  email,
  model,
  tractorNumber,
  horsepower,
  fuelType,
}) => {
  const safeOwnerName = escapeHtml(ownerName);
  const safeModel = escapeHtml(model);
  const safeTractorNumber = escapeHtml(tractorNumber);
  const safeFuelType = escapeHtml(fuelType);
  const safeHorsepower = escapeHtml(horsepower);

  return sendEmail(
    {
      to: email,
      subject: "HillSmart tractor registration confirmation",
      text: `Hello ${ownerName}, your ${model} (${tractorNumber}) has been registered on HillSmart.`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto">
          <h2>Tractor registered successfully</h2>
          <p>Hello <strong>${safeOwnerName}</strong>,</p>
          <p>Your tractor has been registered on HillSmart.</p>
          <ul>
            <li><strong>Model:</strong> ${safeModel}</li>
            <li><strong>Registration number:</strong> ${safeTractorNumber}</li>
            <li><strong>Horsepower:</strong> ${safeHorsepower} HP</li>
            <li><strong>Fuel type:</strong> ${safeFuelType}</li>
          </ul>
        </div>
      `,
    },
    "Tractor registration"
  );
};

export const sendRentalConfirmationEmail = async ({
  ownerEmail,
  ownerName,
  ownerPhone,
  renterName,
  renterEmail,
  model,
  tractorNumber,
  totalCost,
  startDate,
  endDate,
  rentalType,
  duration,
}) => {
  const safeOwnerName = escapeHtml(ownerName);
  const safeOwnerPhone = escapeHtml(ownerPhone);
  const safeRenterName = escapeHtml(renterName);
  const safeRenterEmail = escapeHtml(renterEmail);
  const safeModel = escapeHtml(model);
  const safeTractorNumber = escapeHtml(tractorNumber);
  const safeTotalCost = escapeHtml(totalCost);
  const safeRentalType = escapeHtml(rentalType);
  const safeDuration = escapeHtml(duration);
  const safeStartDate = escapeHtml(formatDate(startDate));
  const safeEndDate = escapeHtml(formatDate(endDate));

  const ownerEmailSent = sendEmail(
    {
      to: ownerEmail,
      subject: "HillSmart: your tractor has been rented",
      text: `${renterName} rented your ${model} (${tractorNumber}). Contact: ${renterEmail}. Total: INR ${totalCost}.`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto">
          <h2>New tractor rental</h2>
          <p>Hello <strong>${safeOwnerName}</strong>,</p>
          <p>Your tractor has been rented.</p>
          <ul>
            <li><strong>Renter:</strong> ${safeRenterName}</li>
            <li><strong>Renter email:</strong> ${safeRenterEmail}</li>
            <li><strong>Tractor:</strong> ${safeModel} (${safeTractorNumber})</li>
            <li><strong>Rental:</strong> ${safeDuration} ${safeRentalType}</li>
            <li><strong>Start:</strong> ${safeStartDate}</li>
            <li><strong>End:</strong> ${safeEndDate}</li>
            <li><strong>Total:</strong> INR ${safeTotalCost}</li>
          </ul>
        </div>
      `,
    },
    "Owner rental confirmation"
  );

  const renterEmailSent =
    String(ownerEmail).trim().toLowerCase() ===
    String(renterEmail).trim().toLowerCase()
      ? ownerEmailSent
      : sendEmail(
          {
            to: renterEmail,
            subject: "HillSmart: tractor rental confirmed",
            text: `Your rental of ${model} (${tractorNumber}) is confirmed. Owner: ${ownerName}, ${ownerPhone}. Total: INR ${totalCost}.`,
            html: `
              <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto">
                <h2>Your tractor rental is confirmed</h2>
                <p>Hello <strong>${safeRenterName}</strong>,</p>
                <ul>
                  <li><strong>Tractor:</strong> ${safeModel} (${safeTractorNumber})</li>
                  <li><strong>Owner:</strong> ${safeOwnerName}</li>
                  <li><strong>Owner phone:</strong> ${safeOwnerPhone || "Not provided"}</li>
                  <li><strong>Owner email:</strong> ${escapeHtml(ownerEmail)}</li>
                  <li><strong>Rental:</strong> ${safeDuration} ${safeRentalType}</li>
                  <li><strong>Start:</strong> ${safeStartDate}</li>
                  <li><strong>End:</strong> ${safeEndDate}</li>
                  <li><strong>Total:</strong> INR ${safeTotalCost}</li>
                </ul>
              </div>
            `,
          },
          "Renter rental confirmation"
        );

  const [ownerSent, renterSent] = await Promise.all([
    ownerEmailSent,
    renterEmailSent,
  ]);

  return {
    ownerEmailSent: ownerSent,
    renterEmailSent: renterSent,
    allSent: ownerSent && renterSent,
  };
};

export const sendPasswordResetEmail = async ({ email, name, resetUrl }) => {
  const safeName = escapeHtml(name);
  const safeResetUrl = escapeHtml(resetUrl);
  const sent = await sendEmail(
    {
      to: email,
      subject: "HillSmart password reset request",
      text: `Hello ${name}, use this link to reset your password. The link expires in 15 minutes: ${resetUrl}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto">
          <h2>Password reset request</h2>
          <p>Hello <strong>${safeName}</strong>,</p>
          <p>You requested a password reset. This link expires in 15 minutes.</p>
          <a href="${safeResetUrl}" style="background:#16834b;color:white;padding:12px 24px;text-decoration:none;border-radius:6px">
            Reset password
          </a>
        </div>
      `,
    },
    "Password reset"
  );

  if (!sent) {
    throw new Error("Password reset email could not be sent.");
  }
};
