"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { ArticleEditor } from "@/components/editor/article-editor";
import { EmptyState, ButtonLink } from "@/components/dashboard-ui";
import { type Article, getArticle } from "@/lib/articles";

export default function EditArticlePage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading } = useAuth();
  const [article, setArticle] = useState<Article | null | undefined>(undefined);

  useEffect(() => {
    if (!user) return;
    getArticle(id)
      .then((a) => setArticle(a && a.authorId === user.uid ? a : null))
      .catch(() => setArticle(null));
  }, [id, user]);

  if (loading || article === undefined) {
    return <p className="text-sm text-ink-muted">Loading</p>;
  }

  if (article === null) {
    return (
      <EmptyState
        title="Article not found"
        text="It may have been deleted, or it belongs to someone else."
        action={
          <ButtonLink href="/dashboard/articles" variant="secondary">
            Back to articles
          </ButtonLink>
        }
      />
    );
  }

  return <ArticleEditor key={article.id} article={article} />;
}