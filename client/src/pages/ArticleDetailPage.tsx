import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteArticle, fetchArticle } from '../api/client';
import { CommentsSection } from '../components/CommentsSection';
import type { Article } from '../types';

export function ArticleDetailPage() {
  const { articleId } = useParams<{ articleId: string }>();
  const navigate = useNavigate();

  const numericId = Number(articleId);
  const isValidId =
    Boolean(articleId) && Number.isInteger(numericId) && numericId > 0;

  const [article, setArticle] = useState<Article | null>(null);
  const [fetchedId, setFetchedId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const isLoading = isValidId && fetchedId !== numericId;
  const displayError = !isValidId ? 'Invalid article ID.' : error;

  useEffect(() => {
    if (!isValidId) {
      return;
    }

    let active = true;

    fetchArticle(numericId)
      .then((data) => {
        if (active) {
          setArticle(data);
          setError(null);
          setFetchedId(numericId);
        }
      })
      .catch((err) => {
        if (active) {
          setArticle(null);
          setError(
            err instanceof Error ? err.message : 'Failed to load article.',
          );
          setFetchedId(numericId);
        }
      });

    return () => {
      active = false;
    };
  }, [isValidId, numericId]);

  async function handleDelete() {
    if (!article) return;
    setDeleteError(null);
    setIsDeleting(true);
    try {
      await deleteArticle(article.articleId);
      navigate('/');
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : 'Failed to delete article.',
      );
      setIsDeleting(false);
    }
  }

  return (
    <div className="page">
      <div className="breadcrumb">
        <Link to="/" className="back-link">
          &larr; Back to Articles
        </Link>
      </div>

      {isLoading ? (
        <div className="state-box">Loading article...</div>
      ) : displayError || !article ? (
        <div className="alert alert-error" role="alert">
          {displayError ?? 'Article not found.'}
        </div>
      ) : (
        <>
          <article className="card article-detail">
            <header className="article-detail-header">
              <h1 className="article-detail-title">{article.title}</h1>
              <div className="article-detail-actions">
                <Link
                  to={`/articles/${article.articleId}/edit`}
                  className="btn btn-secondary"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleDelete}
                  disabled={isDeleting}
                >
                  {isDeleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </header>

            {deleteError && (
              <div className="alert alert-error" role="alert">
                {deleteError}
              </div>
            )}

            <div className="article-detail-body">{article.contents}</div>
          </article>

          <CommentsSection articleId={article.articleId} />
        </>
      )}
    </div>
  );
}
