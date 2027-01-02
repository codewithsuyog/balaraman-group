// Pages in the top nav. Join is reached from Contact.
// `menu` opens under a link on hover, keyboard focus or a tap.
export const siteLinks: { href: string; label: string; menu?: { href: string; label: string }[] }[] = [
  { href: '/', label: 'Home' },
  { href: '/research', label: 'Research' },
  { href: '/publications', label: 'Publications' },
  { href: '/team', label: 'People', menu: [{ href: '/pi', label: 'Principal Investigator' }, { href: '/team', label: 'Group Members' }, { href: '/alumni', label: 'Alumni' }] },
  { href: '/news', label: 'News' },
  { href: '/resources', label: 'Resources' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/contact', label: 'Contact' },
];
