import { siteConfig } from '@/config/site';
import { getAdminNotificationEmail, sendTransactionalEmail } from './resend';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapEmailLayout(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background:#fafaf8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0f172a;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border:1px solid #e4e7e5;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="background:#0f3d2e;padding:24px 32px;color:#ffffff;">
              <p style="margin:0;font-size:18px;font-weight:600;letter-spacing:-0.01em;">${escapeHtml(siteConfig.name)}</p>
              <p style="margin:4px 0 0;font-size:12px;color:#c0dcd1;">Gazipur &amp; Dhaka · Verified Bangladesh Manufacturing</p>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;font-size:14px;line-height:1.65;color:#334155;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background:#fafaf8;padding:20px 32px;border-top:1px solid #e4e7e5;font-size:12px;color:#64748b;">
              <p style="margin:0;">${escapeHtml(siteConfig.name)} · ${escapeHtml(siteConfig.contact.officeLocation)}</p>
              <p style="margin:6px 0 0;"><a href="${escapeHtml(siteConfig.url)}" style="color:#0f3d2e;text-decoration:none;">${escapeHtml(siteConfig.url)}</a></p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// 1A. New RFQ — Confirmation to Buyer
export async function sendNewRfqBuyerEmail(params: {
  buyerEmail: string;
  buyerName: string;
  referenceCode: string;
  title: string;
  quantity: number;
  industryName: string;
}) {
  const html = wrapEmailLayout(
    `RFQ Received (${params.referenceCode})`,
    `<h1 style="margin:0 0 12px;font-size:20px;color:#0f172a;">We received your RFQ</h1>
     <p style="margin:0 0 16px;">Hello ${escapeHtml(params.buyerName)},</p>
     <p style="margin:0 0 16px;">Thank you for submitting your sourcing inquiry to ${escapeHtml(siteConfig.name)}. Our local team in Gazipur &amp; Dhaka is reviewing your requirements and will shortlist physically verified manufacturers.</p>
     <div style="background:#f2f7f5;border:1px solid #c0dcd1;border-radius:8px;padding:16px;margin:20px 0;">
       <p style="margin:0 0 6px;"><strong>Reference:</strong> ${escapeHtml(params.referenceCode)}</p>
       <p style="margin:0 0 6px;"><strong>Product:</strong> ${escapeHtml(params.title)}</p>
       <p style="margin:0 0 6px;"><strong>Industry:</strong> ${escapeHtml(params.industryName)}</p>
       <p style="margin:0;"><strong>Quantity:</strong> ${params.quantity.toLocaleString('en-US')} units</p>
     </div>
     <p style="margin:0 0 16px;">You can track updates and review vetted factory quotes directly in your Buyer Portal once signed in.</p>
     <p style="margin:24px 0 0;"><a href="${escapeHtml(siteConfig.url)}/buyer" style="display:inline-block;background:#0f3d2e;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600;">Open Buyer Portal</a></p>`
  );

  return sendTransactionalEmail({
    to: params.buyerEmail,
    subject: `[${params.referenceCode}] Sourcing Inquiry Received — ${siteConfig.name}`,
    html,
  });
}

// 1B. New RFQ — Alert to Admin
export async function sendNewRfqAdminEmail(params: {
  referenceCode: string;
  title: string;
  buyerName: string;
  buyerCompany: string;
  buyerCountry: string;
  buyerEmail: string;
  quantity: number;
  industryName: string;
}) {
  const html = wrapEmailLayout(
    `New RFQ Submitted (${params.referenceCode})`,
    `<h1 style="margin:0 0 12px;font-size:20px;color:#0f172a;">New Buyer RFQ: ${escapeHtml(params.referenceCode)}</h1>
     <p style="margin:0 0 16px;"><strong>${escapeHtml(params.title)}</strong></p>
     <ul style="margin:0 0 20px;padding-left:20px;">
       <li><strong>Buyer:</strong> ${escapeHtml(params.buyerName)} (${escapeHtml(params.buyerCompany)}, ${escapeHtml(params.buyerCountry)})</li>
       <li><strong>Email:</strong> ${escapeHtml(params.buyerEmail)}</li>
       <li><strong>Industry:</strong> ${escapeHtml(params.industryName)}</li>
       <li><strong>Quantity:</strong> ${params.quantity.toLocaleString('en-US')} units</li>
     </ul>
     <p style="margin:0;"><a href="${escapeHtml(siteConfig.url)}/admin/rfqs" style="display:inline-block;background:#0f3d2e;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600;">Review &amp; Match in Admin</a></p>`
  );

  return sendTransactionalEmail({
    to: getAdminNotificationEmail(),
    subject: `New RFQ [${params.referenceCode}]: ${params.title}`,
    html,
    replyTo: params.buyerEmail,
  });
}

// 2. Factory Registered — Alert to Admin
export async function sendFactoryRegisteredAdminEmail(params: {
  factoryName: string;
  ownerName: string;
  ownerEmail: string;
  city?: string;
}) {
  const html = wrapEmailLayout(
    'New Factory Registration',
    `<h1 style="margin:0 0 12px;font-size:20px;color:#0f172a;">New Factory Pending Verification</h1>
     <p style="margin:0 0 16px;">A new Bangladesh manufacturer has registered and awaits document review and physical site inspection.</p>
     <ul style="margin:0 0 20px;padding-left:20px;">
       <li><strong>Factory:</strong> ${escapeHtml(params.factoryName)}</li>
       <li><strong>Contact Person:</strong> ${escapeHtml(params.ownerName)} (${escapeHtml(params.ownerEmail)})</li>
       ${params.city ? `<li><strong>Hub:</strong> ${escapeHtml(params.city)}</li>` : ''}
     </ul>
     <p style="margin:0;"><a href="${escapeHtml(siteConfig.url)}/admin/factories" style="display:inline-block;background:#0f3d2e;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600;">Review Factory Application</a></p>`
  );

  return sendTransactionalEmail({
    to: getAdminNotificationEmail(),
    subject: `Factory Registration Pending: ${params.factoryName}`,
    html,
  });
}

// 3. Factory Verified — Notification to Factory
export async function sendFactoryVerifiedEmail(params: {
  factoryEmail: string;
  factoryName: string;
  slug: string;
}) {
  const html = wrapEmailLayout(
    'Your Factory Is Now Verified',
    `<h1 style="margin:0 0 12px;font-size:20px;color:#0f172a;">Congratulations — Your Factory Profile Is Verified</h1>
     <p style="margin:0 0 16px;">${escapeHtml(params.factoryName)} has passed our physical verification review and is now live in the ${escapeHtml(siteConfig.name)} Verified Directory.</p>
     <p style="margin:0 0 20px;">You can now upload product samples and respond to matched buyer RFQs directly from your Factory Portal.</p>
     <p style="margin:0;">
       <a href="${escapeHtml(siteConfig.url)}/factory" style="display:inline-block;background:#0f3d2e;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600;margin-right:10px;">Open Factory Portal</a>
       <a href="${escapeHtml(siteConfig.url)}/factories/${escapeHtml(params.slug)}" style="display:inline-block;border:1px solid #cbd2ce;color:#0f172a;padding:11px 18px;border-radius:8px;text-decoration:none;font-weight:500;">View Public Profile</a>
     </p>`
  );

  return sendTransactionalEmail({
    to: params.factoryEmail,
    subject: `Verified Partner Approved: ${params.factoryName} — ${siteConfig.name}`,
    html,
  });
}

// 4. RFQ Matched — Notification to Factory (strictly excludes buyer email/phone/company)
export async function sendRfqMatchedFactoryEmail(params: {
  factoryEmail: string;
  factoryName: string;
  referenceCode: string;
  title: string;
  quantity: number;
  buyerCountry: string;
}) {
  const html = wrapEmailLayout(
    `New Matched RFQ (${params.referenceCode})`,
    `<h1 style="margin:0 0 12px;font-size:20px;color:#0f172a;">New Buyer RFQ Assigned to ${escapeHtml(params.factoryName)}</h1>
     <p style="margin:0 0 16px;">Our sourcing desk matched your factory to a verified international buyer inquiry. Please review the specifications and submit your best FOB quotation in the Factory Portal.</p>
     <div style="background:#f2f7f5;border:1px solid #c0dcd1;border-radius:8px;padding:16px;margin:20px 0;">
       <p style="margin:0 0 6px;"><strong>Reference:</strong> ${escapeHtml(params.referenceCode)}</p>
       <p style="margin:0 0 6px;"><strong>Product:</strong> ${escapeHtml(params.title)}</p>
       <p style="margin:0 0 6px;"><strong>Quantity:</strong> ${params.quantity.toLocaleString('en-US')} units</p>
       <p style="margin:0;"><strong>Destination Market:</strong> ${escapeHtml(params.buyerCountry)}</p>
     </div>
     <p style="margin:0;"><a href="${escapeHtml(siteConfig.url)}/factory" style="display:inline-block;background:#0f3d2e;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600;">View Brief &amp; Submit Quote</a></p>`
  );

  return sendTransactionalEmail({
    to: params.factoryEmail,
    subject: `New Matched RFQ [${params.referenceCode}]: ${params.title}`,
    html,
  });
}

// 5. Quote Submitted — Alert to Admin
export async function sendQuoteSubmittedAdminEmail(params: {
  factoryName: string;
  referenceCode: string;
  title: string;
  unitPrice: number;
  currency: string;
  moq: number;
  leadTimeDays: number;
}) {
  const html = wrapEmailLayout(
    `Quote Submitted (${params.referenceCode})`,
    `<h1 style="margin:0 0 12px;font-size:20px;color:#0f172a;">Factory Quote Ready for Review</h1>
     <p style="margin:0 0 16px;"><strong>${escapeHtml(params.factoryName)}</strong> submitted a quote for <strong>${escapeHtml(params.referenceCode)} — ${escapeHtml(params.title)}</strong>.</p>
     <ul style="margin:0 0 20px;padding-left:20px;">
       <li><strong>Unit Price:</strong> ${escapeHtml(params.currency)} ${params.unitPrice.toFixed(2)}</li>
       <li><strong>MOQ:</strong> ${params.moq.toLocaleString('en-US')} units</li>
       <li><strong>Lead Time:</strong> ${params.leadTimeDays} days</li>
     </ul>
     <p style="margin:0;"><a href="${escapeHtml(siteConfig.url)}/admin/rfqs" style="display:inline-block;background:#0f3d2e;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600;">Review &amp; Forward to Buyer</a></p>`
  );

  return sendTransactionalEmail({
    to: getAdminNotificationEmail(),
    subject: `Quote Submitted [${params.referenceCode}] by ${params.factoryName}`,
    html,
  });
}

// 6. Quote Forwarded — Notification to Buyer
export async function sendQuoteForwardedBuyerEmail(params: {
  buyerEmail: string;
  buyerName: string;
  referenceCode: string;
  title: string;
  unitPrice: number;
  currency: string;
  moq: number;
  leadTimeDays: number;
}) {
  const html = wrapEmailLayout(
    `Vetted Quote Ready (${params.referenceCode})`,
    `<h1 style="margin:0 0 12px;font-size:20px;color:#0f172a;">A Vetted Factory Quote Is Ready</h1>
     <p style="margin:0 0 16px;">Hello ${escapeHtml(params.buyerName)},</p>
     <p style="margin:0 0 16px;">Our sourcing team has reviewed and forwarded a quotation from a verified Bangladesh manufacturer for your inquiry <strong>${escapeHtml(params.referenceCode)}</strong>.</p>
     <div style="background:#f2f7f5;border:1px solid #c0dcd1;border-radius:8px;padding:16px;margin:20px 0;">
       <p style="margin:0 0 6px;"><strong>Product:</strong> ${escapeHtml(params.title)}</p>
       <p style="margin:0 0 6px;"><strong>Quoted Unit Price:</strong> ${escapeHtml(params.currency)} ${params.unitPrice.toFixed(2)}</p>
       <p style="margin:0 0 6px;"><strong>MOQ:</strong> ${params.moq.toLocaleString('en-US')} units</p>
       <p style="margin:0;"><strong>Lead Time:</strong> ${params.leadTimeDays} days</p>
     </div>
     <p style="margin:0;"><a href="${escapeHtml(siteConfig.url)}/buyer" style="display:inline-block;background:#0f3d2e;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none;font-weight:600;">Review Quote in Buyer Portal</a></p>`
  );

  return sendTransactionalEmail({
    to: params.buyerEmail,
    subject: `Quote Ready [${params.referenceCode}]: ${params.title}`,
    html,
  });
}
