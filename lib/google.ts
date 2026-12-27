// "Continue with Google". The client ID is public by design. The button stays hidden until one is set.
// The same ID must be allowed under Google in Supabase (Authentication, Sign In / Providers).
export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "";
