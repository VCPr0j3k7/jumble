import type { Event } from 'nostr-tools'
import { describe, expect, it } from 'vitest'
import { createHideFollowedUsersFilter } from './feed-filter'

function eventFrom(pubkey: string, kind = 1): Event {
  return {
    id: '0'.repeat(64),
    pubkey,
    created_at: 0,
    kind,
    tags: [],
    content: '',
    sig: '0'.repeat(128)
  }
}

describe('createHideFollowedUsersFilter', () => {
  it('hides events from followed accounts and keeps events from everyone else', () => {
    const filter = createHideFollowedUsersFilter(new Set(['followed']))
    expect(filter(eventFrom('followed'))).toBe(false)
    expect(filter(eventFrom('stranger'))).toBe(true)
  })

  it('hides reposts published by followed accounts', () => {
    const filter = createHideFollowedUsersFilter(new Set(['followed']))
    expect(filter(eventFrom('followed', 6))).toBe(false)
    expect(filter(eventFrom('stranger', 6))).toBe(true)
  })

  it('keeps every event when no accounts are followed', () => {
    const filter = createHideFollowedUsersFilter(new Set())
    expect(filter(eventFrom('anyone'))).toBe(true)
  })
})
