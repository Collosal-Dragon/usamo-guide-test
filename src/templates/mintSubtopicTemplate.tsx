import { graphql, HeadFC, PageProps, useStaticQuery } from 'gatsby';
import * as React from 'react';
import { useContext, useState } from 'react';
import { ClientOnly } from '../components/ClientOnly';
import Layout from '../components/layout';
import MintEmbed from '../components/markdown/MintEmbed';
import DesktopSidebar from '../components/MarkdownLayout/DesktopSidebar';
import MarkCompleteButton from '../components/MarkdownLayout/MarkCompleteButton';
import MobileAppBar from '../components/MarkdownLayout/MobileAppBar';
import MobileSideNav from '../components/MarkdownLayout/MobileSideNav';
import NavBar from '../components/MarkdownLayout/NavBar';
import {
  MINT_HOME,
  MINT_SECTION,
  mintAuthor,
  mintPagePath,
  mintSubtopicUrl,
} from '../components/MarkdownLayout/SidebarNav/mintSubtopics';
import ConfettiContext, { ConfettiProvider } from '../context/ConfettiContext';
import MarkdownLayoutContext from '../context/MarkdownLayoutContext';
import {
  useSetProgressOnModule,
  useUserProgressOnModules,
} from '../context/UserDataContext/properties/userProgress';
import {
  MarkdownLayoutSidebarModuleLinkInfo,
  ModuleInfo,
  ModuleProgress,
} from '../models/module';

/** The subtopic a page shows, given by gatsby-node when it creates the page. */
type MintPageContext = { mainTopic: string; subtopic: string };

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
 * Template for the page of one MINT subtopic (one page per subtopic is made
 * in gatsby-node.ts at /usamo/mint/<topic>/<subtopic>/): the site's Olympiad
 * sidebar, and in the main area the lesson pages' top bar, title, author and
 * progress button, then the MINT box (the same box each lesson shows above
 * its problems). The sidebar links here for subtopics that have no lesson.
 */
export default function MintSubtopicPage(
  props: PageProps<object, MintPageContext>
) {
  return (
    <ConfettiProvider>
      <MintSubtopicPageContent {...props} />
    </ConfettiProvider>
  );
}

function MintSubtopicPageContent({
  pageContext,
}: PageProps<object, MintPageContext>) {
  const found: MintPageContext | null = pageContext?.subtopic
    ? pageContext
    : null;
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
  // A MINT page's id is its own path: the sidebar marks it open with it,
  // Prev/Next find it in the page order with it, and progress is saved
  // under it.
  const pageId = found ? mintPagePath(found.mainTopic, found.subtopic) : '';
  const pageInfo = React.useMemo(() => {
    const info = new ModuleInfo(
      pageId,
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
    );
    info.url = pageId;
    return info;
  }, [pageId, found?.subtopic]);

  // Reading progress, as on the lesson pages (see MarkdownLayout).
  const userProgressOnModules = useUserProgressOnModules();
  const setModuleProgress = useSetProgressOnModule();
  const moduleProgress =
    (userProgressOnModules && userProgressOnModules[pageId]) || 'Not Started';
  const showConfetti = useContext(ConfettiContext);
  const handleCompletionChange = (progress: ModuleProgress) => {
    if (moduleProgress === progress) return;
    setModuleProgress(pageId, progress);
    if (
      moduleProgress !== 'Complete' &&
      (progress === 'Practicing' || progress === 'Complete')
    ) {
      showConfetti?.();
    }
  };

  return (
    <Layout>
      <MarkdownLayoutContext.Provider
        value={{
          markdownLayoutInfo: pageInfo,
          sidebarLinks,
          activeIDs: pageId ? [pageId] : [],
          uniqueID: null,
          isMobileNavOpen,
          setIsMobileNavOpen,
          moduleProgress,
          handleCompletionChange,
        }}
      >
        <MobileSideNav />
        <DesktopSidebar />
        <div className="min-h-screen w-full bg-[var(--bg-page)] lg:pl-80">
          <MobileAppBar />
          {/* Same column, spacing and top/bottom bars as the lesson pages
              (MarkdownLayout's ContentContainer). */}
          <main className="relative overflow-x-hidden pt-6 focus:outline-hidden lg:pt-2">
            <div className="px-5 sm:px-8 lg:px-10 xl:px-12">
              <div className="hidden lg:block">
                <NavBar />
                <div className="h-8" />
              </div>

              {/* Same title, author and progress button as the lesson
                  pages' header (ModuleHeaders). */}
              <div className="mb-4 sm:flex sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <h1 className="dark:text-dark-high-emphasis text-4xl font-bold text-gray-900 sm:text-6xl">
                    {found?.subtopic ?? 'MINT'}
                  </h1>
                  {found && (
                    <p className="dark:text-dark-med-emphasis mt-1 text-gray-500">
                      Author: {mintAuthor(found.mainTopic, found.subtopic)}
                    </p>
                  )}
                </div>
                {found && (
                  <div className="ml-4 hidden lg:flex lg:shrink-0">
                    <ClientOnly>
                      <MarkCompleteButton
                        state={moduleProgress}
                        onChange={handleCompletionChange}
                      />
                    </ClientOnly>
                  </div>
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

              <div className="pt-4 pb-6">
                <NavBar alignNavButtonsRight={false} />
              </div>
            </div>
          </main>
        </div>
      </MarkdownLayoutContext.Provider>
    </Layout>
  );
}

export const Head: HeadFC<object, MintPageContext> = ({ pageContext }) => (
  <title>
    {pageContext?.subtopic ? `${pageContext.subtopic} · MINT` : 'MINT'}
  </title>
);
