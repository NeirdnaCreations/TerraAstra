/**
 * Helper script to generate a bcrypt hash for your upload password
 *
 * Usage: node generate-password-hash.mjs "your-password-here"
 *
 * Then add the output to your .env file as:
 * UPLOAD_PASSWORD_HASH=<the-hash-output>
 */

import bcryptjs from "bcryptjs";

const password = process.argv[2];

if (!password) {
  console.error("Please provide a password as an argument");
  console.error('Usage: node generate-password-hash.mjs "your-password"');
  process.exit(1);
}

const saltRounds = 10;
bcryptjs.hash(password, saltRounds, (err, hash) => {
  if (err) {
    console.error("Error generating hash:", err);
    process.exit(1);
  }

  console.log("\n✓ Password hash generated successfully!\n");
  console.log("Add this to your .env file:\n");
  console.log(`UPLOAD_PASSWORD_HASH=${hash}\n`);
  console.log("Then restart your dev server.\n");
});
