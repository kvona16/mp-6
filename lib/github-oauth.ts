//generates the secure random values
import crypto from "crypto";

//git user profile data
export interface GitHubUserProfile {
    login: string;
    name?: string | null;
    email?: string | null;
    avatar_url?: string;
    html_url?: string;
    bio?: string | null;
}

//email entry (MAY NEED TO CHANGE)
interface GitHubEmailItem {
    email: string;
    primary: boolean;
    verified: boolean;
}

//reads and validates the git Oauth vars
function getConfig() {
    const clientId = process.env.GITHUB_CLIENT_ID;
    const clientSecret = process.env.GITHUB_CLIENT_SECRET;
    const redirectUri = process.env.GITHUB_REDIRECT_URI;

    //FAILS if: credentials pr callback URLs are missing
    if (!clientId || !clientSecret || !redirectUri) {
        throw new Error("Missing GitHub OAuth environment variables");
    }

    return { clientId, clientSecret, redirectUri };
}
//CSRF token generation
export function createOAuthState(): string {
    return crypto.randomBytes(24).toString("hex");
}

//builds the GitHub authorization URL that the user is redirected to
export function buildGitHubAuthUrl(state: string): string {
    const { clientId, redirectUri } = getConfig();
    const url = new URL("https://github.com/login/oauth/authorize");

    //attaches required params
    url.searchParams.set("client_id", clientId);
    url.searchParams.set("redirect_uri", redirectUri);
    //MINIMAL PERMISSIONS for profile and email
    url.searchParams.set("scope", "read:user user:email");
    url.searchParams.set("state", state);

    return url.toString();
}

//helps retrieve user's email
async function fetchPrimaryEmail(accessToken: string): Promise<string | null> {
    const emailRes = await fetch("https://api.github.com/user/emails", {
        headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/vnd.github+json",
        },
    });

    //return null if fails
    if (!emailRes.ok) return null;

    //helps get email addresses and ranks
    const emails: GitHubEmailItem[] = await emailRes.json();
    const primaryVerified = emails.find((e) => e.primary && e.verified);
    const primaryAny = emails.find((e) => e.primary);
    return primaryVerified?.email ?? primaryAny?.email ?? emails[0]?.email ?? null;
}

//exchanges the temporary OAuth for an access token and fetches the user's profile
export async function exchangeCodeForUser(code: string): Promise<GitHubUserProfile> {
    const { clientId, clientSecret, redirectUri } = getConfig();

    //exchanges auth code for access token  using git
    const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
        },
        body: JSON.stringify({
            client_id: clientId,
            client_secret: clientSecret,
            code,
            redirect_uri: redirectUri,
        }),
    });

    if (!tokenRes.ok) {
        throw new Error("Failed to exchange authorization code with GitHub");
    }

    const tokenData = await tokenRes.json();
    const accessToken: string | undefined = tokenData.access_token;

    if (!accessToken) {
        throw new Error("GitHub token response did not include an access_token");
    }

    //use access token to get user's profile details
    const userRes = await fetch("https://api.github.com/user", {
        headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: "application/vnd.github+json",
        },
    });

    if (!userRes.ok) {
        throw new Error("Failed to fetch GitHub user profile");
    }

    const profile: GitHubUserProfile = await userRes.json();

    //use the profile email if present or fetch primary/verified email
    const email = profile.email || (await fetchPrimaryEmail(accessToken));

    //return only the minimal fields needed by the UI
    return {
        login: profile.login,
        name: profile.name ?? null,
        email,
        avatar_url: profile.avatar_url,
    };
}