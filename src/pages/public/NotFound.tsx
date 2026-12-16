import { Link } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/common/Button";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow flex items-center justify-center">
        <div className="px-6 text-center">
          <h1 className="text-6xl font-bold text-primary-600">404</h1>
          <h2 className="text-2xl font-semibold text-neutral-900 mt-4 mb-3">
            Page not found
          </h2>
          <p className="text-neutral-500 mb-8">Sorry, we couldn’t find that page.</p>
          <Button asChild>
            <Link to="/">Back to home</Link>
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
