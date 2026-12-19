const shapes: Record<string, string> = {
  till: '<path fill="#77ceb5" d="M4 16h24l2 12H2z"/><rect x="6" y="3" width="20" height="13" rx="3" fill="#ffedb7"/><path d="M10 9h12M8 23h16"/>',
  order:
    '<path fill="#ffbc70" d="m2 9 14-6 14 6v15l-14 6-14-6z"/><path d="m2 9 14 6 14-6M16 15v14M9 6l14 6v6" fill="none"/>',
  staff:
    '<circle cx="16" cy="12" r="9" fill="#ffbd91"/><path d="M4 28Q7 15 16 22Q26 16 28 28Z" fill="#6cc8b4"/><path d="M6 10Q8 -3 24 6l4 6z" fill="#ef8882"/><path d="M12 14v1m8-1v1"/>',
  book: '<rect x="6" y="3" width="21" height="26" rx="4" fill="#ffc989"/><path d="M3 10h6M3 17h6M3 23h6M14 11h9m-9 6h9m-9 6h6"/>',
  edit: '<path fill="#ffd36f" d="m4 28 2-8L23 3l6 6L12 26Z"/><path d="m19 7 6 6M6 20l6 6"/>',
  plan: '<path fill="#abe3d5" d="m2 6 10-3 8 4 10-3v22l-10 3-8-4-10 3z"/><path d="M12 3v22m8 4V7"/>',
  missions:
    '<rect x="5" y="5" width="22" height="25" rx="4" fill="#fff1cb"/><path fill="#ffb568" d="M10 3h12v6H10z"/><path fill="none" d="m9 16 2 2 3-5m-5 10 2 2 3-5m4-5h5m-5 8h5"/>',
  mail: '<rect x="2" y="7" width="28" height="20" rx="4" fill="#ffe7a0"/><path d="M3 10l13 10 13-10" fill="#fff6d8"/><circle cx="16" cy="19" r="4" fill="#ff9279"/>',
  daily:
    '<path fill="#ff8d86" d="M5 12h22v17H5z"/><path fill="#a6e3c8" d="M2 10h28v6H2zM13 10h6v19h-6z"/><path d="M16 10C-2 9 10-7 16 10C34 9 22-7 16 10" fill="#ffb872"/>',
  lights:
    '<path fill="#ffcf56" d="M12 24C11 19 6 18 6 12a10 10 0 1 1 20 0c0 6-5 7-6 12Z"/><path d="M13 28h6"/>',
  licenses:
    '<path fill="#ffd674" d="M12 17 6 29l8-2 2-6 6 8 5-2-7-11"/><circle cx="16" cy="12" r="10" fill="#e99c78"/><circle cx="16" cy="12" r="5" fill="#fff0bf"/>',
};
export function icon(id: string) {
  const s = shapes[id];
  return s
    ? '<svg class="badge" aria-hidden="true" viewBox="0 0 32 32" stroke="#674035" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' +
        s +
        "</svg>"
    : "";
}
