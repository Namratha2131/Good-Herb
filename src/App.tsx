import { useEffect, type ReactNode } from 'react'
import { BrowserRouter, HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { Footer, Header, WhatsAppButton } from './components/layout/SiteChrome'
import { HomePage } from './pages/HomePage'
import { ProductPage } from './pages/ProductPage'
import { CollectionPage } from './pages/CollectionPage'
import { ShopPage } from './pages/ShopPage'
import { QuizPage } from './pages/QuizPage'
import { IngredientsPage, IngredientDetailPage } from './pages/IngredientsPage'
import { JournalPage, ArticlePage } from './pages/JournalPage'
import { AboutPage, OurStoryPage } from './pages/AboutPages'
import { WishlistPage } from './pages/WishlistPage'
import { CartPage } from './pages/CartPage'
import { CheckoutPage, ConfirmationPage } from './pages/CheckoutPage'
import { AccountPage } from './pages/AccountPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { CartProvider } from './cart/CartContext'
import { AppStores } from './store/AppStores'

// Hash routing is only for static previews that can't rewrite URLs (set VITE_HASH_ROUTER=1).
const Router = import.meta.env.VITE_HASH_ROUTER === '1' ? HashRouter : BrowserRouter

/** Gentle fade-and-rise between pages; scrolls to the top unless a section was requested. */
function Page({ children }: { children: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  )
}

function ScrollToTop() {
  const { pathname, state, hash } = useLocation()
  useEffect(() => {
    if ((state as { scrollTo?: string } | null)?.scrollTo) return
    if (hash) {
      window.setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 80)
      return
    }
    window.scrollTo(0, 0)
  }, [pathname, state, hash])
  return null
}

export function AppRoutes() {
  const location = useLocation()
  // Account sub-pages share one layout, so they don't animate between each other.
  const key = location.pathname.startsWith('/account') ? '/account' : location.pathname
  return (
    <>
      <ScrollToTop />
      <Header />
      <AnimatePresence mode="wait" initial={false}>
        <Routes location={location} key={key}>
          <Route path="/" element={<Page><HomePage /></Page>} />
          <Route path="/shop" element={<Page><ShopPage /></Page>} />
          <Route path="/products/:slug" element={<Page><ProductPage /></Page>} />
          <Route path="/collection" element={<Page><CollectionPage /></Page>} />
          <Route path="/quiz" element={<Page><QuizPage /></Page>} />
          <Route path="/ingredients" element={<Page><IngredientsPage /></Page>} />
          <Route path="/ingredients/:slug" element={<Page><IngredientDetailPage /></Page>} />
          <Route path="/journal" element={<Page><JournalPage /></Page>} />
          <Route path="/journal/:slug" element={<Page><ArticlePage /></Page>} />
          <Route path="/about" element={<Page><AboutPage /></Page>} />
          <Route path="/our-story" element={<Page><OurStoryPage /></Page>} />
          <Route path="/wishlist" element={<Page><WishlistPage /></Page>} />
          <Route path="/cart" element={<Page><CartPage /></Page>} />
          <Route path="/checkout" element={<Page><CheckoutPage /></Page>} />
          <Route path="/checkout/confirmation/:id" element={<Page><ConfirmationPage /></Page>} />
          <Route path="/account/*" element={<Page><AccountPage /></Page>} />
          <Route path="*" element={<Page><NotFoundPage /></Page>} />
        </Routes>
      </AnimatePresence>
      <Footer />
      <WhatsAppButton />
    </>
  )
}

export default function App() {
  return (
    <Router>
      {/* Respect the visitor's "reduce motion" setting for every Framer Motion animation. */}
      <MotionConfig reducedMotion="user">
        <AppStores>
          <CartProvider>
            <AppRoutes />
          </CartProvider>
        </AppStores>
      </MotionConfig>
    </Router>
  )
}
