import { NextResponse } from "next/server";
import { buildGitHubAuthUrl, createOAuthState } from "@/lib/github-oauth";

//handles GET requests to login to start Oauth with Git
export async function GET() {
    //creates a state value
    const state = createOAuthState();
    //builds the GitHub authorization URL with client ID, redirect_uri, scope, + state
    const authUrl = buildGitHubAuthUrl(state);
    //sends browser to Git
    const res = NextResponse.redirect(authUrl);

    //stores state token in a cookie so callback route can verify it
    res.cookies.set("oauth_state", state, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 600,
        secure: process.env.NODE_ENV === "production", //expires
    });

    //redirect response with cookie
    return res;
}