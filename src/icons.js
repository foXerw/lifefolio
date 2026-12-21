const lineArt = {
  diagonal:'<path d="M5 19 19 5M6 5h13v13"/>',
  house:'<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2h-4v-8H9v8H5a2 2 0 0 1-2-2Z"/>',
  today:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4m-14 3h18M9 15l2 2 4-4"/>',
  route:'<circle cx="6" cy="17.5" r="2.5"/><circle cx="18" cy="6.5" r="2.5"/><path d="M8.5 17.5H17a2.75 2.75 0 0 0 0-5.5H7a2.75 2.75 0 0 1 0-5.5h8.5"/>',
  chart:'<path d="M4 19V9m6 10V5m6 14v-6m5 6H2"/>',
  settings:'<circle cx="12" cy="12" r="3.2"/><path d="m9.6 3 .5-1h3.8l.8 2.2 2 .9 2.3-.9 2 3.5-1.7 2 .3 2.2-.3 2.2 1.7 2-2 3.5-2.3-.8-2 .9-.8 2.1h-3.8l-.8-2.1-2-.9-2.3.8-2-3.5 1.7-2-.3-2.2.3-2.2-1.7-2 2-3.5 2.3.9 2-.9Z"/>',
  cloud:'<path d="M6.8 18.5H6a4.8 4.8 0 0 1-.8-9.5 7 7 0 0 1 13.4-.3A5 5 0 0 1 18 18.5h-.9M8.4 14l2.3 2.3 4.8-5"/>',
  moon:'<path d="M20.9 13.3A9 9 0 1 1 10.7 3.1a7.4 7.4 0 0 0 10.2 10.2Z"/><path d="M17 3v5m-2.5-2.5h5"/>',
  sun:'<circle cx="12" cy="12" r="4.3"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.1 2.1m11.4 11.4 2.1 2.1M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
  focus:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6.8V12l3.4 2.4"/>',
  pencil:'<path d="m3 21 1.1-5.5L16.6 3a2 2 0 0 1 3 0l1.3 1.4a2 2 0 0 1 0 2.9L8.5 19.8ZM14.2 5.4l4.4 4.4"/>',
  check:'<path d="m4.5 12.2 4.7 4.7L19.5 6.6" stroke-width="2.4"/>',
  completed:'<circle cx="12" cy="12" r="9"/><path d="m8.2 12 2.6 2.6 5-5.2"/>',
  note:'<rect x="5" y="3" width="15" height="18" rx="2.5"/><path d="M3 7h4m-4 5h4m-4 5h4m4-9h5m-5 4h4"/>',
  sprout:'<path d="M4 21h16M12 21v-4c0-5-3-8-10-8 0 5 2.7 8 10 8Zm0-4v-5c0-6 4-9 10-9 0 6-3 9-10 9"/>',
  prev:'<path d="m14.5 6-6 6 6 6"/>',
  next:'<path d="m9.5 6 6 6-6 6"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  book:'<path d="M12 6c-3-2-6-2-10-2v15c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2Zm0 0v15"/>',
  backup:'<path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3M12 3v12m-5-5 5 5 5-5"/>',
  restore:'<path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3M12 3v12M7 8l5-5 5 5"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>',
  flag:'<path d="M4 22V4c6-5 10 4 16-1v11c-6 5-10-4-16 1"/>',
  folder:'<path d="M3 6a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Zm0 4h18"/>',
  code:'<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 3l-4 18"/>',
  bed:'<path d="M2 19v-7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v7M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4m-8-6v6M2 16h20"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  local:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v3m-4 0h8"/>',
  spark:'<path d="m10 4 2.4 6.6L19 13l-6.6 2.4L10 22l-2.4-6.6L1 13l6.6-2.4ZM19 1v6m-3-3h6"/>'
};
function icon(key,size=20){
  return `<svg aria-hidden="true" class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">${lineArt[key]}</svg>`
}
Object.assign(lineArt,{
star:'<path fill="#ffbf21" stroke="#f4ab0b" stroke-width=".8" d="M10.6 3a1.55 1.55 0 0 1 2.8 0l2.3 4.85 5.38.78c1.28.19 1.75 1.75.85 2.67l-3.92 3.82.95 5.3c.2 1.24-1.11 2.22-2.25 1.63L12 19.48l-4.73 2.57c-1.1.59-2.45-.39-2.23-1.63l.92-5.3-3.9-3.82c-.9-.92-.45-2.48.84-2.67l5.38-.78Z"/>',
calendar:'<rect x="3.2" y="4.4" width="17.6" height="16.8" rx="3.2"/><path d="M7.5 2.7v3.5m9-3.5v3.5M3.4 9.8h17M8 14h2m4 0h2m-8 3.5h2"/>',
mountain:'<path d="M2 19.5 10.6 5a1.5 1.5 0 0 1 2.7 0L22 19.5H2ZM7.3 10.7l3.1 2 2.9-2.9 3.6 1.3"/>',
heart:'<path fill="currentColor" stroke="none" d="M11.95 21C10 19.55 1.6 13.4 1.6 7.97a5.72 5.72 0 0 1 10.4-3.1 5.72 5.72 0 0 1 10.4 3.1c0 5.43-8.4 11.58-10.45 13.03"/>',
history:'<path d="M3.1 10a9 9 0 1 1 .4 5m-.7-10v5h5M12 7.5v5l3.5 2"/>',
journal:'<path d="M6 2.8h11.5a2 2 0 0 1 2 2v15.8H6a2 2 0 0 1-2-2v-14a2 2 0 0 1 2-1.8ZM4 19q0-2 2-2h13M8.5 7H15m-6.5 3.5H13"/>',
sunny:'<circle cx="12" cy="12" r="5" stroke="none" fill="currentColor"/><path stroke-width="2.1" d="M12 1.5v2m0 17v2M1.5 12h2m17 0h2M4.6 4.6l1.5 1.5m11.8 11.8 1.5 1.5M4.6 19.4l1.5-1.5M17.9 6.1l1.5-1.5"/>',
evening:'<path d="M20.85 14A9.3 9.3 0 0 1 10 3a9.25 9.25 0 1 0 10.85 11" fill="currentColor" stroke="none"/><path fill="currentColor" stroke="none" d="m17 2 1.2 3L21 6l-2.8 1.1L17 10l-1.2-2.9L13 6l2.8-1Z"/>',
search:'<circle cx="10.4" cy="10.4" r="6.9"/><path d="m16 16 5 5"/>',
plus:'<path d="M4 12h16M12 4v16" stroke-width="2.2"/>',
menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
list:'<rect x="3" y="3" width="18" height="18" rx="5"/><path d="M8 3v18"/>',
mark:'<path d="M4 12h16M12 4v16"/>',
pen:'<path d="m14.5 5 4.5 4.5M5 15l-1 5 5-1L21 7q1-1-1-3t-3-1Z"/><path d="M13 20h8"/>',
tag:'<path d="M3 4a1 1 0 0 1 1-1h8l9 9a2 2 0 0 1 0 2l-7 7a2 2 0 0 1-2 0l-9-9V4Z"/><circle cx="8" cy="8" r="1.1"/>',
dots:'<path stroke-width="3.3" d="M5 12h.1M12 12h.1M19 12h.1"/>',
chat:'<path d="M20.5 10.5a8.5 8.5 0 0 1-8.5 8.4c-1.2 0-2.5-.2-3.5-.7l-5 2 1.5-5A8.5 8.5 0 1 1 20.5 10.5Z"/>',
feather:'<path d="m3 21 12-12M6 18v-6L14 4a4.3 4.3 0 0 1 6 6l-3 3h-5l2.5 2.5L12 18H6Z"/>',
moretime:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
pin:'<path d="M6 20V6q0-3 3-3h6q3 0 3 3v14l-6-4Z"/>'
})
function ib(key,label,fn,size=19){
 return `<button type="button" class="ib" aria-label="${e(label)}" title="${e(label)}" onclick="${fn}">${icon(key,size)}</button>`
}
