import { Link } from "@tanstack/react-router";
import { Menu, Moon, PenLine, Search, Sun, X } from "lucide-react";
import { lazy, Suspense, useRef, useState } from "react";

import { useEditorialCategories } from "@/lib/editorial";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/lib/theme";
const AccountMenu = lazy(() => import("./AccountMenu"));

export function Header() {
  const categories = useEditorialCategories();
  const { theme, toggle } = useTheme();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  return (
    <header
      className="sticky top-0 z-50 border-b border-line bg-background/85 backdrop-blur-md"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          menuButton.current?.focus();
        }
      }}
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-2 px-3 sm:gap-6 sm:px-6">
        <Link
          to="/"
          className="flex min-w-0 shrink items-center gap-1.5 font-display text-sm sm:gap-2.5 sm:text-xl font-medium tracking-tight"
        >
          <img
            src="/founder-logo.png"
            alt=""
            width={40}
            height={40}
            className="size-8 rounded-sm object-contain sm:size-10"
          />
          <span className="truncate">The Founder Blogs</span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden min-w-0 flex-1 items-center gap-4 overflow-x-auto whitespace-nowrap text-sm text-inksoft xl:flex"
        >
          {categories.map((category) => (
            <Link
              key={category.slug}
              to={category.path}
              className="underline-link transition-colors hover:text-ink"
              activeProps={{ className: "text-ink" }}
            >
              {category.shortLabel}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1">
          <Link
            to="/search"
            aria-label="Search"
            className="grid size-9 place-items-center rounded-full text-inksoft transition-colors hover:bg-muted hover:text-ink"
          >
            <Search className="size-4" />
          </Link>
          <button
            type="button"
            onClick={toggle}
            aria-label="Toggle dark theme"
            aria-pressed={theme === "dark"}
            className="grid size-9 place-items-center rounded-full text-inksoft transition-colors hover:bg-muted hover:text-ink"
          >
            {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>

          {user ? (
            <Suspense
              fallback={<span aria-hidden="true" className="ml-1 size-9 rounded-full bg-muted" />}
            >
              <AccountMenu />
            </Suspense>
          ) : (
            <Link
              to="/auth"
              className="ml-2 hidden rounded-full border border-line px-4 py-2 text-sm transition-colors hover:bg-muted sm:block"
            >
              Sign in
            </Link>
          )}

          <Link
            to="/write"
            className="ml-1 hidden items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm text-background transition-opacity hover:opacity-90 md:inline-flex"
          >
            <PenLine className="size-3.5" />
            Write
          </Link>

          <button
            type="button"
            className="ml-1 grid size-9 place-items-center rounded-full text-inksoft xl:hidden"
            ref={menuButton}
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      <nav
        id="mobile-menu"
        aria-label="Mobile navigation"
        hidden={!open}
        className="border-t border-line bg-background xl:hidden"
      >
        <div className="mx-auto flex max-w-[1200px] flex-col gap-1 px-6 py-4">
          {categories.map((category) => (
            <Link
              key={category.slug}
              to={category.path}
              onClick={() => setOpen(false)}
              className="rounded-lg px-2 py-2 text-sm text-inksoft hover:bg-muted hover:text-ink"
            >
              {category.label}
            </Link>
          ))}
          {user && (
            <Link
              to="/following"
              onClick={() => setOpen(false)}
              className="rounded-lg px-2 py-2 text-sm text-inksoft hover:bg-muted hover:text-ink"
            >
              Following
            </Link>
          )}
          <Link
            to="/write"
            onClick={() => setOpen(false)}
            className="rounded-lg px-2 py-2 text-sm text-inksoft hover:bg-muted hover:text-ink"
          >
            Write a post
          </Link>
          {!user ? (
            <Link
              to="/auth"
              onClick={() => setOpen(false)}
              className="rounded-lg px-2 py-2 text-sm text-inksoft hover:bg-muted hover:text-ink"
            >
              Sign in
            </Link>
          ) : null}
        </div>
      </nav>
    </header>
  );
}
