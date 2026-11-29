export interface NavLink {
  _key: string;
  label: string;
  linkType: 'page' | 'custom';
  page?: { _id?: string; slug: { current: string } } | null;
  customPath?: string;
  openInNewTab?: boolean;
}

export interface NavItem extends NavLink {
  children?: NavLink[];
  highlightButton?: boolean;
}

/**
 * Resolve a NavLink's raw sanity data down to a usable href.
 * "page" links build from the referenced page's slug; "custom" links are used as-is.
 */
export function resolveNavHref(link: NavLink): string {
  if (link.linkType === 'page' && link.page?.slug?.current) {
    return `/${link.page.slug.current}`;
  }
  return link.customPath || '#';
}


export const navigationQuery = `*[_type == "navigation"][0] {
  items[] {
    _key, label, linkType, page->{_id, slug}, customPath, openInNewTab, highlightButton,
    children[]{_key, label, linkType, page->{_id, slug}, customPath, openInNewTab}
  }
}`;
