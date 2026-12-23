import React from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize from 'rehype-sanitize';
import rehypeHighlight from 'rehype-highlight';
import { isSafeHttpOrRelativeUrl } from '@/lib/content-utils';
import { cn } from '@/lib/utils';

type MarkdownRendererProps = {
  content: string;
  className?: string;
};

export function MarkdownRenderer({ content, className }: MarkdownRendererProps) {
  return (
    <div className={cn('markdown-body space-y-5 text-base leading-7 text-foreground/90', className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize, [rehypeHighlight, { detect: true }]]}
        components={{
          h1: ({ children }) => (
            <h1 className="mt-8 scroll-mt-24 font-headline text-3xl font-bold tracking-tight text-foreground">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mt-8 scroll-mt-24 border-b border-border pb-2 font-headline text-2xl font-semibold tracking-tight text-foreground">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-6 scroll-mt-24 font-headline text-xl font-semibold tracking-tight text-foreground">
              {children}
            </h3>
          ),
          h4: ({ children }) => (
            <h4 className="mt-5 font-headline text-lg font-semibold text-foreground">{children}</h4>
          ),
          p: ({ children }) => <p className="leading-8 text-foreground/85">{children}</p>,
          ul: ({ children }) => (
            <ul className="ml-6 list-disc space-y-2 text-foreground/85">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="ml-6 list-decimal space-y-2 text-foreground/85">{children}</ol>
          ),
          li: ({ children }) => <li className="leading-7">{children}</li>,
          blockquote: ({ children }) => (
            <blockquote className="my-5 rounded-r-xl border-l-4 border-primary bg-primary/5 px-5 py-4 text-foreground/90">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-8 border-border" />,
          pre: ({ children }) => (
            <pre className="my-5 overflow-x-auto rounded-xl border border-border bg-slate-950 p-4 text-sm leading-6 text-slate-100 shadow-sm">
              {children}
            </pre>
          ),
          code: ({ className: codeClassName, children, ...props }) => {
            const isBlock = Boolean(codeClassName?.includes('language-') || codeClassName?.includes('hljs'));
            if (isBlock) {
              return (
                <code className={cn('font-mono text-sm', codeClassName)} {...props}>
                  {children}
                </code>
              );
            }
            return (
              <code
                className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.875em] text-foreground"
                {...props}
              >
                {children}
              </code>
            );
          },
          a: ({ href, children }) => {
            const safeHref = href && isSafeHttpOrRelativeUrl(href) ? href : '#';
            if (safeHref.startsWith('/')) {
              return (
                <Link
                  href={safeHref}
                  className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
                >
                  {children}
                </Link>
              );
            }
            return (
              <a
                href={safeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary underline underline-offset-4 hover:text-primary/80"
              >
                {children}
              </a>
            );
          },
          img: ({ src, alt }) => {
            const safeSrc = typeof src === 'string' && isSafeHttpOrRelativeUrl(src) ? src : '';
            if (!safeSrc) return null;
            return (
              <figure className="my-6 overflow-hidden rounded-xl border border-border bg-muted/30">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={safeSrc}
                  alt={alt || ''}
                  className="h-auto w-full object-cover"
                  loading="lazy"
                />
                {alt ? (
                  <figcaption className="border-t border-border px-4 py-2 text-center text-xs text-muted-foreground">
                    {alt}
                  </figcaption>
                ) : null}
              </figure>
            );
          },
          table: ({ children }) => (
            <div className="my-6 overflow-x-auto rounded-lg border border-border">
              <table className="w-full border-collapse text-left text-sm">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border-b border-border bg-muted px-4 py-2.5 font-semibold text-foreground">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-b border-border px-4 py-2.5 text-foreground/85">{children}</td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
