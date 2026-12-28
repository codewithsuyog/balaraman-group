import { pageMetadata } from '@/lib/page-metadata';

export const metadata = pageMetadata({
  title: "Resources for synthetic and organometallic chemists | Raman's Research Lab",
  description:
    'Practical lab references: NMR impurity tables, Schlenk line and vacuum technique, air-sensitive reagents, safety, catalysis tests, data tables and flow chemistry.',
  path: '/resources',
});

export default function ResourcesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
