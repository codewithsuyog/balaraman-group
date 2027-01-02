// Resources page links. Content: content/resources.json. A monthly GitHub Action
// (.github/workflows/check-links.yml) reports any link that breaks.
import data from './generated/resources.json';

// Headings under "More information", in page order. The form (.pages.yml) offers the same list.
export const linkSections = ['Start here', 'How to', 'Fix a problem', 'Tables and tools', 'Papers and reviews'] as const;

export type Resource = { title: string; url: string; section: (typeof linkSections)[number]; popular?: boolean | null };
export type ResourceGroup = { id: string; category: string; title: string; description: string; items: Resource[] };

export const resourceGroups = data as ResourceGroup[];
