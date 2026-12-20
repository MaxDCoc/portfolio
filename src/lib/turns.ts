/**
 * The previews of the featured grid play again from time to time, one at a time, so the grid stays
 * alive without ever being busy. Times are in milliseconds.
 */
export interface Turn {
  /** Enough of the card is on the screen. */
  visible: boolean
  /** Its video is open over the preview. */
  covered: boolean
  /** When the preview last started. */
  at: number
}

/** What a preview rests at least between two plays. The longest one lasts about three seconds. */
export const REST = 14_000
/** What passes at least between the starts of any two previews, so there is always a still moment. */
export const GAP = 5_000

/**
 * The card whose preview plays now: the one that has rested longest, or -1 if it is nobody's turn.
 * While a video is open in sight everything else waits, so only one thing moves at a time.
 */
export function nextTurn(cards: readonly Turn[], now: number): number {
  let who = -1
  for (const [i, card] of cards.entries()) {
    if (!card.visible) continue
    if (card.covered || now - card.at < GAP) return -1
    if (now - card.at >= REST && (who < 0 || card.at < cards[who].at)) who = i
  }
  return who
}
