import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { fetchArticle, updateArticle } from '../api/client';
import { ArticleForm } from '../components/ArticleForm';
import type { Article, ArticleInput } from '../types';

export function EditArticlePage() {
  const { articleId } = useParams<{ articleId: string }>();
  const navigate = useNavigate();

  const numericId = Number(articleId);
  const isValidId =
    Boolean(articleId) && Number.isInteger(numericId) && numericId > 0;

  const [article, setArticle] = useState<Article | null>(null);
  const [fetchedId, setFetchedId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  async function handleUpdate(input: ArticleInput) {
    await updateArticle(numericId, input);
    navigate(`/articles/${numericId}`);
  }

  return (
    <div className="page">
      <div className="breadcrumb">
        <Link
          to={isValidId ? `/articles/${numericId}` : '/'}
          className="back-link"
        >
          &larr; Back to Article
        </Link>
      </div>
      <div className="page-header">
        <h1 className="page-title">Edit Article</h1>
      </div>

      {isLoading ? (
        <div className="state-box">Loading article...</div>
      ) : displayError || !article ? (
        <div className="alert alert-error" role="alert">
          {displayError ?? 'Article not found.'}
        </div>
      ) : (
        <ArticleForm
          initialTitle={article.title}
          initialContents={article.contents}
          submitLabel="Save Changes"
          submittingLabel="Saving..."
          cancelTo={`/articles/${article.articleId}`}
          onSubmit={handleUpdate}
        />
      )}
    </div>
  );
}
