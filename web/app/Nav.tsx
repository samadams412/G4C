import Link from "next/link";
import { getSessionUser } from "@/lib/session";
import LogoutButton from "./LogoutButton";

const NAV_LINK =
  "inline-flex min-h-11 items-center whitespace-nowrap rounded-radius-sm px-2 text-label-large text-on-surface hover:text-primary";

export default async function Nav() {
  const user = await getSessionUser();

  return (
    <nav className="border-b border-outline-variant bg-surface-container-low px-4 py-space-8 sm:px-6">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-space-8">
        <Link href="/" className="inline-flex min-h-11 items-center font-heading text-title-large font-semibold text-primary">
          Eventify
        </Link>
        <div className="flex items-center gap-1">
          <Link href="/events" className={NAV_LINK}>
            Events
          </Link>
          {user ? (
            <>
              <Link href="/account" className={`${NAV_LINK} gap-2`} aria-label={`My tickets (${user.first_name})`}>
                <span className="flex h-7 w-7 items-center justify-center rounded-radius-full bg-primary text-label-medium text-on-primary">
                  {user.first_name.charAt(0).toUpperCase()}
                </span>
                {/* Name hidden on phones so the bar fits at 360px without a menu. */}
                <span className="hidden max-w-[10rem] truncate sm:inline">{user.first_name}</span>
              </Link>
              <LogoutButton className={NAV_LINK} />
            </>
          ) : (
            <>
              <Link href="/login" className={`${NAV_LINK} text-primary`}>
                Log in
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-11 items-center whitespace-nowrap rounded-radius-sm bg-primary px-4 text-label-large text-on-primary"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
