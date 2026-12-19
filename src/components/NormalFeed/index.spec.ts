// @vitest-environment jsdom

import { act, createElement } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import type { Event } from 'nostr-tools'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import NormalFeed from './index'

const state = vi.hoisted(() => ({
  followingSet: new Set<string>(),
  hideFollowedUsersMap: {} as Record<string, boolean>,
  noteListProps: [] as { filterFn?: (event: Event) => boolean }[],
  toggleProps: [] as { checked: boolean; onCheckedChange: (checked: boolean) => void }[]
}))

vi.mock('@/components/NoteList', () => ({
  default: (props: { filterFn?: (event: Event) => boolean }) => {
    state.noteListProps.push(props)
    return null
  }
}))
vi.mock('@/components/UserAggregationList', () => ({ default: () => null }))
vi.mock('@/components/FeedTabsCustomizeDialog', () => ({ default: () => null }))
vi.mock('@/components/TrustScoreFilter', () => ({ default: () => null }))
vi.mock('@/components/KindFilter', () => ({ default: () => null }))
vi.mock('@/components/RefreshButton', () => ({ RefreshButton: () => null }))
vi.mock('@/components/Tabs', () => ({
  default: (props: { options?: React.ReactNode }) => props.options
}))
vi.mock('@/components/HideFollowedUsersToggle', () => ({
  default: (props: { checked: boolean; onCheckedChange: (checked: boolean) => void }) => {
    state.toggleProps.push(props)
    return null
  }
}))
vi.mock('@/providers/FollowListProvider', () => ({
  useFollowList: () => ({ followingSet: state.followingSet })
}))
vi.mock('@/providers/KindFilterProvider', () => {
  const getShowKinds = () => [1]
  return { useKindFilter: () => ({ getShowKinds }) }
})
vi.mock('@/providers/UserPreferencesProvider', () => {
  const preferences = {
    feedTabs: [{ id: 'notes', builtin: 'notes', label: 'Notes', hidden: false }]
  }
  return { useUserPreferences: () => preferences }
})
vi.mock('@/providers/UserTrustProvider', () => {
  const getMinTrustScore = () => 0
  return { useUserTrust: () => ({ getMinTrustScore }) }
})
vi.mock('@/lib/device', () => ({ prefersTouchInteraction: () => false }))
vi.mock('@/services/local-storage.service', () => ({
  default: {
    getHideFollowedUsersMap: () => ({ ...state.hideFollowedUsersMap }),
    setHideFollowedUsersMap: (map: Record<string, boolean>) => {
      state.hideFollowedUsersMap = { ...map }
    }
  }
}))

const subRequests = [{ urls: ['wss://relay.example/'], filter: { kinds: [1] } }]
let root: Root

beforeEach(() => {
  state.followingSet = new Set(['followed'])
  state.hideFollowedUsersMap = {}
  state.noteListProps = []
  state.toggleProps = []
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true)
  root = createRoot(document.createElement('div'))
})

afterEach(async () => {
  await act(async () => root.unmount())
  vi.unstubAllGlobals()
})

async function renderNormalFeed(showHideFollowedUsers = true) {
  await act(async () => {
    root.render(
      createElement(NormalFeed, {
        feedId: 'relays-set-1',
        subRequests,
        showHideFollowedUsers
      })
    )
  })
}

function eventFrom(pubkey: string): Event {
  return {
    id: '0'.repeat(64),
    pubkey,
    created_at: 0,
    kind: 1,
    tags: [],
    content: '',
    sig: '0'.repeat(128)
  }
}

describe('NormalFeed hide-followed-users toggle', () => {
  it('persists the toggle per feed and passes a filter to the note list', async () => {
    await renderNormalFeed()

    expect(state.toggleProps.at(-1)?.checked).toBe(false)
    expect(state.noteListProps.at(-1)?.filterFn).toBeUndefined()

    await act(async () => {
      state.toggleProps.at(-1)?.onCheckedChange(true)
    })

    expect(state.hideFollowedUsersMap['relays-set-1']).toBe(true)
    expect(state.toggleProps.at(-1)?.checked).toBe(true)
    const filterFn = state.noteListProps.at(-1)?.filterFn
    expect(filterFn?.(eventFrom('followed'))).toBe(false)
    expect(filterFn?.(eventFrom('stranger'))).toBe(true)
  })

  it('restores a saved setting for the current relay set', async () => {
    state.hideFollowedUsersMap = { 'relays-set-1': true }
    await renderNormalFeed()

    expect(state.toggleProps.at(-1)?.checked).toBe(true)
    expect(typeof state.noteListProps.at(-1)?.filterFn).toBe('function')
  })

  it('does not filter other feed types', async () => {
    state.hideFollowedUsersMap = { 'relays-set-1': true }
    await renderNormalFeed(false)

    expect(state.toggleProps).toHaveLength(0)
    expect(state.noteListProps.at(-1)?.filterFn).toBeUndefined()
  })
})
