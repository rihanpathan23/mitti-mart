import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { MapPin, ShoppingBag, Store } from 'lucide-react';

function HomeView() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-terracotta-100 bg-white p-8 shadow-sm sm:p-12">
        <span className="inline-flex items-center gap-2 rounded-full bg-terracotta-50 px-3 py-1 text-xs font-semibold text-terracotta-700">
          <MapPin className="h-3.5 w-3.5" />
          Local Roots • Digital Routes
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-earth-900 sm:text-4xl">
          Mitti Se Bazaar Tak, Hunar Ki Pehchaan!
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-earth-900/75 sm:text-base">
          Discover authentic local artisans, pottery, handloom, organic produce, and neighborhood
          shops directly around you—zero middlemen, direct community support.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 rounded-xl bg-terracotta-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-terracotta-600"
          >
            <Store className="h-4 w-4" />
            Explore Nearby Shops
          </Link>
          <Link
            to="/about"
            className="inline-flex items-center gap-2 rounded-xl border border-terracotta-100 bg-sand-50 px-5 py-2.5 text-sm font-semibold text-earth-900 transition hover:bg-sand-100"
          >
            About MITTI MART
          </Link>
        </div>
      </div>
    </section>
  );
}

function PlaceholderView({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-terracotta-100 bg-white p-8 shadow-sm">
        <h2 className="text-2xl font-bold text-earth-900">{title}</h2>
        <p className="mt-2 text-sm text-earth-900/70">{subtitle}</p>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-sand-50 text-earth-900">
        <header className="sticky top-0 z-20 border-b border-terracotta-100 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
            <Link to="/" className="flex items-center gap-2 font-bold text-earth-900">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-terracotta-500 text-white">
                <ShoppingBag className="h-5 w-5" />
              </span>
              <span className="text-lg tracking-tight">MITTI MART</span>
            </Link>

            <nav className="flex items-center gap-5 text-sm font-medium">
              <Link to="/explore" className="text-earth-900/80 transition hover:text-terracotta-600">
                Explore
              </Link>
              <Link to="/about" className="text-earth-900/80 transition hover:text-terracotta-600">
                About
              </Link>
              <Link
                to="/login"
                className="rounded-lg bg-terracotta-500 px-3.5 py-1.5 text-white transition hover:bg-terracotta-600"
              >
                Login
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1">
          <Routes>
            <Route path="/" element={<HomeView />} />
            <Route
              path="/explore"
              element={
                <PlaceholderView
                  title="Explore Local Shops & Artisans"
                  subtitle="Nearby Haversine-sorted shops, categories, and map view will be connected here."
                />
              }
            />
            <Route
              path="/about"
              element={
                <PlaceholderView
                  title="About MITTI MART"
                  subtitle="An initiative by K. J. Somaiya College of Arts, Commerce and Science, Kopargaon to empower local artisans and small businesses."
                />
              }
            />
            <Route
              path="/login"
              element={
                <PlaceholderView
                  title="Sign In to MITTI MART"
                  subtitle="Customer, Supplier, and Admin authentication will be wired here."
                />
              }
            />
            <Route
              path="*"
              element={
                <PlaceholderView
                  title="Page Not Found"
                  subtitle="The page you are looking for does not exist."
                />
              }
            />
          </Routes>
        </main>

        <footer className="border-t border-terracotta-100 bg-white py-6 text-center text-xs text-earth-900/65">
          © {new Date().getFullYear()} MITTI MART • Where Local Roots Meet Digital Routes.
        </footer>
      </div>
    </BrowserRouter>
  );
}