import { ShieldCheck, Code } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Card } from "@/components/common/Card";

export default function About() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-grow">
        <div className="px-4 py-12 md:px-8 lg:px-10 max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold text-neutral-900 mb-6">About Shopora</h1>
          <p className="text-neutral-600 leading-relaxed mb-6">
            Shopora is a modern, trustworthy, user-friendly online shopping
            platform built to demonstrate a complete e-commerce experience —
            from product discovery and cart to checkout and order tracking.
          </p>
          <p className="text-neutral-600 leading-relaxed mb-8">
            Every product, order, and review in this demo is backed by a real
            database (Supabase PostgreSQL) with row-level security, so the
            application behaves like a production store.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <Card padding="md" className="rounded-xl border border-neutral-200 bg-neutral-50 p-6">
              <div className="flex gap-3 mb-3">
                <ShieldCheck size={20} className="text-primary-600" />
                <span className="text-sm font-medium text-neutral-900">Our promise</span>
              </div>
              <p className="text-sm text-neutral-600">Honest pricing, real inventory, and secure checkout.</p>
            </Card>
            <Card padding="md" className="rounded-xl border border-neutral-200 bg-neutral-50 p-6">
              <div className="flex gap-3 mb-3">
                <Code size={20} className="text-primary-600" />
                <span className="text-sm font-medium text-neutral-900">Built with</span>
              </div>
              <p className="text-sm text-neutral-600">
                React, TypeScript, Vite, Tailwind CSS, TanStack Query, Zustand,
                and Supabase.
              </p>
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

