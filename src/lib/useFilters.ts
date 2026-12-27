import { useSearchParams } from 'react-router-dom'
import { branchById } from '@/content/site'

/** Filters kept in the address, so a filtered page can be linked to. */
export function useFilters() {
  const [params, setParams] = useSearchParams()
  const set = (values: Record<string, string | null>) =>
    setParams(
      (p) => {
        for (const [key, value] of Object.entries(values)) {
          if (value === null) p.delete(key)
          else p.set(key, value)
        }
        return p
      },
      { replace: true, preventScrollReset: true },
    )
  return { params, set, branch: branchById(params.get('branch') ?? undefined) }
}
