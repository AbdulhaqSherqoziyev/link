import { redirect, notFound } from 'next/navigation';
import { eq, and, asc } from 'drizzle-orm';
import { db } from '@/db';
import { pages, products } from '@/db/schema';
import { getUser } from '@/lib/auth';
import { Editor } from '@/components/editor/Editor';

export const dynamic = 'force-dynamic';

export default async function EditorPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) redirect('/login');

  const { id } = await params;
  const [page] = await db
    .select()
    .from(pages)
    .where(and(eq(pages.id, id), eq(pages.userId, user.id)))
    .limit(1);
  if (!page) notFound();

  const items = await db
    .select()
    .from(products)
    .where(eq(products.pageId, page.id))
    .orderBy(asc(products.position));

  return <Editor page={page} initialProducts={items} />;
}
