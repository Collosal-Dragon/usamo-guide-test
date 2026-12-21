import * as React from 'react';
import { useContext } from 'react';
import MarkdownLayoutContext from '../../context/MarkdownLayoutContext';
import { mintUrlForModule } from '../MarkdownLayout/SidebarNav/mintSubtopics';
import MintEmbed from './MintEmbed';
import { ProblemsList } from './ProblemsList/ProblemsList';

/**
 * The lesson's "Intuitions and Problems" section: the lesson's subtopic on
 * math-intuitions.org shown inside the page, with the lesson's problem table
 * right below it. The subtopic comes from the lesson's chapter in
 * content/ordering.ts (its `group` and `name`).
 *
 * MDX usage (under a "## Intuitions and Problems" heading):
 *   <IntuitionsAndProblems problems="practice" />
 */
export default function IntuitionsAndProblems({
  problems,
}: {
  problems: string;
}): JSX.Element {
  const layout = useContext(MarkdownLayoutContext);
  const url = mintUrlForModule(layout?.markdownLayoutInfo?.id);

  return (
    <div className="my-6">
      <div className="mb-6">
        <MintEmbed url={url} />
      </div>
      <ProblemsList problems={problems} />
    </div>
  );
}
