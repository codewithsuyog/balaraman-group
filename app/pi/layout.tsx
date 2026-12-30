import { pageMetadata } from '@/lib/page-metadata';
import { pi } from '../data';

export const metadata = pageMetadata({
  title: "Dr. Ekambaram Balaraman — Principal Investigator | Raman's Research Lab",
  description: `Dr. Ekambaram Balaraman, ${pi.jobTitle.replace('&', 'and')}, ${pi.department}, IISER Tirupati: biography, education and career, honours and research metrics.`,
  path: '/pi',
});

export default function PILayout({ children }: { children: React.ReactNode }) {
  return children;
}
