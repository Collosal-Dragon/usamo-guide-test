// Section -> Chapter -> Module

export type SectionID =
  | 'general'
  | 'foundations'
  | 'intermediate'
  | 'advanced'
  | 'usamo';

export type Chapter = {
  /** Main topic the sidebar shows this chapter under, as a dropdown. */
  group?: string;
  name: string;
  items: string[];
  description?: string;
};

const MODULE_ORDERING: { [key in SectionID]: Chapter[] } = {
  general: [],
  foundations: [],
  intermediate: [],
  advanced: [],
  usamo: [
    {
      group: 'Algebra',
      name: 'Functional Equations',
      items: ['introduction-to-function-equations'],
    },
    {
      group: 'Algebra',
      name: 'Inequality',
      items: ['inequalities-olympiad'],
    },
    {
      group: 'Geometry',
      name: 'Angle Chasing',
      items: ['olympiad-angle-chasing'],
    },
    {
      group: 'Geometry',
      name: 'Construction',
      items: ['olympiad-geometry'],
    },
    {
      group: 'Combinatorics',
      name: 'Local techniques',
      items: ['induction-oly'],
    },
    {
      group: 'Combinatorics',
      name: 'Graph Theory',
      items: ['graph-theory-intro'],
    },
    {
      group: 'Number Theory',
      name: 'Divisibility',
      items: ['olympiad-number-theory'],
    },
    {
      group: 'Number Theory',
      name: 'Modular arithmetic',
      items: ['orders-number-theory'],
    },
    {
      group: 'Number Theory',
      name: 'P-adic valuation',
      items: ['lifting-the-exponent-lemma-p1', 'lifting-the-exponent-lemma-p2'],
    },
    {
      group: 'Number Theory',
      name: 'Diophantines',
      items: ['advanced-diophantine-equations'],
    },
    {
      group: 'Number Theory',
      name: 'Expressions',
      items: ['exponents-nt'],
    },
    {
      group: 'Problem Solving',
      name: 'Competition mentality',
      items: ['strategy-writeup'],
    },
    {
      group: 'Problem Solving',
      name: 'General advice',
      items: ['proof-writing-basics'],
    },
  ],
};

export default MODULE_ORDERING;
export const SECTIONS: SectionID[] = Object.keys(
  MODULE_ORDERING
) as SectionID[];
export const SECTION_LABELS: { [key in SectionID]: string } = {
  general: 'General',
  foundations: 'Foundations (AMC 8)',
  intermediate: 'Intermediate (AMC 10-12)',
  advanced: 'Advanced (AIME)',
  usamo: 'Olympiad (USA(J)MO)',
} as const;
export const SECTION_SEO_DESCRIPTION: { [key in SectionID]: string } = {
  general:
    'Getting started with olympiad math: using this guide, contest pathways worldwide, practice habits, contest strategy, and resources.',
  foundations:
    'AMC 8 preparation: arithmetic, data analysis, algebra, geometry, number theory, combinatorics, and probability.',
  intermediate:
    'AMC 10/12 topics: algebra, functional equations, counting, probability, number theory, geometry, inequalities, and sequences.',
  advanced:
    'AIME-level techniques: advanced number theory, counting, polynomials, complex numbers, geometry, trig, inequalities, and generating functions.',
  usamo:
    'USAMO preparation: proof writing, induction, extremal arguments, olympiad number theory and geometry, and contest strategy.',
};
export const SECTION_SEO_TITLES: { [key in SectionID]: string } = {
  general: 'General',
  foundations: 'Foundations (AMC 8)',
  intermediate: 'Intermediate (AMC 10-12)',
  advanced: 'Advanced (AIME)',
  usamo: 'Olympiad (USA(J)MO)',
};

const moduleIDToSectionMap: { [key: string]: SectionID } = {};

SECTIONS.forEach(section => {
  MODULE_ORDERING[section].forEach(category => {
    category.items.forEach(moduleID => {
      moduleIDToSectionMap[moduleID] = section;
    });
  });
});

export { moduleIDToSectionMap, moduleIDToURLMap };

const moduleIDToURLMap: { [key: string]: string } = {};

SECTIONS.forEach(section => {
  MODULE_ORDERING[section].forEach(category => {
    category.items.forEach(moduleID => {
      moduleIDToURLMap[moduleID] = `/${section}/${moduleID}`;
    });
  });
});
