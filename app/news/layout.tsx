import { pageMetadata } from '@/lib/page-metadata';

export const metadata = pageMetadata({
  title: "News | Raman's Research Lab",
  description: "Awards, new members and milestones from Raman's Research Lab at IISER Tirupati.",
  path: '/news',
});

export default function NewsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
