import clsx from 'clsx';
import { Link } from 'gatsby';
import * as React from 'react';
import { useContext, useState } from 'react';
import MODULE_ORDERING, {
  Chapter,
  SECTION_LABELS,
} from '../../../../content/ordering';
import MarkdownLayoutContext from '../../../context/MarkdownLayoutContext';
import { useUserProgressOnModules } from '../../../context/UserDataContext/properties/userProgress';
import { MarkdownLayoutSidebarModuleLinkInfo } from '../../../models/module';
import { SolutionInfo } from '../../../models/solution';
import { ClientOnly } from '../../ClientOnly';
import SectionsDropdown from '../../SectionsDropdown';
import Accordion from './Accordion';
import { MINT_SECTION, MINT_TOPICS, mintPagePath } from './mintSubtopics';

export interface NavLinkGroup {
  label: string;
  /** Main topic this subtopic sits under in the sidebar, if any. */
  group?: string;
  children: MarkdownLayoutSidebarModuleLinkInfo[];
}

/** An item in a main topic's dropdown: a lesson, or the blank MINT page. */
type SidebarItem =
  | { kind: 'lesson'; link: NavLinkGroup }
  | { kind: 'mint'; label: string; url: string };

type SidebarEntry =
  | { kind: 'link'; link: NavLinkGroup }
  | { kind: 'group'; name: string; items: SidebarItem[] };

/**
 * An item inside a main topic's dropdown, drawn like the original
 * usamoguide.com sidebar items (ItemLink): a dot on the left, grey text,
 * blue with a line when it is the open page, and the dot coloured by the
 * reading progress of the lesson (if it has one).
 */
function DropdownItemLink({
  label,
  url,
  isActive,
  progressModuleId,
}: {
  label: string;
  url: string;
  isActive: boolean;
  progressModuleId?: string;
}) {
  // Scroll the open page's item into view once it is drawn (ClientOnly draws
  // it after the first render, so a plain effect would find nothing yet).
  const itemRef = React.useCallback(
    (el: HTMLSpanElement | null) => {
      if (el && isActive) el.scrollIntoView({ block: 'center' });
    },
    [isActive]
  );

  const userProgressOnModules = useUserProgressOnModules();
  const progress =
    (progressModuleId && userProgressOnModules[progressModuleId]) ||
    'Not Started';
  const progressClass =
    PROGRESS_CLASSES[progress] ??
    (isActive
      ? 'link-with-progress-container--active'
      : 'link-with-progress-container--default');

  return (
    <ClientOnly>
      <span className={`link-with-progress-container ${progressClass}`}>
        <Link
          to={`${url}${typeof location !== 'undefined' ? location.search : ''}`}
          aria-current={isActive ? 'page' : undefined}
        >
          <span
            className={clsx(
              'link-with-progress-link dark:hover:text-dark-high-emphasis flex items-center py-3 pr-4 pl-12 text-sm leading-5 hover:bg-blue-50 focus:bg-blue-100 dark:hover:bg-gray-900 dark:focus:bg-gray-800',
              isActive && 'link-with-progress-link--active font-medium'
            )}
            ref={itemRef}
          >
            {label}
          </span>
        </Link>
      </span>
    </ClientOnly>
  );
}

/** Dot colour class for each reading progress (as in ItemLink). */
const PROGRESS_CLASSES: Partial<Record<string, string>> = {
  Reading: 'link-with-progress-container--reading',
  Practicing: 'link-with-progress-container--practicing',
  Complete: 'link-with-progress-container--complete',
  Skipped: 'link-with-progress-container--skipped',
  Ignored: 'link-with-progress-container--ignored',
};

/** A subtopic outside any dropdown: links to the subtopic's first lesson. */
function SubtopicLink({
  link,
  isActive,
}: {
  link: NavLinkGroup;
  isActive: boolean;
}) {
  return (
    <Link
      to={`${link.children[0].url}${
        typeof location !== 'undefined' ? location.search : ''
      }`}
      className={clsx(
        'dark:text-dark-high-emphasis block py-3 pr-4 text-sm leading-5 text-gray-800 transition duration-150 ease-in-out hover:bg-[var(--sidebar-hover-bg)]',
        'border-b border-gray-200 pl-4 font-semibold last:border-b-0 dark:border-gray-800',
        isActive && 'bg-[var(--sidebar-active-bg)] font-semibold'
      )}
      aria-current={isActive ? 'page' : undefined}
    >
      {link.label}
    </Link>
  );
}

export const SidebarNav = () => {
  const { markdownLayoutInfo, sidebarLinks, activeIDs } = useContext(
    MarkdownLayoutContext
  )!;

  let oriSection =
    markdownLayoutInfo instanceof SolutionInfo
      ? 'general'
      : markdownLayoutInfo.section;
  if (markdownLayoutInfo instanceof SolutionInfo) {
    for (const section of Object.keys(
      SECTION_LABELS
    ) as (keyof typeof SECTION_LABELS)[]) {
      MODULE_ORDERING[section].forEach((category: Chapter) => {
        category.items.forEach(moduleID => {
          if (activeIDs.includes(moduleID)) {
            oriSection = section;
          }
        });
      });
    }
  }

  const [activeSection, setActiveSection] = useState(oriSection);

  const links: NavLinkGroup[] = React.useMemo(() => {
    return MODULE_ORDERING[activeSection].map((category: Chapter) => ({
      label: category.name,
      group: category.group,
      // Avoid ever producing `undefined` children at runtime (SSG would crash).
      children: category.items.reduce<MarkdownLayoutSidebarModuleLinkInfo[]>(
        (acc, moduleID) => {
          const link = sidebarLinks.find(x => x.id === moduleID);
          if (link) acc.push(link);
          return acc;
        },
        []
      ),
    }));
  }, [activeSection, sidebarLinks]);

  const entries: SidebarEntry[] = React.useMemo(() => {
    const result: SidebarEntry[] = [];
    const withLessons = links.filter(link => link.children.length > 0);
    const used = new Set<NavLinkGroup>();

    // In the Olympiad section every MINT subtopic is listed under its main
    // topic: its lesson when there is one, otherwise the site's blank page
    // showing that subtopic on MINT.
    if (activeSection === MINT_SECTION) {
      for (const topic of MINT_TOPICS) {
        const items: SidebarItem[] = topic.subtopics.map(name => {
          const lesson = withLessons.find(
            l => l.group === topic.name && l.label === name
          );
          if (lesson) {
            used.add(lesson);
            return { kind: 'lesson', link: lesson };
          }
          return {
            kind: 'mint',
            label: name,
            url: mintPagePath(topic.name, name),
          };
        });
        result.push({ kind: 'group', name: topic.name, items });
      }
    }

    // Any other chapter with lessons: under its main topic if it names one
    // (in list order), otherwise on its own.
    for (const link of withLessons) {
      if (used.has(link)) continue;
      if (!link.group) {
        result.push({ kind: 'link', link });
        continue;
      }
      const existing = result.find(
        (e): e is Extract<SidebarEntry, { kind: 'group' }> =>
          e.kind === 'group' && e.name === link.group
      );
      if (existing) {
        existing.items.push({ kind: 'lesson', link });
      } else {
        result.push({
          kind: 'group',
          name: link.group,
          items: [{ kind: 'lesson', link }],
        });
      }
    }
    return result;
  }, [links, activeSection]);

  const isLinkActive = (link: NavLinkGroup) =>
    link.children.some(x => activeIDs.includes(x.id));
  // A blank MINT page marks itself active by passing its own path.
  const isItemActive = (item: SidebarItem) =>
    item.kind === 'lesson'
      ? isLinkActive(item.link)
      : activeIDs.includes(item.url);

  return (
    <nav className="flex h-0 grow flex-col bg-[#0e0c18] dark:bg-[#0e0c18]">
      <div className="shrink-0 border-b border-gray-200 dark:border-gray-800">
        <div className="my-4 flex justify-center">
          <SectionsDropdown
            currentSection={activeSection}
            sidebarNav={true}
            onSelect={s => setActiveSection(s as any)}
          />
        </div>
      </div>
      <div className="h-0 flex-1 overflow-y-auto">
        {entries.map(entry =>
          entry.kind === 'link' ? (
            <SubtopicLink
              key={entry.link.label}
              link={entry.link}
              isActive={isLinkActive(entry.link)}
            />
          ) : (
            <Accordion
              key={entry.name}
              label={entry.name}
              isActive={entry.items.some(isItemActive)}
              defaultExpanded={false}
            >
              {entry.items.map(item =>
                item.kind === 'lesson' ? (
                  <DropdownItemLink
                    key={item.link.label}
                    label={item.link.label}
                    url={item.link.children[0].url}
                    isActive={isLinkActive(item.link)}
                    progressModuleId={item.link.children[0].id}
                  />
                ) : (
                  <DropdownItemLink
                    key={item.label}
                    label={item.label}
                    url={item.url}
                    isActive={isItemActive(item)}
                    progressModuleId={item.url}
                  />
                )
              )}
            </Accordion>
          )
        )}
      </div>
    </nav>
  );
};
