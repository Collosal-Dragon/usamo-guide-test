import MODULE_ORDERING, { SectionID } from '../../../../content/ordering';

/**
 * MINT (math-intuitions.org) main topics and their subtopics, in MINT's order.
 *
 * The Olympiad sidebar shows every subtopic here under its main topic. A
 * subtopic links to its lesson when `content/ordering.ts` has a chapter with
 * the same `group` and `name`; otherwise it opens the site's blank page that
 * shows only that subtopic on MINT (src/templates/mintSubtopicTemplate.tsx).
 */
export const MINT_HOME = 'https://math-intuitions.org/';

export interface MintMainTopic {
  name: string;
  url: string;
  subtopics: string[];
}

export const MINT_SECTION: SectionID = 'usamo';

export const MINT_TOPICS: MintMainTopic[] = [
  {
    name: 'Algebra',
    url: 'https://math-intuitions.org/algebra',
    subtopics: [
      'Functional Equations',
      'Inequality',
      'Sequences',
      'Polynomials',
      'Others',
    ],
  },
  {
    name: 'Geometry',
    url: 'https://math-intuitions.org/geometry',
    subtopics: [
      'Angle Chasing',
      'Circles',
      'Triangle',
      'Quadrilaterals',
      'Length chasing',
      'Symmetry',
      'Transformations',
      'Computational',
      'Projective tools',
      'Construction',
      'Simplification',
      'Others',
    ],
  },
  {
    name: 'Combinatorics',
    url: 'https://math-intuitions.org/combinatorics',
    subtopics: [
      'Counting',
      'Local techniques',
      'Global techniques',
      'Graph Theory',
      'Grids',
      'Processes',
      'Constructive processes',
      'Bounding',
      'Others',
    ],
  },
  {
    name: 'Number Theory',
    url: 'https://math-intuitions.org/number-theory',
    subtopics: [
      'Divisibility',
      'Primes',
      'Modular arithmetic',
      'Special functions',
      'P-adic valuation',
      'Diophantines',
      'Descent',
      'Expressions',
      'Bounding',
      'Integer polynomials',
      'Constructions',
      'Others',
    ],
  },
  {
    name: 'Problem Solving',
    url: 'https://math-intuitions.org/problem-solving',
    subtopics: [
      'Symmetry',
      'Equality case',
      'Generalisation',
      'Reduction',
      'Equivalent statements',
      'Competition mentality',
      'General advice',
    ],
  },
];

/** MINT's own slug rule, e.g. 'P-adic valuation' -> 'p-adic-valuation'. */
export function mintSlug(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * MINT page for a subtopic: the main topic's page filtered to that subtopic
 * (MINT reads `?sub=`). Falls back to the main topic page, then MINT's home.
 */
export function mintSubtopicUrl(mainTopic: string, subtopic?: string): string {
  const topic = MINT_TOPICS.find(t => t.name === mainTopic);
  if (!topic) return MINT_HOME;
  if (!subtopic || !topic.subtopics.includes(subtopic)) return topic.url;
  return `${topic.url}?sub=${mintSlug(subtopic)}`;
}

/** MINT page for a lesson, from its chapter in the Olympiad lesson list. */
export function mintUrlForModule(moduleId: string | undefined): string {
  if (!moduleId) return MINT_HOME;
  const chapter = MODULE_ORDERING[MINT_SECTION].find(c =>
    c.items.includes(moduleId)
  );
  if (!chapter?.group) return MINT_HOME;
  return mintSubtopicUrl(chapter.group, chapter.name);
}

/** Path prefix of the site's blank pages that show one MINT subtopic. */
export const MINT_PAGE_PREFIX = '/usamo/mint';

/** Site path of the blank page showing a subtopic's MINT page. */
export function mintPagePath(mainTopic: string, subtopic: string): string {
  return `${MINT_PAGE_PREFIX}/${mintSlug(mainTopic)}/${mintSlug(subtopic)}/`;
}

/**
 * Author shown under the title of each blank MINT subtopic page, keyed by
 * "<main topic>/<subtopic>", e.g. 'Number Theory/Primes': 'Jane Doe'.
 * Subtopics not listed show MINT_AUTHOR_PLACEHOLDER.
 */
export const MINT_AUTHORS: Record<string, string> = {};

export const MINT_AUTHOR_PLACEHOLDER = '_';

export function mintAuthor(mainTopic: string, subtopic: string): string {
  return MINT_AUTHORS[`${mainTopic}/${subtopic}`] ?? MINT_AUTHOR_PLACEHOLDER;
}

/**
 * Every page of the Olympiad section in sidebar order, for Prev/Next: under
 * each MINT main topic, each subtopic's lessons (all of them, in order) or,
 * for a subtopic without lessons, its MINT page; then lessons in chapters
 * outside the MINT topics. A MINT page's id is its path (see mintPagePath).
 */
export function olympiadPageOrder(
  lessons: { id: string; url: string }[]
): { id: string; url: string }[] {
  const chapters = MODULE_ORDERING[MINT_SECTION];
  const lessonsOf = (items: string[]) =>
    items
      .map(id => lessons.find(l => l.id === id))
      .filter((l): l is { id: string; url: string } => !!l);
  const usedChapters = new Set<(typeof chapters)[number]>();
  const order: { id: string; url: string }[] = [];
  for (const topic of MINT_TOPICS) {
    for (const subtopic of topic.subtopics) {
      const chapter = chapters.find(
        c =>
          c.group === topic.name &&
          c.name === subtopic &&
          lessonsOf(c.items).length > 0
      );
      if (chapter) {
        usedChapters.add(chapter);
        order.push(...lessonsOf(chapter.items));
      } else {
        const path = mintPagePath(topic.name, subtopic);
        order.push({ id: path, url: path });
      }
    }
  }
  for (const chapter of chapters) {
    if (!usedChapters.has(chapter)) order.push(...lessonsOf(chapter.items));
  }
  return order;
}
