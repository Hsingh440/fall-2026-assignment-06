import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { fetchArticles } from '../api/client';
import type { Article } from '../types';

function truncatePreview(contents: string, maxLength = 160): string {
  if (contents.length <= maxLength) {
    return contents;
  }
  return `${contents.slice(0, maxLength).trimEnd()}...`;
}

export function ArticleListPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [searchInput, setSearchInput] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [fetchedQuery, setFetchedQuery] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isLoading = fetchedQuery !== activeQuery;

  // Debounce typing so search re-fetches from the API smoothly
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setActiveQuery(searchInput);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;

    fetchArticles(activeQuery)
      .then((data) => {
        if (active) {
          setArticles(data);
          setError(null);
          setFetchedQuery(activeQuery);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : 'Failed to load articles.',
          );
          setFetchedQuery(activeQuery);
        }
      });

    return () => {
      active = false;
    };
  }, [activeQuery]);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setActiveQuery(searchInput);
  }

  function handleClearSearch() {
    setSearchInput('');
    setActiveQuery('');
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Articles</h1>
          <p className="page-subtitle">
            Browse, search, and manage articles and comments.
          </p>
        </div>
        <Link to="/articles/new" className="btn btn-primary">
          Create Article
        </Link>
      </div>

      <form
        className="search-bar"
        onSubmit={handleSearchSubmit}
        role="search"
        aria-label="Search articles by title"
      >
        <label htmlFor="article-search" className="sr-only">
          Search articles by title
        </label>
        <input
          id="article-search"
          type="search"
          className="form-input search-input"
          placeholder="Search articles by title..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <button type="submit" className="btn btn-secondary">
          Search
        </button>
        {searchInput && (
          <button
            type="button"
            className="btn btn-ghost"
            onClick={handleClearSearch}
          >
            Clear
          </button>
        )}
      </form>

      {isLoading ? (
        <div className="state-box">Loading articles...</div>
      ) : error ? (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      ) : articles.length === 0 ? (
        <div className="card empty-card">
          <p className="empty-state">
            {activeQuery.trim()
              ? `No articles found matching "${activeQuery.trim()}".`
              : 'No articles yet. Create the first one!'}
          </p>
          {!activeQuery.trim() && (
            <Link to="/articles/new" className="btn btn-primary">
              Create Article
            </Link>
          )}
        </div>
      ) : (
        <ul className="article-list">
          {articles.map((article) => (
            <li key={article.articleId} className="card article-card">
              <h2 className="article-card-title">
                <Link
                  to={`/articles/${article.articleId}`}
                  className="article-card-link"
                >
                  {article.title}
                </Link>
              </h2>
              <p className="article-card-preview">
                {truncatePreview(article.contents)}
              </p>
              <div className="article-card-footer">
                <Link
                  to={`/articles/${article.articleId}`}
                  className="btn btn-secondary btn-sm"
                >
                  Read Article
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
