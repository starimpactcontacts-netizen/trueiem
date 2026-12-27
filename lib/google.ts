// "Continue with Google". The client ID is public by design. An empty one hides the button.
// The same ID is in supabase/functions/google-login/verify.ts. Change both together.
export const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID ?? "156608582275-3ls9tvh5mt61sv580ioon4igjd3as2k5.apps.googleusercontent.com";
