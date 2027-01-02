// Resources page links. Content: content/resources.json. A monthly GitHub Action
// (.github/workflows/check-links.yml) reports any link that breaks.
import data from './generated/resources.json';

export type Resource = { title: string; url: string; popular?: boolean | null };
export type ResourceGroup = { id: string; category: string; title: string; description: string; items: Resource[] };

export const resourceGroups = data as ResourceGroup[];
