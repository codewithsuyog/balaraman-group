// The five newest papers, for the home page. Kept apart from the full list so the home page stays light.
import type { Publication } from './publications_master';
import data from './generated/papers-newest.json';

export const featuredPublications = data as Publication[];
