
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import sql from "@/lib/db/neon";
import { getCurrentUser } from "@/lib/auth";

export const runtime = "nodejs";

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // 1. Authenticate staff/admin
    const me = await getCurrentUser();

    if (!me?.isStaff) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    // 2. Validate request body
    const body = await request.json();

    const replyMessage = String(body?.message || "").trim();
    const customSubject = String(body?.subject || "").trim();

    if (!replyMessage) {
      return NextResponse.json(
        { error: "Reply message is required." },
        { status: 400 }
      );
    }

    const messageId = Number(params.id);

    if (!Number.isInteger(messageId) || messageId <= 0) {
      return NextResponse.json(
        { error: "Invalid message ID." },
        { status: 400 }
      );
    }

    // 3. Read Gmail environment variables
    const gmailUser = (
      process.env.GMAIL_USER ||
      process.env.SMTP_USER ||
      process.env.EMAIL_USER ||
      ""
    ).trim();

    const gmailPass = (
      process.env.GMAIL_APP_PASSWORD ||
      process.env.GMAIL_PASS ||
      process.env.SMTP_PASS ||
      process.env.EMAIL_PASS ||
      ""
    ).replace(/\s+/g, "");

    // Safe diagnostic logs - never log the password
    console.log("GMAIL CONFIG CHECK:", {
      gmailUserExists: !!gmailUser,
      gmailPasswordExists: !!gmailPass,
      gmailUser: gmailUser || "MISSING",
      nodeEnv: process.env.NODE_ENV,
    });

    if (!gmailUser || !gmailPass) {
      return NextResponse.json(
        {
          error:
            "Gmail is not configured. Set GMAIL_USER and GMAIL_APP_PASSWORD in your environment variables. Check your .env.local file and restart the server.",
        },
        { status: 500 }
      );
    }

    // 4. Get original customer message
    const rows = await sql`
      SELECT id, name, email, subject, message
      FROM contact_messages
      WHERE id = ${messageId}::int
      LIMIT 1
    `;

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Message not found." },
        { status: 404 }
      );
    }

    const contactMsg = rows[0];

    if (!contactMsg.email) {
      return NextResponse.json(
        { error: "Customer email address is missing." },
        { status: 400 }
      );
    }

    // 5. Get business contact settings
    let phone = "0938 585 9744";
    let address = "Available on FoodPanda & GrabFood";
    let businessHours = "Monday - Sunday, 9:00 AM - 9:00 PM";

    try {
      const settings = await sql`
        SELECT phone, address, business_hours
        FROM contact_settings
        ORDER BY id DESC
        LIMIT 1
      `;

      if (settings[0]) {
        if (settings[0].phone) {
          phone = settings[0].phone;
        }

        if (settings[0].address) {
          address = settings[0].address;
        }

        if (settings[0].business_hours) {
          businessHours = settings[0].business_hours;
        }
      }
    } catch (error) {
      console.warn(
        "Unable to load contact settings. Using defaults."
      );
    }

    // 6. Prepare email content
    const subject =
      customSubject ||
      `Reply to your inquiry: ${
        contactMsg.subject || "Customer Support"
      }`;

    const customerName = contactMsg.name || "Customer";

    const plainText = [
      `Hi ${customerName},`,
      "",
      replyMessage,
      "",
      "---",
      "Kuya Jun's Atchup Sabaw Eatery",
      `Phone: ${phone}`,
      `Email: ${gmailUser}`,
      `Hours: ${businessHours}`,
      "",
      `Your original message (${
        contactMsg.subject || "Inquiry"
      }):`,
      contactMsg.message || "",
    ].join("\n");

    const htmlReply = escapeHtml(replyMessage).replace(
      /\r?\n/g,
      "<br />"
    );

    const htmlOriginal = escapeHtml(
      contactMsg.message || ""
    ).replace(/\r?\n/g, "<br />");

    const htmlBody = `
      <!DOCTYPE html>
      <html>
        <body style="margin:0;padding:0;background-color:#faf5ef;font-family:Arial,Helvetica,sans-serif;color:#2d1810;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#faf5ef;padding:28px 12px;">
            <tr>
              <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e7e5e4;">

                  <tr>
                    <td style="background-color:#2d1810;padding:24px 28px;">
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                        <tr>
                          <td width="52" valign="middle">
                            <div style="width:42px;height:42px;border-radius:50%;background-color:#c17817;color:#ffffff;font-weight:bold;font-size:16px;line-height:42px;text-align:center;">
                              KJ
                            </div>
                          </td>
                          <td valign="middle">
                            <div style="color:#ffffff;font-size:19px;font-weight:bold;">
                              Kuya Jun's Atchup Sabaw Eatery
                            </div>
                            <div style="color:#f5e6d3;font-size:12px;margin-top:2px;">
                              Customer Support Reply
                            </div>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <tr>
                    <td style="height:4px;background-color:#c17817;"></td>
                  </tr>

                  <tr>
                    <td style="padding:28px;font-size:15px;line-height:1.65;color:#2d1810;">
                      <p style="margin:0 0 16px 0;">
                        Hi <strong>${escapeHtml(customerName)}</strong>,
                      </p>

                      <div style="margin:0 0 24px 0;color:#44403c;">
                        ${htmlReply}
                      </div>

                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#faf5ef;border-left:4px solid #c17817;border-radius:6px;">
                        <tr>
                          <td style="padding:14px 16px;font-size:13px;line-height:1.5;color:#57534e;">
                            <div style="font-weight:bold;color:#2d1810;margin-bottom:4px;">
                              Your original message &mdash;
                              ${escapeHtml(contactMsg.subject || "Inquiry")}
                            </div>
                            <div>${htmlOriginal}</div>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <tr>
                    <td style="background-color:#f5e6d3;padding:18px 28px;font-size:12px;line-height:1.6;color:#5c3a2e;border-top:1px solid #e7e5e4;">
                      <div style="font-weight:bold;color:#2d1810;margin-bottom:4px;">
                        Kuya Jun's Atchup Sabaw Eatery
                      </div>
                      <div>
                        Phone: ${escapeHtml(phone)}
                        &middot;
                        Email: ${escapeHtml(gmailUser)}
                      </div>
                      <div>
                        ${escapeHtml(address)}
                        &middot;
                        ${escapeHtml(businessHours)}
                      </div>
                    </td>
                  </tr>

                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `;

    // 7. Configure Gmail SMTP
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
      connectionTimeout: 15000,
      greetingTimeout: 15000,
      socketTimeout: 20000,
    });

    // 8. Verify Gmail SMTP credentials
    await transporter.verify();

    console.log("Gmail SMTP connection verified.");

    // 9. Send email
    const emailResult = await transporter.sendMail({
      from: `"Kuya Jun's Atchup Sabaw Eatery" <${gmailUser}>`,
      replyTo: gmailUser,
      to: contactMsg.email,
      subject,
      text: plainText,
      html: htmlBody,
    });

    console.log("Gmail reply sent:", {
      messageId: emailResult.messageId,
      recipient: contactMsg.email,
    });

    // 10. Update message status after successful email
    await sql`
      UPDATE contact_messages
      SET status = 'replied'
      WHERE id = ${messageId}::int
    `;

    // 11. Return success
    return NextResponse.json({
      success: true,
      message: "Reply sent successfully.",
    });

  } catch (error: any) {
    console.error("Error sending Gmail reply:", {
      message: error?.message,
      code: error?.code,
      responseCode: error?.responseCode,
      command: error?.command,
    });

    const gmailUser = (
      process.env.GMAIL_USER ||
      process.env.SMTP_USER ||
      process.env.EMAIL_USER ||
      ""
    ).trim();

    // Gmail authentication failure
    if (
      error?.responseCode === 535 ||
      error?.code === "EAUTH"
    ) {
      return NextResponse.json(
        {
          error:
            `Gmail rejected login for ${gmailUser || "(unknown)"}. ` +
            "Check that you generated a valid Google App Password " +
            "for this Gmail account and saved it correctly.",
        },
        { status: 500 }
      );
    }

    // Gmail connection failure
    if (
      error?.code === "ECONNECTION" ||
      error?.code === "ETIMEDOUT" ||
      error?.code === "ESOCKET"
    ) {
      return NextResponse.json(
        {
          error:
            "Unable to connect to Gmail SMTP. Check your internet connection and try again.",
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        error: error?.message || "Failed to send reply via Gmail.",
      },
      { status: 500 }
    );
  }
}
