import type { Metadata } from 'next';

import BlogCard from '../../components/blog/BlogCard';
import CardGrid from '../../components/layout/CardGrid';
import PageShell from '../../components/layout/PageShell';
import Section from '../../components/layout/Section';
import SectionHeading from '../../components/layout/SectionHeading';
import { getBlogSummaries } from '../../lib/blog/posts';

export const metadata: Metadata = {
  title: 'Blog',
  description: 'AI news and practical guides from Charicha Institute, explained in plain language.'
};

export const revalidate = 60;

export default async function BlogPage() {
  const posts = await getBlogSummaries();

  return (
    <PageShell>
      <Section tone="brand" space="sm" as="div">
        <SectionHeading
          level={1}
          tone="brand"
          title="Blog"
          description="What changed in AI, and how to put it to work, in plain language."
        />
      </Section>

      <Section>
        {posts.length ? (
          <CardGrid>
            {posts.map((post) => (
              <BlogCard key={post.key} post={post} headingLevel={2} />
            ))}
          </CardGrid>
        ) : (
          <p className="py-12 text-center text-muted-foreground">
            No articles published yet. Check back soon.
          </p>
        )}
      </Section>
    </PageShell>
  );
}
