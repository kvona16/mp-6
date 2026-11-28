import { Suspense } from "react";
//TS interface for a Git profile
import { GitHubUserProfile } from "@/lib/github-oauth";
//imports text font
import { Orbitron } from "next/font/google";
import { SignOutButton } from "./sign-out-button";

//font configuration
const orbitron = Orbitron({
    subsets: ["latin"],
    weight: ["600", "700"],
});

//props get passed automatically to the page component
interface HomePageProps {
    searchParams: Promise<{ user?: string; error?: string }>;
}

//user profile string from URL --> a JSON object
function parseUserParam(raw?: string): GitHubUserProfile | null {
    if (!raw) return null;
    try {
        const decoded = Buffer.from(raw, "base64url").toString("utf8");
        return JSON.parse(decoded) as GitHubUserProfile;
    } catch {
        //return null if query string is tampered with
        return null;
    }
}

//returns the login card or user profile
async function AuthContent({
                               searchParams,
                           }: {
    searchParams: Promise<{ user?: string; error?: string }>;
}) {
    //gets user data and error message
    const { user: rawUser, error } = await searchParams;
    const user = parseUserParam(rawUser);

    return (
        <>
            {/* shows error if the login or token failed*/}
            {error && (
                <p
                    style={{
                        color: "#ff5555",
                        backgroundColor: "#1a0505",
                        border: "1px solid #ff5555",
                        padding: "12px 16px",
                        borderRadius: "8px",
                        marginBottom: "20px",
                        maxWidth: 460,
                        marginInline: "auto",
                    }}
                >
                    Authentication failed ({error}). Please try again.
                </p>
            )}

            {/* if no user is signed in, show the git auth */}
            {!user ? (
                //auth box
                <div
                    style={{
                        backgroundColor: "#0a0a0a",
                        border: "1px solid #22ff66",
                        padding: "2rem",
                        boxShadow: "0 0 20px rgba(34, 255, 102, 0.15)",
                        maxWidth: 460,
                        margin: "2rem auto",
                    }}
                >
                    <h1 style={{ marginTop: 0, marginBottom: "0.75rem", color: "#22ff66",fontWeight: 800 }}>
                        Sign In
                    </h1>
                    <p style={{ color: "#1ce05b", marginTop: 0, marginBottom: "1.5rem" }}>
                        Authorize with GitHub to display account information
                    </p>
                    {/* link the login route that starts the GitHub OAuth flow */}
                    <a
                        href="/api/auth/login"
                        style={{
                            display: "inline-block",
                            padding: "0.65rem 1.25rem",
                            backgroundColor: "#000000",
                            color: "#22ff66",
                            border: "1px solid #22ff66",
                            borderRadius: "8px",
                            textDecoration: "none",
                            fontWeight: 600,
                        }}
                    >
                        Authorize with GitHub
                    </a>
                </div>
            ) : (
                /* if authenticated --> display the user's git profile */
                <section
                    style={{
                        backgroundColor: "#0a0a0a",
                        border: "1px solid #22ff66",
                        padding: "2rem 2.5rem",
                        boxShadow: "0 0 20px rgba(34, 255, 102, 0.15)",
                        maxWidth: 480,
                        margin: "2rem auto",
                    }}
                >
                    <h2
                        style={{
                            marginTop: 0,
                            marginBottom: "1.5rem",
                            fontSize: "1.35rem",
                            fontWeight: 500,
                            color: "#22ff66",
                        }}
                    >
                        Your Information
                    </h2>

                    {/* displays the box showing authorized uer info */}
                    <div style={{ display: "flex", alignItems: "center", gap: "1.75rem" }}>
                        {user.avatar_url && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={user.avatar_url}
                                alt={`${user.login} avatar`}
                                width={110}
                                height={110}
                                style={{
                                    borderRadius: "50%",
                                    objectFit: "cover",
                                    backgroundColor: "#111111",
                                    border: "2px solid #22ff66",
                                    flexShrink: 0,
                                }}
                            />
                        )}
                        {/* displays name, git handle, email, and OAuth provider */}
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                            <div style={{ fontWeight: 700, fontSize: "calc(14px + 0.3vw)", color: "#22ff66" }}>
                                {user.name || user.login}
                            </div>
                            <div style={{ fontWeight: 700, fontSize: "calc(14px + 0.3vw)", color: "#22ff66" }}>
                                {user.login}
                            </div>
                            <div style={{ fontSize: "calc(13px + 0.25vw)", color: "#22ff66" }}>
                                {user.email || "Email not available"}
                            </div>
                            <div style={{ fontSize: "calc(13px + 0.25vw)", color: "#22ff66" }}>
                                Signed in with: GitHub
                            </div>
                            <SignOutButton />
                        </div>
                    </div>
                </section>
            )}
        </>
    );
}

//MAIN PAGE: shows header and authentication area
export default function HomePage({ searchParams }: HomePageProps) {
    return (
        //background and container
        <div
            style={{
                minHeight: "100vh",
                backgroundImage: "url('https://www.shutterstock.com/shutterstock/videos/27336967/thumb/1.jpg?ip=x480')",
                backgroundSize: "cover",
                backgroundPosition: "center",
                color: "#22ff66",
                fontFamily: "system-ui, -apple-system, sans-serif",
            }}
        >
            {/* navigation bar*/}
            <header
                style={{
                    backgroundColor: "#000000",
                    padding: "1rem 1.75rem",
                    borderBottom: "1px solid #22ff66",
                }}
            >
                <h1 className={orbitron.className}
                    style={{ margin: 0, fontSize: "1.6rem", fontWeight: 700, color: "#22ff66", textAlign: "center" }}>
                    Open Authorization
                </h1>
            </header>
            {/* centered main area */}
            <main
                style={{
                    minHeight: "calc(100vh - 65px)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "2rem 1rem",
                }}
            >
                <Suspense fallback={<p style={{ textAlign: "center", color: "#22ff66" }}>Loading...</p>}>
                    <AuthContent searchParams={searchParams} />
                </Suspense>
            </main>
        </div>
    );
}