import { pageMetadata } from '@/lib/page-metadata';

export const metadata = pageMetadata({
  title: "Join the lab | Raman's Research Lab",
  description: "How to join Raman's Research Lab at IISER Tirupati as a Ph.D. student, postdoc, Master's thesis or project student.",
  path: '/join',
});

export default function JoinLayout({ children }: { children: React.ReactNode }) {
  return children;
}
