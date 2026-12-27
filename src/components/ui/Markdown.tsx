import Markdown, { type Components } from 'react-markdown'
import { TransitionLink } from '@/components/motion/TransitionLink'
import { SIZES } from '@/lib/images'
import { Picture } from './Picture'

const components: Components = {
  a: ({ href = '', children }) =>
    href.startsWith('/') ? (
      <TransitionLink to={href}>{children}</TransitionLink>
    ) : (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    ),
  img: ({ src, alt = '' }) => <Picture src={String(src)} alt={alt} sizes={SIZES.half} />,
  // The page title is the only h1.
  h1: ({ children }) => <h2>{children}</h2>,
}

/** Text written in the admin. HTML in it is shown as text, never run. */
export function Prose({ children, className }: { children: string; className?: string }) {
  return (
    <div className={`prose-ies ${className ?? ''}`}>
      <Markdown components={components}>{children}</Markdown>
    </div>
  )
}
