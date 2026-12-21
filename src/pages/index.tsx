import { HeadFC, Link, navigate, withPrefix } from 'gatsby';
import * as React from 'react';
import MODULE_ORDERING from '../../content/ordering';
import { MINT_SECTION } from '../components/MarkdownLayout/SidebarNav/mintSubtopics';

/** The first Olympiad lesson in the sidebar order. */
const FIRST_LESSON_PATH = `/${MINT_SECTION}/${
  MODULE_ORDERING[MINT_SECTION].find(chapter => chapter.items.length > 0)
    ?.items[0]
}/`;

/** Home page: there is no landing page, so go straight to the first lesson. */
export default function IndexPage(): JSX.Element {
  React.useEffect(() => {
    navigate(FIRST_LESSON_PATH, { replace: true });
  }, []);
  return (
    <div className="min-h-screen bg-[var(--bg-page)] p-8">
      <Link to={FIRST_LESSON_PATH}>Go to the Olympiad lessons →</Link>
    </div>
  );
}

export const Head: HeadFC = () => (
  <>
    <title>USAMO Guide</title>
    <meta
      httpEquiv="refresh"
      content={`0; url=${withPrefix(FIRST_LESSON_PATH)}`}
    />
  </>
);
