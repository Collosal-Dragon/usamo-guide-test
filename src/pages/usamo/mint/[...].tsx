import { graphql, HeadFC, PageProps, useStaticQuery } from 'gatsby';
import * as React from 'react';
import { useState } from 'react';
import Layout from '../../../components/layout';
import MintEmbed from '../../../components/markdown/MintEmbed';
import DesktopSidebar from '../../../components/MarkdownLayout/DesktopSidebar';
import MobileSideNav from '../../../components/MarkdownLayout/MobileSideNav';
import {
  findMintSubtopic,
  MINT_HOME,
  MINT_PAGE_PREFIX,
  MINT_SECTION,
  mintAuthor,
  mintPagePath,
  mintSubtopicUrl,
} from '../../../components/MarkdownLayout/SidebarNav/mintSubtopics';
import MarkdownLayoutContext from '../../../context/MarkdownLayoutContext';
import {
  MarkdownLayoutSidebarModuleLinkInfo,
  ModuleInfo,
} from '../../../models/module';

/** Main topic and subtopic named by a path like /usamo/mint/algebra/sequences/. */
function subtopicFromPath(pathname: string) {
  const rest = pathname.slice(MINT_PAGE_PREFIX.length).split('/');
  const [mainTopicSlug = '', subtopicSlug = ''] = rest.filter(Boolean);
  return findMintSubtopic(mainTopicSlug, subtopicSlug);
}

/** Every lesson, as the sidebar lists them (same data the lesson pages use). */
function useSidebarLinks(): MarkdownLayoutSidebarModuleLinkInfo[] {
  const data = useStaticQuery(graphql`
    query MintPageSidebarLinks {
      allXdm(
        filter: {
          fileAbsolutePath: { regex: "/content/" }
          fields: { division: { ne: null } }
        }
      ) {
        nodes {
          frontmatter {
            title
            id
          }
          fields {
            division
          }
        }
      }
    }
  `);
  return React.useMemo(
    () =>
      data.allXdm.nodes
        .filter(cur => cur.fields?.division)
        .map(cur => ({
          id: cur.frontmatter.id,
          title: cur.frontmatter.title ?? cur.frontmatter.id,
          section: cur.fields.division,
          url: `/${cur.fields.division}/${cur.frontmatter.id}`,
        })),
    [data.allXdm]
  );
}

/**
 * A blank page for one MINT subtopic: the site's Olympiad sidebar, and in the
 * main area only the MINT box (the same box each lesson shows above its
 * problems). The sidebar links here for subtopics that have no lesson.
 */
export default function MintSubtopicPage({ location }: PageProps) {
  const found = subtopicFromPath(location.pathname);
  const url = found
    ? mintSubtopicUrl(found.mainTopic, found.subtopic)
    : MINT_HOME;
  const title = found ? `${found.subtopic} · MINT` : 'MINT';
  // Lesson pages set the tab title with react-helmet, which can linger after
  // clicking through from a lesson, so set it here as well as in Head.
  React.useEffect(() => {
    document.title = title;
  }, [title]);

  const sidebarLinks = useSidebarLinks();
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  // The sidebar only needs to know it is in the Olympiad section and which
  // subtopic is open (marked by this page's path).
  const pageInfo = React.useMemo(
    () =>
      new ModuleInfo(
        'mint-page',
        MINT_SECTION,
        found?.subtopic ?? 'MINT',
        null,
        '',
        '',
        [],
        '',
        0,
        {},
        '',
        null
      ),
    [found?.subtopic]
  );
  const activeIDs = found
    ? [mintPagePath(found.mainTopic, found.subtopic)]
    : [];

  return (
    <Layout>
      <MarkdownLayoutContext.Provider
        value={{
          markdownLayoutInfo: pageInfo,
          sidebarLinks,
          activeIDs,
          uniqueID: null,
          isMobileNavOpen,
          setIsMobileNavOpen,
          moduleProgress: 'Not Started',
          handleCompletionChange: () => undefined,
        }}
      >
        <MobileSideNav />
        <DesktopSidebar />
        <div className="min-h-screen bg-[var(--bg-page)] lg:pl-80">
          <div className="sticky inset-x-0 top-0 z-10 flex items-center bg-[#0e0c18] pt-1 pl-1 lg:hidden">
            <button
              className="inline-flex h-12 w-12 items-center justify-center"
              aria-label="Open sidebar"
              onClick={() => setIsMobileNavOpen(true)}
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </button>
          </div>
          {/* Same side padding as the lesson pages' content column. */}
          <div className="px-5 py-8 sm:px-8 lg:px-10 xl:px-12">
            {/* Same title and author style as the lesson pages' header. */}
            <div className="mb-6">
              <h1 className="dark:text-dark-high-emphasis text-4xl font-bold text-gray-900 sm:text-6xl">
                {found?.subtopic ?? 'MINT'}
              </h1>
              {found && (
                <p className="dark:text-dark-med-emphasis mt-1 text-gray-500">
                  Author: {mintAuthor(found.mainTopic, found.subtopic)}
                </p>
              )}
            </div>
            {/* Same section heading the lessons put above their MINT box. */}
            <h2
              id="intuitions-and-problems"
              className="dark:text-dark-high-emphasis mt-12 mb-5 text-3xl leading-tight font-bold text-gray-700"
            >
              Intuitions and Problems
            </h2>
            <MintEmbed url={url} title={title} />
          </div>
        </div>
      </MarkdownLayoutContext.Provider>
    </Layout>
  );
}

export const Head: HeadFC = ({ location }) => {
  const found = subtopicFromPath(location.pathname);
  return <title>{found ? `${found.subtopic} · MINT` : 'MINT'}</title>;
};
