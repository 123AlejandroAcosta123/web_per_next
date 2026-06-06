import type { Metadata } from "next";
import { BlogIndex } from "../../components/BlogIndex";
import { getBlogCategories, getPublishedPosts } from "../../lib/blog";

export const metadata: Metadata = {
  title: "Blog",
  description:
    "Articulos, guias y analisis sobre proyectos, tecnologia, estrategia digital y experiencias profesionales.",
  alternates: {
    canonical: "/blog"
  }
};

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const [posts, categories] = await Promise.all([
    getPublishedPosts(),
    getBlogCategories()
  ]);

  return <BlogIndex posts={posts} categories={categories.map((category) => category.name)} />;
}
