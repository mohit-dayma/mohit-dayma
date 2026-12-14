import type { MDXComponents } from 'mdx/types';
import { BlogImage } from './blog-image';
import { Callout } from './callout';
import {
  EventLoopComplexDemo,
  EventLoopSimpleDemo,
  EventLoopTimeoutDemo,
} from './event-loop-simulator';
import { AddressSplitter } from './memory/address-splitter';
import { CacheSimulator } from './memory/cache-simulator';
import { DramRowBuffer } from './memory/dram-row-buffer';
import { LatencyLadder } from './memory/latency-ladder';
import { DeepDive } from './shared/deep-dive';
import { CircleOfTrust } from './wtf/circle-of-trust';
import { ColdStartQueue } from './wtf/cold-start-queue';
import { FacetGame } from './wtf/facet-game';
import { GraphExplorer } from './wtf/graph-explorer';
import { MemoryDecision } from './wtf/memory-decision';
import { SalsaDemo } from './wtf/salsa-demo';

export const blogMdxComponents: MDXComponents = {
  h2: (props) => (
    <h2
      className="pt-6 text-2xl font-semibold tracking-tight text-white md:text-3xl"
      {...props}
    />
  ),
  h3: (props) => (
    <h3 className="pt-2 text-xl font-semibold text-white" {...props} />
  ),
  p: (props) => (
    <p className="text-base leading-relaxed text-muted md:text-lg" {...props} />
  ),
  ul: (props) => <ul className="list-disc space-y-2 pl-6" {...props} />,
  ol: (props) => <ol className="list-decimal space-y-2 pl-6" {...props} />,
  li: (props) => <li className="text-muted" {...props} />,
  strong: (props) => (
    <strong className="font-semibold text-foreground" {...props} />
  ),
  hr: (props) => <hr className="my-8 border-line-subtle" {...props} />,
  a: ({ href, children, ...props }) => {
    const isExternal = Boolean(href?.startsWith('http'));

    return (
      <a
        href={href}
        target={isExternal ? '_blank' : undefined}
        rel={isExternal ? 'noopener noreferrer' : undefined}
        className="font-medium text-sky-400 underline decoration-sky-400/50 decoration-[1.5px] underline-offset-4 transition-colors hover:text-sky-300 hover:decoration-sky-300 focus-visible:rounded-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
        {...props}
      >
        {children}
      </a>
    );
  },
  blockquote: (props) => (
    <blockquote
      className="my-6 border-l-2 border-line pl-4 italic text-muted"
      {...props}
    />
  ),
  pre: (props) => (
    <pre
      className="my-6 overflow-x-auto rounded-lg border border-line-subtle bg-surface p-4 text-sm md:text-base"
      {...props}
    />
  ),
  code: ({ className, ...props }) => {
    const isBlockCode = Boolean(className?.includes('language-'));

    if (isBlockCode) {
      return <code className={className} {...props} />;
    }

    return (
      <code
        className="rounded-md border border-line-subtle bg-surface px-1.5 py-0.5 font-mono text-[0.88em] text-foreground"
        {...props}
      />
    );
  },
  BlogImage,
  Callout,
  EventLoopSimpleDemo,
  EventLoopComplexDemo,
  EventLoopTimeoutDemo,
  CircleOfTrust,
  ColdStartQueue,
  FacetGame,
  GraphExplorer,
  MemoryDecision,
  SalsaDemo,
  DeepDive,
  LatencyLadder,
  DramRowBuffer,
  AddressSplitter,
  CacheSimulator,
};
