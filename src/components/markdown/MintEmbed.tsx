import * as React from 'react';

/**
 * A MINT (math-intuitions.org) page shown inside the site: an "Open in new
 * tab" link above a framed embed. Used in each lesson's "Intuitions and
 * Problems" section and on the blank subtopic pages.
 */
export default function MintEmbed({
  url,
  title = 'Math Intuitions',
}: {
  url: string;
  title?: string;
}): JSX.Element {
  return (
    <>
      <div className="mb-2 text-right">
        <a href={url} target="_blank" rel="noreferrer" className="text-sm">
          Open in new tab ↗
        </a>
      </div>
      <iframe
        src={url}
        title={title}
        className="h-[75vh] w-full rounded-lg border border-gray-200 bg-white dark:border-gray-700"
      />
    </>
  );
}
