import type { Metadata } from "next";
import { BlogAdminPanel } from "../../../components/BlogAdminPanel";
import { requireAdmin } from "../../../lib/admin-auth";
import {
  getAllPosts,
  getBlogCategories,
  getBlogTags,
  getPendingComments
} from "../../../lib/blog";

export const metadata: Metadata = {
  title: "Admin Blog",
  robots: {
    index: false,
    follow: false
  }
};

export const dynamic = "force-dynamic";

export default async function AdminBlogPage() {
  await requireAdmin();

  const [posts, categories, tags, comments] = await Promise.all([
    getAllPosts(),
    getBlogCategories(),
    getBlogTags(),
    getPendingComments()
  ]);

  return (
    <BlogAdminPanel
      initialCategories={categories}
      initialComments={comments}
      initialPosts={posts}
      initialTags={tags}
    />
  );
}
