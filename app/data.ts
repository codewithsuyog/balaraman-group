// The site's content lives in content/ (simple files, also editable as forms). scripts/build-content.mjs checks it and
// writes app/generated/, which this file and its neighbours hand to the pages. Don't edit app/generated/ by hand.
import type { NewsImage } from '@/components/NewsImages';
import teamData from './generated/team.json';
import newsData from './generated/news.json';
import galleryData from './generated/gallery.json';
import piData from './generated/pi.json';
import statsData from './generated/stats.json';
import patentsData from './generated/patents.json';
import labData from './generated/lab.json';

export type Person = {
  name: string; image?: string; email?: string; info?: string; topic?: string; duration?: string;
  present?: string; thesis?: string; institution?: string; batch?: string;
};
type TeamGroup = 'postdocs' | 'currentPhd' | 'projectAssociates' | 'masters' | 'alumniPhd' | 'alumniPostdoc' | 'alumniMsc'
  | 'alumniProjectFellows' | 'alumniSemester' | 'alumniLabRotation' | 'alumniBtech';
export const team = teamData as Record<TeamGroup, Person[]>;

export type NewsItem = { id: string; date: string; type: string; title: string; detail: string; images?: NewsImage[] };
export const news = newsData as NewsItem[]; // newest first

export const gallery = galleryData as { src: string; caption: string; ratio: number }[]; // newest first

type Post = { years: string; role: string; place: string; details?: string };
export const pi = piData as {
  jobTitle: string; department: string; summary: string; quote: string;
  career: Post[]; education: Post[]; awards: { title: string; year?: string }[]; courses: { code: string; name: string }[];
  links: { cv: string; googleScholar: string; orcid: string; x: string; linkedin: string };
};

// Counted from the content files, except citations and h-index, which are typed in content/pi.json
export const piStats = statsData;

export type Patent = { type: 'Indian filing' | 'US patent' | 'US application'; title: string; number: string; inventors?: string; year?: string; partner?: string };
export const patents = patentsData as Patent[];

export const lab = labData as unknown as {
  joinIntro: string;
  openings?: { title: string; details?: string; deadline?: string; link?: string }[];
  waysToJoin: { title: string; text: string; links?: { label: string; url: string }[] }[];
  howToApply: string[];
  instruments?: { name: string; detail?: string }[]; // Research page; hidden while empty
  funding?: { agency: string; title?: string; years?: string }[]; // Research page; hidden while empty
};
