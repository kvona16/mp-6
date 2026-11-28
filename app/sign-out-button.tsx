// SIGN OUT BUTTON

"use client";

import { useRouter } from "next/navigation";

//gets the correct URL to return to homepage after signing out
export function SignOutButton() {
    const router = useRouter();

    function handleSignOut() {
        if (window.location.hostname === "localhost") {
            window.location.assign(`http://127.0.0.1:${window.location.port || "3000"}/`);
            return;
        }
        router.push("/");
    }
//BUTTON
    return (
        <button
            type="button"
            onClick={handleSignOut}
            style={{
                marginTop: "8px",
                display: "inline-block",
                width: "fit-content",
                padding: "6px 14px",
                backgroundColor: "#000000",
                color: "#22ff66",
                border: "1px solid #22ff66",
                borderRadius: "6px",
                fontSize: "calc(13px + 0.2vw)",
                fontWeight: 600,
                cursor: "pointer",
            }}
        >
            Sign Out
        </button>
    );
}