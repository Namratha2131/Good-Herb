import { Link } from 'react-router-dom'
import { Botanical } from '../components/ui/Botanical'

export function NotFoundPage() {
  return (
    <main className="container-gh flex flex-col items-center py-24 text-center" data-testid="not-found">
      <Botanical motif="leaf" className="h-40 w-32" />
      <p className="eyebrow mt-6">Page not found</p>
      <h1 className="mt-3 font-serif text-5xl text-deep md:text-6xl">This path has wandered off.</h1>
      <p className="mt-4 max-w-md text-ink-soft">The page you’re looking for doesn’t exist in this prototype.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-primary">Back to home</Link>
        <Link to="/shop" className="btn-secondary">Shop all</Link>
      </div>
    </main>
  )
}
