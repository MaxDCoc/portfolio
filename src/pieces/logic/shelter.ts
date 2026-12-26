/**
 * Edén's rules for a shelter, from dominio/src/plazas.ts, dominio/src/necesidades.ts and the server's
 * api/src/cambios/cambios.ts: where a family fits, what a day takes, and who keeps the last place.
 */
export interface Tent {
  id: number
  places: number
}

export interface Family {
  id: string
  name: string
  adults: number
  children: number
  babies: number
  dogs: number
  cats: number
}

/** A family that is in, with its tent or still without one. */
export interface Stay {
  family: Family
  tent: number | null
}

export const peopleIn = (f: Family) => f.adults + f.children + f.babies

export function room(camp: readonly Stay[], tents: readonly Tent[]) {
  return tents.map((t) => {
    const used = camp.filter((s) => s.tent === t.id).reduce((n, s) => n + peopleIn(s.family), 0)
    return { ...t, used, free: Math.max(0, t.places - used) }
  })
}

/** The tent where the whole family fits with the least to spare, to keep the big ones for whoever needs them. */
export function suggest(camp: readonly Stay[], tents: readonly Tent[], people: number): number | null {
  const fits = room(camp, tents).filter((t) => t.free >= people)
  return fits.sort((a, b) => a.free - b.free || a.id - b.id)[0]?.id ?? null
}

/**
 * What the server does with a change from a phone. The family always gets in; the tent is only given if
 * they still fit in it. Sent twice, the same family is registered once.
 */
export function register(camp: readonly Stay[], tents: readonly Tent[], stay: Stay): Stay[] {
  const others = camp.filter((s) => s.family.id !== stay.family.id)
  const tent = room(others, tents).find((t) => t.id === stay.tent)
  const settled = { ...stay, tent: tent && tent.free >= peopleIn(stay.family) ? tent.id : null }
  return others.length === camp.length ? [...camp, settled] : camp.map((s) => (s.family.id === stay.family.id ? settled : s))
}

/** Reference amounts a day. The 15 litres of water a person (3 to drink and 12 to wash and cook) are the Sphere Handbook's. */
export const PER_DAY = { drinking: 3, washing: 12, nappies: 6, meals: 4, dog: 0.3, cat: 0.06 }

export function needs(camp: readonly Stay[]) {
  const all = (key: 'adults' | 'children' | 'babies' | 'dogs' | 'cats') => camp.reduce((n, s) => n + s.family[key], 0)
  const people = camp.reduce((n, s) => n + peopleIn(s.family), 0)
  return {
    people,
    drinking: people * PER_DAY.drinking,
    washing: people * PER_DAY.washing,
    // Babies under two do not count for a plate.
    plates: (people - all('babies')) * PER_DAY.meals,
    nappies: all('babies') * PER_DAY.nappies,
    petFood: Math.round((all('dogs') * PER_DAY.dog + all('cats') * PER_DAY.cat) * 100) / 100,
  }
}
