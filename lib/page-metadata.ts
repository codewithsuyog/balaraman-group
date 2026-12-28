import type { Metadata } from 'next';

// Title, description and link preview (WhatsApp, LinkedIn, X) for one page.
// Without its own preview a page is shared with the home page's title and text.
export function pageMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  const image = { url: '/pi-photo.webp', width: 1024, height: 619, alt: 'Dr. Ekambaram Balaraman' };
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, siteName: "Raman's Research Lab", type: 'website', images: [image] },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  };
}
