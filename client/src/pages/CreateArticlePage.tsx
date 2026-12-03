import { Link, useNavigate } from 'react-router-dom';
import { createArticle } from '../api/client';
import { ArticleForm } from '../components/ArticleForm';
import type { ArticleInput } from '../types';

export function CreateArticlePage() {
  const navigate = useNavigate();

  async function handleCreate(input: ArticleInput) {
    const created = await createArticle(input);
    navigate(`/articles/${created.articleId}`);
  }

  return (
    <div className="page">
      <div className="breadcrumb">
        <Link to="/" className="back-link">
          &larr; Back to Articles
        </Link>
      </div>
      <div className="page-header">
        <h1 className="page-title">Create Article</h1>
      </div>
      <ArticleForm
        submitLabel="Create Article"
        submittingLabel="Creating..."
        cancelTo="/"
        onSubmit={handleCreate}
      />
    </div>
  );
}
