// inventory.js — the keeper's pockets: what Mara carries, what is selected, and how
// each object looks in the strip. One job: the inventory model.
export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', blurb: 'Fen’s key. Opens the lighthouse door.' },
  matches: { id: 'matches', name: 'Matches', blurb: 'A waxed box of matches. One spark is all it takes.' },
  oil: { id: 'oil', name: 'Oil Can', blurb: 'Full of lamp oil, amber and heavy.' },
  lens: { id: 'lens', name: 'Great Lens', blurb: 'Wrapped in sailcloth. It throws light for miles.' },
};

export function createInventory() {
  return { carried: [], selected: null };
}

export function inventoryHas(inventory, id) {
  return inventory.carried.includes(id);
}

export function inventoryAdd(inventory, id) {
  if (!inventory.carried.includes(id)) inventory.carried.push(id);
}

export function inventoryRemove(inventory, id) {
  inventory.carried = inventory.carried.filter((held) => held !== id);
  if (inventory.selected === id) inventory.selected = null;
}

export function inventorySelect(inventory, id) {
  inventory.selected = inventory.selected === id ? null : id;
}
