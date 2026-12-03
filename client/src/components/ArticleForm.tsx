import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { ArticleInput } from '../types';

interface ArticleFormProps {
  initialTitle?: string;
  initialContents?: string;
  submitLabel: string;
  submittingLabel: string;
  cancelTo: string;
  onSubmit: (input: ArticleInput) => Promise<void>;
}

export function ArticleForm({
  initialTitle = '',
  initialContents = '',
  submitLabel,
  submittingLabel,
  cancelTo,
  onSubmit,
}: ArticleFormProps) {
  const [title, setTitle] = useState(initialTitle);
  const [contents, setContents] = useState(initialContents);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);
    setSubmitError(null);

    const trimmedTitle = title.trim();
    const trimmedContents = contents.trim();

    if (!trimmedTitle && !trimmedContents) {
      setValidationError('Please enter both a title and contents.');
      return;
    }
    if (!trimmedTitle) {
      setValidationError('Title cannot be blank.');
      return;
    }
    if (!trimmedContents) {
      setValidationError('Contents cannot be blank.');
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({ title: trimmedTitle, contents: trimmedContents });
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Failed to save article.',
      );
      setIsSubmitting(false);
    }
  }

  return (
    <form className="card form-card" onSubmit={handleSubmit} noValidate>
      {validationError && (
        <div className="alert alert-warning" role="alert">
          {validationError}
        </div>
      )}
      {submitError && (
        <div className="alert alert-error" role="alert">
          {submitError}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="article-title" className="form-label">
          Title
        </label>
        <input
          id="article-title"
          name="title"
          type="text"
          className="form-input"
          placeholder="Enter article title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={isSubmitting}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="article-contents" className="form-label">
          Contents
        </label>
        <textarea
          id="article-contents"
          name="contents"
          className="form-textarea"
          rows={10}
          placeholder="Write your article..."
          value={contents}
          onChange={(e) => setContents(e.target.value)}
          disabled={isSubmitting}
          required
        />
      </div>

      <div className="form-actions">
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? submittingLabel : submitLabel}
        </button>
        <Link to={cancelTo} className="btn btn-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}
