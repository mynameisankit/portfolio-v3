import type { ReactNode } from 'react';
import Image from 'next/image';
import Link from '@/app/_components/localization/Link';
import { Text } from '@/app/_components/localization/Text';
import { ConditionalRenderer } from '@/app/_components/ui/ConditionalRenderer';
import { ContentLanguageNotice } from '@/app/blogs/_components/article/ContentLanguageNotice';
import { getCategory, type Post } from '@/data/blog/model';
import { cn } from '@/lib/className.utils';
import { TableOfContents } from './TableOfContents';

export function BlogArticle({ post, children }: { post: Post; children: ReactNode }) {
  return (
    <article className="blog-reader w-full pb-[45px] [&_pre]:p-[22px] [&_pre]:[overflow:auto] [&_pre]:bg-card [&_pre]:border [&_pre]:border-border [&_pre]:rounded-md [&_blockquote]:my-6 [&_blockquote]:mx-0 [&_blockquote]:pl-5 [&_blockquote]:[border-left:3px_solid_var(--primary)] [&_blockquote]:text-muted-foreground [&_figcaption]:text-[13px] [&_figcaption]:text-muted-foreground [&_figure]:my-7 [&_figure]:mx-0">
      <figure className="m-0!">
        <div className="relative h-56 w-full sm:h-80 lg:h-[28rem] 2xl:h-[34rem]">
          <Image
            src={post.cover.url}
            alt={post.cover.alt}
            fill
            loading="eager"
            className="object-cover [mask-image:linear-gradient(to_bottom,black_55%,transparent)]"
            sizes="(min-width: 2560px) 50vw, (min-width: 1024px) 60vw, 100vw"
          />
        </div>
        <ConditionalRenderer shouldRender={!!post.cover.caption}>
          <figcaption className="px-[5%]">{post.cover.caption}</figcaption>
        </ConditionalRenderer>
      </figure>
      <div className="px-[5%]">
        <Link href={`/blogs/${post.category}`}>
          ← <Text>{getCategory(post.category)?.label}</Text>
        </Link>
        <header className="mt-7 mb-8">
          <p className="text-xs tracking-wide text-muted-foreground">
            {post.minutes} <Text>min read</Text>
          </p>
          <h1 className="mt-3 text-4xl leading-[1.1] font-semibold tracking-tight wrap-break-word sm:text-5xl xl:text-[3.5rem]">
            <Text>{post.title}</Text>
          </h1>
          <ConditionalRenderer shouldRender={!!post.description}>
            <p className="mt-2 max-w-[60ch] text-xl leading-snug font-medium wrap-break-word text-muted-foreground sm:text-2xl">
              <Text>{post.description}</Text>
            </p>
          </ConditionalRenderer>
          {post.tags.length > 0 && (
            <ul aria-label="Article tags" role="list" className="mt-4 flex flex-wrap gap-2">
              {[...new Set(post.tags)].map((tag) => (
                <li
                  key={tag}
                  className="max-w-full rounded-full border border-border bg-card px-3 py-1 text-sm wrap-anywhere text-muted-foreground"
                >
                  <Text>{tag}</Text>
                </li>
              ))}
            </ul>
          )}
        </header>
        <ContentLanguageNotice sources={[post.title, post.description, ...post.body]} />
        <TableOfContents headings={post.headings} />
        <div
          className={cn(
            '[&>p]:mb-[1.5625rem] [&>p]:text-[1.1875rem] [&>p]:leading-[1.85]',
            '[&_:is(h1,h2,h3,h4,h5,h6)]:scroll-mt-24 [&_:is(h1,h2,h3,h4,h5,h6)]:wrap-break-word [&_:is(h1,h2,h3,h4,h5,h6)]:leading-tight [&_:is(h1,h2,h3,h4,h5,h6)]:font-semibold',
            '[&_:is(h1,h2)]:mt-8 [&_:is(h1,h2)]:mb-4 [&_:is(h1,h2)]:text-[clamp(1.625rem,1.375rem+1vw,2rem)] [&_:is(h1,h2)]:tracking-tight',
            '[&_:is(h3,h4,h5,h6)]:mt-6 [&_:is(h3,h4,h5,h6)]:mb-3 [&_h3]:text-[clamp(1.375rem,1.25rem+0.5vw,1.625rem)] [&_h4]:text-[1.3125rem] [&_:is(h5,h6)]:text-[1.1875rem]',
            '[&_:is(ol,ul)]:mt-4 [&_:is(ol,ul)]:mb-6 [&_:is(ol,ul)]:ps-[1.75em] [&_:is(ol,ul)]:text-[1.1875rem] [&_:is(ol,ul)]:leading-[1.85] [&_ol]:list-decimal [&_ul]:list-disc',
            '[&_li+li]:mt-1.5 [&_li_:is(ol,ul)]:mt-1.5 [&_li_:is(ol,ul)]:mb-0 [&_:is(p,li)_a]:text-primary [&_:is(p,li)_a]:underline',
            '[&_img]:mx-auto [&_img]:h-auto [&_img]:w-auto [&_img]:max-w-full [&_figcaption]:text-center',
          )}
        >
          {children}
        </div>
        <hr className="border-0 [border-top:1px_solid_var(--border)] my-[35px] mx-0" />
        <Link href="/blogs">
          <Text>Browse all writing</Text>
        </Link>
      </div>
    </article>
  );
}
