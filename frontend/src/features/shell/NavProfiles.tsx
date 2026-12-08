import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { listFamilies, type FamilySummary } from '../../api/families'
import { listProfiles, type Profile } from '../../api/profiles'

type NavProfiles = {
  /** The profiles this account can open, or null until the first load. */
  profiles: Profile[] | null
  /** The account's families, for grouping the sidebar by family name. Empty if they can't load. */
  families: FamilySummary[]
  /** Pages call this after adding, renaming, or deleting a profile or family, so the sidebar follows. */
  reload: () => void
}

const Context = createContext<NavProfiles>({ profiles: null, families: [], reload: () => {} })

export function NavProfilesProvider({ children }: { children: ReactNode }) {
  const [profiles, setProfiles] = useState<Profile[] | null>(null)
  const [families, setFamilies] = useState<FamilySummary[]>([])
  const [revision, setRevision] = useState(0)

  useEffect(() => {
    let ignore = false
    listProfiles().then(
      (result) => {
        if (!ignore) {
          setProfiles(result.items)
        }
      },
      // The sidebar is a shortcut. The page shows its own error if the list can't load.
      () => {
        if (!ignore) {
          setProfiles((current) => current ?? [])
        }
      },
    )
    // Family names only label the groups; without them, people are listed under "People".
    listFamilies().then(
      (result) => {
        if (!ignore) {
          setFamilies(result.items)
        }
      },
      () => {},
    )
    return () => {
      ignore = true
    }
  }, [revision])

  const reload = useCallback(() => setRevision((current) => current + 1), [])

  return <Context.Provider value={{ profiles, families, reload }}>{children}</Context.Provider>
}

export function useNavProfiles(): NavProfiles {
  return useContext(Context)
}

export type NavGroup = { key: string; label: string; profiles: Profile[] }

/**
 * The sidebar's groups: one per family, in the order the families come, then profiles shared
 * from families this account isn't in. Without family names, one "People" group.
 */
export function groupProfiles(profiles: Profile[], families: FamilySummary[]): NavGroup[] {
  if (families.length === 0) {
    return profiles.length > 0 ? [{ key: 'people', label: 'People', profiles }] : []
  }
  const groups: NavGroup[] = families
    .map((family) => ({
      key: family.id,
      label: family.name,
      profiles: profiles.filter((profile) => profile.familyId === family.id),
    }))
    .filter((group) => group.profiles.length > 0)
  const known = new Set(families.map((family) => family.id))
  const shared = profiles.filter((profile) => !known.has(profile.familyId))
  if (shared.length > 0) {
    groups.push({ key: 'shared', label: 'Shared with you', profiles: shared })
  }
  return groups
}
