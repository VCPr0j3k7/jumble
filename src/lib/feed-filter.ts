import type { Event } from 'nostr-tools'

/**
 * Keep only events that were not published by an account in the following set.
 * This uses the event signer so reposts by followed accounts are hidden as well.
 */
export function createHideFollowedUsersFilter(
  followingSet: ReadonlySet<string>
): (event: Event) => boolean {
  return (event) => !followingSet.has(event.pubkey)
}
