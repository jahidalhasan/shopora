import { useState, useEffect } from "react";
import { Link } from "react-router-dom";

export function Navbar() {
  const [isAuthenticated] = useState(false);
  useEffect(() => {
    // Check auth status
  }, []);

  return (
    <nav className="bg-white border-b border-neutral-200 p-4">
      <div className="flex items-center justify-between">
        <Link to="/" className="text-primary-600 font-bold">
          Shopora
        </Link>
        <div>
          {isAuthenticated ? (
            <span>Welcome</span>
          ) : (
            <Link to="/login">Login</Link>
          )}
        </div>
      </div>
    </nav>
  );
}