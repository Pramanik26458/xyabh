# Email Provider & Nodemailer SMTP Integration

The platform uses **Nodemailer** configured with SMTP transport to deliver verification OTPs to `@mhtechin.com` corporate email addresses.

---

## 1. Overview & Architecture

- **Library**: `nodemailer` (v10.6.1)
- **Service Layer**: `backend/src/modules/email/email.service.ts`

---

## 2. Environment Configuration

```env
# Required in backend/.env:
SMTP_HOST=smtp.gmail.com (or corporate SMTP host)
SMTP_PORT=587
SMTP_USER=no-reply@mhtechin.com
SMTP_PASS=your_smtp_app_password
SMTP_FROM=no-reply@mhtechin.com
```

---

## 3. Delivery Template & In-Memory Test Mode

- **Template**: Formatted HTML and plain-text message delivering the 6-digit OTP code with a 10-minute validity notice.
- **Automated Testing Support**: The `EmailService` maintains an in-memory `testSentStore` map during automated tests, allowing test suites to verify OTP dispatch without external network dependencies.
