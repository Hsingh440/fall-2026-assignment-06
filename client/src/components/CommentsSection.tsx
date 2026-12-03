import { useEffect, useState, type FormEvent } from 'react';
import {
  createComment,
  deleteComment,
  fetchComments,
  updateComment,
} from '../api/client';
import type { Comment } from '../types';

interface CommentsSectionProps {
  articleId: number;
}

export function CommentsSection({ articleId }: CommentsSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [fetchedArticleId, setFetchedArticleId] = useState<number | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const isLoading = fetchedArticleId !== articleId;

  // Add comment state
  const [newBody, setNewBody] = useState('');
  const [addValidationError, setAddValidationError] = useState<string | null>(
    null,
  );
  const [addError, setAddError] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  // Inline edit state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editBody, setEditBody] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<number | null>(null);

  // Delete state
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    fetchComments(articleId)
      .then((data) => {
        if (active) {
          setComments(data);
          setLoadError(null);
          setFetchedArticleId(articleId);
        }
      })
      .catch((err) => {
        if (active) {
          setLoadError(
            err instanceof Error ? err.message : 'Failed to load comments.',
          );
          setFetchedArticleId(articleId);
        }
      });

    return () => {
      active = false;
    };
  }, [articleId]);

  async function handleAddComment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAddValidationError(null);
    setAddError(null);

    const trimmed = newBody.trim();
    if (!trimmed) {
      setAddValidationError('Comment body cannot be empty.');
      return;
    }

    setIsAdding(true);
    try {
      const created = await createComment(articleId, { body: trimmed });
      setComments((prev) => [...prev, created]);
      setNewBody('');
    } catch (err) {
      setAddError(
        err instanceof Error ? err.message : 'Failed to post comment.',
      );
    } finally {
      setIsAdding(false);
    }
  }

  function startEdit(comment: Comment) {
    setEditingId(comment.commentId);
    setEditBody(comment.body);
    setEditError(null);
    setActionError(null);
  }

  function cancelEdit() {
    setEditingId(null);
    setEditBody('');
    setEditError(null);
  }

  async function handleSaveEdit(
    event: FormEvent<HTMLFormElement>,
    commentId: number,
  ) {
    event.preventDefault();
    setEditError(null);

    const trimmed = editBody.trim();
    if (!trimmed) {
      setEditError('Comment body cannot be empty.');
      return;
    }

    setSavingId(commentId);
    try {
      const updated = await updateComment(articleId, commentId, {
        body: trimmed,
      });
      setComments((prev) =>
        prev.map((c) => (c.commentId === commentId ? updated : c)),
      );
      setEditingId(null);
      setEditBody('');
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : 'Failed to update comment.',
      );
    } finally {
      setSavingId(null);
    }
  }

  async function handleDelete(commentId: number) {
    setActionError(null);
    setDeletingId(commentId);
    try {
      await deleteComment(articleId, commentId);
      setComments((prev) => prev.filter((c) => c.commentId !== commentId));
      if (editingId === commentId) {
        cancelEdit();
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Failed to delete comment.',
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section className="comments-section" aria-labelledby="comments-heading">
      <div className="section-header">
        <h2 id="comments-heading" className="section-title">
          Comments {!isLoading && !loadError ? `(${comments.length})` : ''}
        </h2>
      </div>

      {actionError && (
        <div className="alert alert-error" role="alert">
          {actionError}
        </div>
      )}

      {isLoading ? (
        <div className="state-box">Loading comments...</div>
      ) : loadError ? (
        <div className="alert alert-error" role="alert">
          {loadError}
        </div>
      ) : comments.length === 0 ? (
        <p className="empty-state">No comments yet.</p>
      ) : (
        <ul className="comments-list">
          {comments.map((comment) => {
            const isEditing = editingId === comment.commentId;
            const isSaving = savingId === comment.commentId;
            const isDeleting = deletingId === comment.commentId;

            return (
              <li key={comment.commentId} className="card comment-card">
                {isEditing ? (
                  <form
                    onSubmit={(e) => handleSaveEdit(e, comment.commentId)}
                    className="comment-edit-form"
                    noValidate
                  >
                    {editError && (
                      <div className="alert alert-warning" role="alert">
                        {editError}
                      </div>
                    )}
                    <label
                      htmlFor={`edit-comment-${comment.commentId}`}
                      className="sr-only"
                    >
                      Edit comment
                    </label>
                    <textarea
                      id={`edit-comment-${comment.commentId}`}
                      className="form-textarea"
                      rows={3}
                      value={editBody}
                      onChange={(e) => setEditBody(e.target.value)}
                      disabled={isSaving}
                      required
                    />
                    <div className="comment-actions">
                      <button
                        type="submit"
                        className="btn btn-primary btn-sm"
                        disabled={isSaving}
                      >
                        {isSaving ? 'Saving...' : 'Save'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={cancelEdit}
                        disabled={isSaving}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <p className="comment-body">{comment.body}</p>
                    <div className="comment-actions">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => startEdit(comment)}
                        disabled={isDeleting}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(comment.commentId)}
                        disabled={isDeleting}
                      >
                        {isDeleting ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <form
        className="card comment-add-form"
        onSubmit={handleAddComment}
        noValidate
      >
        <h3 className="form-subtitle">Add a Comment</h3>
        {addValidationError && (
          <div className="alert alert-warning" role="alert">
            {addValidationError}
          </div>
        )}
        {addError && (
          <div className="alert alert-error" role="alert">
            {addError}
          </div>
        )}
        <div className="form-group">
          <label htmlFor="new-comment-body" className="sr-only">
            Comment
          </label>
          <textarea
            id="new-comment-body"
            className="form-textarea"
            rows={3}
            placeholder="Write a comment..."
            value={newBody}
            onChange={(e) => setNewBody(e.target.value)}
            disabled={isAdding}
            required
          />
        </div>
        <div className="form-actions">
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isAdding}
          >
            {isAdding ? 'Posting...' : 'Post Comment'}
          </button>
        </div>
      </form>
    </section>
  );
}
