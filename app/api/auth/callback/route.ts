import { cookies } from "next/headers";
//API route handlers
import { NextRequest, NextResponse } from "next/server";
//gets the OAuth authorization code for user's GitHub profile
import { exchangeCodeForUser } from "@/lib/github-oauth";

//Handles GET requests to callback after Git redirects
export async function GET(req: NextRequest) {
    //query parameters sent by GitHub in the callback URL
    const { searchParams } = new URL(req.url);
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const error = searchParams.get("error");

    //reads the stored OAuth state cookie and clears it
    const cookieStore = await cookies();
    const savedState = cookieStore.get("oauth_state")?.value;
    cookieStore.delete("oauth_state");

    //error handling: reject is error, params are missing, and CSRF check
    if (error || !code || !state || !savedState || state !== savedState) {
        return NextResponse.redirect(new URL("/?error=oauth_failed", req.url));
    }

    try {
        //use auth code to get access token to fetch profile from git
        const profile = await exchangeCodeForUser(code);
        const encodedUser = Buffer.from(JSON.stringify(profile)).toString("base64url");

        //redirect back to homepage with user data
        const target = new URL("/", req.url);
        target.searchParams.set("user", encodedUser);
        return NextResponse.redirect(target);
    } catch {
        //error handling: redirect with error if token or profile fetching fails
        return NextResponse.redirect(new URL("/?error=token_exchange_failed", req.url));
    }
}