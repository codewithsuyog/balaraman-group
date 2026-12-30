// Every paper, newest first. Content: content/papers/ (one file per paper).
import data from './generated/papers.json';

export interface Publication {
  id: number;
  title: string;
  authors: string;
  journal: string;
  year: string;
  volume: string;
  pages: string;
  doi: string;
  coverImage: string;
  schemeImage: string;
}

export const publications = data as Publication[];
