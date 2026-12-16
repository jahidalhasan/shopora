import { Link } from "react-router-dom";

const LINKS = {
  Shop: [
    { label: "All Products", href: "/shop" },
    { label: "New Arrivals", href: "/shop?sortBy=newest" },
    { label: "Best Sellers", href: "/shop?sortBy=popularity" },
    { label: "Special Offers", href: "/search?query=offer" },
  ],
  Support: [
    { label: "About Us", href: "/about" },
    { label: "Contact Us", href: "/contact" },
    { label: "Order Tracking", href: "/orders" },
    { label: "Returns & Refunds", href: "/contact" },
  ],
  Legal: [
    { label: "Privacy Policy", href: "/contact" },
    { label: "Terms of Service", href: "/contact" },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white mt-auto">
      <div className="px-4 py-10 md:px-8 lg:px-10">
        <div className="flex flex-col lg:flex-row gap-8 items-start lg:items-center justify-between mb-10">
          <Link
            to="/"
            className="flex items-center gap-2 text-xl font-bold text-primary-600 tracking-tighter"
          >
            <span className="rounded-lg bg-primary-600 p-2 text-white">S</span>
            <span className="font-serif italic">Shopora</span>
          </Link>
          <p className="text-sm text-neutral-500 md:max-w-md lg:max-w-none">
            A modern, trustworthy, user-friendly online shopping platform.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10 text-sm">
          {Object.entries(LINKS).map(([title, links]) => (
            <div key={title} className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-neutral-900 uppercase tracking-wider">
                {title}
              </h3>
              {links.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  className="text-neutral-500 hover:text-primary-600 hover:underline"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </div>

        <div className="border-t border-neutral-200 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-neutral-500">
          <p>© {new Date().getFullYear()} Shopora. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-neutral-700">Twitter</a>
            <a href="#" className="hover:text-neutral-700">Instagram</a>
            <a href="#" className="hover:text-neutral-700">Facebook</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
