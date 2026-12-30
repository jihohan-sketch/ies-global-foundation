import type { Branch } from '@/content/site'

/**
 * Stands in for a branch's photographs or events until there are some. It says
 * so plainly and points to the branch's own site.
 */
export function BranchNotice({ branch, children }: { branch: Branch; children: string }) {
  return (
    <div className="flex flex-col items-start gap-8 border-y py-12 sm:flex-row sm:items-center">
      <img src={branch.crest} alt="" width={112} height={112} loading="lazy" className="h-28 w-28 shrink-0" />
      <div>
        <p className="max-w-[34rem] font-semibold tracking-[-0.02em] text-[1.625rem] leading-snug text-navy">{children}</p>
        <a href={branch.website} target="_blank" rel="noopener noreferrer" className="link mt-4 inline-block font-medium text-navy">
          {branch.websiteLabel}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </div>
  )
}
