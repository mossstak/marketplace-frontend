'use client'

import {
  LucideHome,
  LucideMenu,
  LucideShoppingCart,
  LucideX,
  Store,
  LayoutDashboard,
  Settings,
  Package,
  Search,
  LogOut,
  Coffee,
  Newspaper,
  UserRound,
} from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState, Suspense } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useCart } from '@/context/CartContext'
import { loginpath, registerpath, homepath, shoppath } from '@/paths'
import SearchBar from '@/components/SearchBar'
import { ThemeSwticher } from './theme/theme-switcher'
import { buttonVariants } from './ui/button'
import DropdownAccount from './DropdownAccount'
import { clearAuth, getRole, isLoggedIn } from '@/auth/auth'
import Cart from './Cart'

const Header = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)

  // 1. Destructure openCart along with cart
  const { cart, openCart } = useCart()
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)

  const router = useRouter()
  const pathname = usePathname()
  const [loggedIn, setLoggedIn] = useState(false)
  const [role, setRole] = useState<string | null>(null)
  const [mounted, setMounted] = useState(false)

  const toggleMenu = () => {
    setIsOpen(!isOpen)
    if (!isOpen) setSearchOpen(false)
  }

  const toggleSearch = () => {
    setSearchOpen(!searchOpen)
    if (!searchOpen) setIsOpen(false)
  }

  const handleLogout = () => {
    clearAuth()
    setLoggedIn(false)
    setRole(null)
    setIsOpen(false)
    router.push(loginpath())
  }

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return
    const isUserLoggedIn = isLoggedIn()
    setLoggedIn(isUserLoggedIn)
    if (isUserLoggedIn) {
      setRole(getRole())
    } else {
      setRole(null)
    }
    setIsOpen(false)
    setSearchOpen(false)
  }, [mounted, pathname])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false)
        setSearchOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const dashboardHref =
    role === 'Admin'
      ? '/admin/dashboard'
      : role === 'Seller'
        ? '/seller/dashboard'
        : '/buyer/dashboard'

  const isSeller = role === 'Seller'
  const isDashboardMode =
    pathname.startsWith('/seller') || pathname.startsWith('/roaster/dashboard')

  return (
    <nav className="sticky top-0 left-0 right-0 z-50 bg-background border-b border-border transition-colors duration-200">
      {/* Main Navigation Bar */}
      <div className="flex items-center justify-between px-2.5 py-2.5 sm:p-4 max-w-7xl mx-auto">
        <Link
          href={homepath()}
          className="shrink min-w-0 flex items-center gap-1.5 sm:gap-2 px-1.5 py-1 rounded-md hover:bg-accent transition-colors"
        >
          <span className="font-display text-xl min-[400px]:text-2xl sm:text-3xl font-bold tracking-tight leading-none text-cherry truncate">
            Roaster's Market
          </span>
        </Link>

        <div className="hidden md:block flex-1 max-w-sm mx-6">
          <Suspense
            fallback={
              <div className="w-full h-10 rounded-full bg-muted/40 animate-pulse" />
            }
          >
            <SearchBar />
          </Suspense>
        </div>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-x-2 shrink-0">
          <Link
            href={shoppath()}
            className={`${buttonVariants({ variant: 'ghost' })} group`}
          >
            <span className="relative text-base font-medium text-foreground after:absolute after:-bottom-0.5 after:left-0 after:h-1 after:w-full after:origin-left after:scale-x-0 after:bg-cherry after:transition-transform after:duration-200 group-hover:after:scale-x-100">
              Coffee
            </span>
          </Link>
          <Link
            href="/roaster"
            className={`${buttonVariants({ variant: 'ghost' })} group`}
          >
            <span className="relative text-base font-medium text-foreground after:absolute after:-bottom-0.5 after:left-0 after:h-1 after:w-full after:origin-left after:scale-x-0 after:bg-cherry after:transition-transform after:duration-200 group-hover:after:scale-x-100">
              Roasters
            </span>
          </Link>
          <Link
            href="/blog"
            className={`${buttonVariants({ variant: 'ghost' })} group`}
          >
            <span className="relative text-base font-medium text-foreground after:absolute after:-bottom-0.5 after:left-0 after:h-1 after:w-full after:origin-left after:scale-x-0 after:bg-cherry after:transition-transform after:duration-200 group-hover:after:scale-x-100">
              Blog
            </span>
          </Link>
          {mounted && loggedIn ? (
            <DropdownAccount logout={handleLogout} />
          ) : (
            <Link
              href={loginpath()}
              className="inline-flex size-10 items-center justify-center rounded-lg text-foreground hover:bg-accent transition-colors"
              aria-label="Login"
              title="Login"
            >
              <UserRound aria-hidden="true" className="size-5" />
            </Link>
          )}
          <ThemeSwticher />

          {/* Desktop Cart Button */}
          <button
            type="button"
            onClick={openCart}
            className="relative inline-flex size-10 items-center justify-center rounded-lg text-foreground hover:bg-accent transition-colors"
            aria-label={`Shopping cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
          >
            <LucideShoppingCart aria-hidden="true" className="size-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 px-1 items-center justify-center rounded-full bg-cherry text-xs font-bold tabular-nums text-background">
                {cartCount}
              </span>
            )}
          </button>
        </div>

        {/* Mobile Action Controls */}
        <div className="flex md:hidden items-center gap-0.5 sm:gap-1 shrink-0">
          <button
            type="button"
            onClick={toggleSearch}
            className="inline-flex size-10 items-center justify-center rounded-lg text-foreground hover:bg-accent transition-colors"
            aria-label="Toggle search bar"
            aria-expanded={searchOpen}
          >
            <Search aria-hidden="true" className="size-5" />
          </button>
          <ThemeSwticher />

          {/* Mobile Cart Button */}
          <button
            type="button"
            onClick={openCart}
            className="relative inline-flex size-10 items-center justify-center rounded-lg text-foreground hover:bg-accent transition-colors"
            aria-label={`Shopping cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
          >
            <LucideShoppingCart aria-hidden="true" className="size-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 min-w-5 px-1 items-center justify-center rounded-full bg-cherry text-xs font-bold tabular-nums text-background">
                {cartCount}
              </span>
            )}
          </button>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={toggleMenu}
            className="inline-flex size-10 items-center justify-center rounded-lg text-foreground hover:bg-accent transition-colors"
            aria-label="Toggle menu"
            aria-expanded={isOpen}
          >
            <div
              className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
            >
              {isOpen ? (
                <LucideX className="size-5 sm:h-6 sm:w-6" />
              ) : (
                <LucideMenu className="size-5 sm:h-6 sm:w-6" />
              )}
            </div>
          </button>
        </div>
      </div>

      {/* Mobile Expandable Search Bar */}
      {searchOpen && (
        <div className="md:hidden flex justify-center px-4 py-2.5 bg-card border-t border-border animate-in slide-in-from-top-2 duration-200">
          <Suspense
            fallback={
              <div className="w-full h-9 rounded-full bg-muted/50 animate-pulse" />
            }
          >
            <SearchBar />
          </Suspense>
        </div>
      )}

      {/* Mobile Drawer Menu */}
      <div
        aria-hidden={!isOpen}
        inert={!isOpen || undefined}
        className={`md:hidden grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isOpen
            ? 'grid-rows-[1fr] opacity-100'
            : 'grid-rows-[0fr] opacity-0 pointer-events-none'
        }`}
      >
        <div className="overflow-hidden">
          <div
            className={`bg-card border-t border-border max-h-[calc(100dvh-60px)] overflow-y-auto shadow-xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isOpen ? 'translate-y-0' : '-translate-y-2'
            }`}
          >
            <div className="p-4 space-y-4">
              {mounted && loggedIn && isSeller && (
                <div className="p-3 rounded-xl bg-muted/50 border border-border space-y-2">
                  <p className="text-sm font-bold text-muted-foreground">
                    View Mode
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/buyer/dashboard"
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-sm font-semibold transition ${
                        !isDashboardMode
                          ? 'bg-primary text-primary-foreground font-bold shadow-sm'
                          : 'bg-card text-muted-foreground hover:text-foreground border border-border/50'
                      }`}
                    >
                      <LucideShoppingCart className="size-3.5" />
                      <span>Buyer Dashboard</span>
                    </Link>
                    <Link
                      href="/roaster/dashboard"
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-sm font-semibold transition ${
                        isDashboardMode
                          ? 'bg-primary text-primary-foreground font-bold shadow-sm'
                          : 'bg-card text-muted-foreground hover:text-foreground border border-border/50'
                      }`}
                    >
                      <Store className="size-3.5" />
                      <span>Roaster Dashboard</span>
                    </Link>
                  </div>
                </div>
              )}

              <div className="flex flex-col space-y-1">
                <Link
                  href={shoppath()}
                  className={`${buttonVariants({ variant: 'ghost' })} justify-start text-sm sm:text-base font-semibold py-2.5 px-3 rounded-lg hover:bg-muted flex items-center gap-2.5 text-foreground`}
                  onClick={() => setIsOpen(false)}
                >
                  <Coffee className="size-4 text-primary" />
                  <span>Shop Coffee</span>
                </Link>
                <Link
                  href="/roaster"
                  className={`${buttonVariants({ variant: 'ghost' })} justify-start text-sm sm:text-base font-semibold py-2.5 px-3 rounded-lg hover:bg-muted flex items-center gap-2.5 text-foreground`}
                  onClick={() => setIsOpen(false)}
                >
                  <Store className="size-4 text-primary" />
                  <span>Roasters</span>
                </Link>
                <Link
                  href="/blog"
                  className={`${buttonVariants({ variant: 'ghost' })} justify-start text-sm sm:text-base font-semibold py-2.5 px-3 rounded-lg hover:bg-muted flex items-center gap-2.5 text-foreground`}
                  onClick={() => setIsOpen(false)}
                >
                  <Newspaper className="size-4 text-primary" />
                  <span>Blog</span>
                </Link>

                {mounted && loggedIn && (
                  <>
                    <p className="text-sm font-bold text-muted-foreground px-3 pt-3 pb-1 border-b border-border">
                      Accounts Menu
                    </p>

                    <span className="inline-flex items-center px-2.5 py-0.5 text-sm font-semibold text-primary">
                      {role ?? 'User'}
                    </span>

                    <Link
                      href={dashboardHref}
                      className={`${buttonVariants({ variant: 'ghost' })} justify-start text-sm sm:text-base font-semibold py-2.5 px-3 rounded-lg hover:bg-muted flex items-center gap-2.5 text-foreground`}
                      onClick={() => setIsOpen(false)}
                    >
                      <LayoutDashboard className="size-4" />
                      <span>Dashboard</span>
                    </Link>
                    <Link
                      href="/settings"
                      className={`${buttonVariants({ variant: 'ghost' })} justify-start text-sm sm:text-base font-semibold py-2.5 px-3 rounded-lg hover:bg-muted flex items-center gap-2.5 text-foreground`}
                      onClick={() => setIsOpen(false)}
                    >
                      <Settings className="size-4" />
                      <span>Settings</span>
                    </Link>
                    <Link
                      href={dashboardHref}
                      className={`${buttonVariants({ variant: 'ghost' })} justify-start text-sm sm:text-base font-semibold py-2.5 px-3 rounded-lg hover:bg-muted flex items-center gap-2.5 text-foreground`}
                      onClick={() => setIsOpen(false)}
                    >
                      <Package className="size-4" />
                      <span>Orders</span>
                    </Link>
                  </>
                )}

                <div className="pt-3 mt-2 border-t border-border">
                  {!loggedIn ? (
                    <div className="grid grid-cols-1 gap-2.5 pt-1">
                      <Link
                        href={loginpath()}
                        className={`${buttonVariants({ variant: 'outline' })} justify-center text-sm font-semibold py-2 rounded-lg border-border`}
                        onClick={() => setIsOpen(false)}
                      >
                        Login
                      </Link>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="w-full flex items-center justify-center gap-2 text-center px-4 py-2.5 text-sm font-semibold text-destructive bg-destructive/10 hover:bg-destructive/15 rounded-lg transition"
                      onClick={handleLogout}
                    >
                      <LogOut className="size-4" />
                      <span>Log Out</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Cart />
    </nav>
  )
}

export default Header
