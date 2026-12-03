import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <Link to="/" className="brand">
            Articles &amp; Comments
          </Link>
          <nav className="header-nav" aria-label="Primary navigation">
            <Link to="/" className="nav-link">
              All Articles
            </Link>
            <Link to="/articles/new" className="btn btn-primary">
              + New Article
            </Link>
          </nav>
        </div>
      </header>
      <main className="container main-content">{children}</main>
    </div>
  );
}
