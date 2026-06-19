# Upload Password Setup

The image upload form is now protected with a password behind a modal popup.

## Setup Instructions

1. **Generate a password hash:**
   ```bash
   node generate-password-hash.mjs "your-secret-password"
   ```

2. **Copy the output to your `.env` file:**
   ```
   UPLOAD_PASSWORD_HASH=<paste-the-hash-here>
   ```

3. **Restart the dev server:**
   ```bash
   npm run dev
   ```

## How It Works

- ✅ **Button-based access** - Upload form hidden behind a "+ Upload Image" button
- ✅ **Password protected** - Modal asks for password before showing upload form
- ✅ **Bcrypt hashing** - Password never stored in plain text
- ✅ **Server-side verification** - Password checked securely on backend
- ✅ **No session needed** - Stateless verification (safe for public site)

## Usage

1. Click the "+ Upload Image" button on the home page
2. Enter your upload password
3. Once verified, the upload form appears
4. Fill in the image details and upload

## Security Notes

- 🔒 The password hash is stored in `.env` and not committed to Git
- 🔒 Password verification happens server-side, never exposed to client
- 🔒 Each attempt compares using bcryptjs (safe from timing attacks)
- ⚠️ Keep your `.env` file private and never share it
- ⚠️ Use a strong password (avoid common words)

## Changing the Password

1. Generate a new hash:
   ```bash
   node generate-password-hash.mjs "new-password"
   ```

2. Update `.env` with the new hash

3. Restart the dev server

The old password will stop working immediately.
