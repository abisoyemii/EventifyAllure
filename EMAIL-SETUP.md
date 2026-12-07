# Website email configuration

The website's `/api/send-booking` and `/api/send-email` functions use the Resend Email API. Keep the API key server-side and do not use a `NEXT_PUBLIC_` prefix.

| Variable | Required value |
| --- | --- |
| `RESEND_API_KEY` | Existing server-side Resend API key. |
| `BOOKING_RECIPIENT_EMAIL` | `bookings@eventifyallure.co` |
| `LEAD_RECIPIENT_EMAIL` | Existing contact/inquiry notification recipient. |

The sender is fixed as `EventifyAllure <bookings@eventifyallure.co>`. The domain is configured in Resend for Ireland (`eu-west-1`). The code calls the documented Resend API endpoint; Resend routes sending according to the verified domain's configured region.

`BOOKING_RECIPIENT_EMAIL` and `LEAD_RECIPIENT_EMAIL` remain environment-driven. The intended booking recipient is `bookings@eventifyallure.co`; confirm that the current Vercel value matches before deployment. The live value of `LEAD_RECIPIENT_EMAIL` is not present in the repository and remains unchanged.

The old Brevo and Zoho SMTP variables are no longer read by these handlers. Do not delete existing Vercel variables as part of this code change; remove or rotate them only through a separately approved configuration change.

## Booking request persistence

The booking endpoint currently sends an email and returns a response; it does not write submissions to a database or durable queue. If the Resend request fails, the endpoint responds with an error and there is no server-side copy to recover. The browser only retains the form data temporarily, so a visitor who closes the page or cannot retry may lose the submission. Email delivery itself is not a persistence mechanism. Add durable storage or a queue in a separate, approved change if guaranteed recovery is required.

## Delivery verification

Test with controlled submissions. A successful Resend API response confirms that Resend accepted the message, not that it reached the recipient's inbox. Confirm actual receipt, spam-folder behavior, and Reply-To handling before treating the migration as operational.
