/**
 * Iconos propios, dibujados sobre rejilla de 24 px con trazo de 1,75
 * (ver Icono.astro). Cada entrada es el contenido interior del <svg>.
 */
export const ICONOS = {
  tubo: '<path d="M9 3h6"/><path d="M10 3v14a2 2 0 0 0 4 0V3"/><path d="M10 11h4"/>',
  gota: '<path d="M12 3.5c3 3.8 5.5 7 5.5 10a5.5 5.5 0 0 1-11 0c0-3 2.5-6.2 5.5-10Z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
  matraz: '<path d="M9.5 3h5"/><path d="M10 3v6L5 18.5A1.7 1.7 0 0 0 6.5 21h11a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7.5 15h9"/>',
  coagulo: '<circle cx="9" cy="10" r="4"/><circle cx="15.5" cy="14" r="3.5"/><path d="M4 20l3-3M20 4l-3 3M19 20l-1.5-2"/>',
  bacteria: '<rect x="6" y="8" width="12" height="8" rx="4"/><path d="M6 12H3M21 12h-3M9 8 7.5 5M15 8l1.5-3M9 16l-1.5 3M15 16l1.5 3"/><circle cx="10.5" cy="12" r=".6" fill="currentColor"/><circle cx="13.5" cy="12" r=".6" fill="currentColor"/>',
  escudo: '<path d="M12 3 5 6v5.5c0 4.2 3 7.8 7 9.5 4-1.7 7-5.3 7-9.5V6l-7-3Z"/><path d="m9 12 2 2 4-4"/>',
  adn: '<path d="M7 3c0 6 10 6 10 12 0 2.5-1.5 4.5-3 6"/><path d="M17 3c0 6-10 6-10 12 0 2.5 1.5 4.5 3 6"/><path d="M8.5 6.5h7M9 17.5h6M10.5 9.5h3M10.5 13h3"/>',
  microscopio: '<path d="M6 21h12"/><path d="M8 18h8"/><path d="M10 4.5 13 3l3 6-3 1.5z"/><path d="M11.5 10.5 10 12"/><path d="M15 9a5 5 0 0 1-2 9"/><path d="M8 14h4"/>',
  reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  ayuno: '<path d="M7 3v6a2 2 0 0 0 4 0V3M9 9v12"/><path d="M15 21V3c2 1 3 3.5 3 6.5V13h-3"/><path d="M3 3l18 18"/>',
  pastilla: '<rect x="3.5" y="8.5" width="17" height="7" rx="3.5" transform="rotate(-35 12 12)"/><path d="m9.5 8.5 5 7"/>',
  zapatilla: '<path d="M3 16.5V10l4-1 2 2.5 4 1.5 6 1a2 2 0 0 1 2 2v.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z"/><path d="M3 19h18"/><path d="m10 12 1-2M12.5 13l1-2"/>',
  documento: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  frasco: '<path d="M8 3h8v3H8z"/><path d="M7 6h10v13a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/><path d="M7 11h10"/>',
  brazo: '<path d="M4 15c3-1 6-1 8-3l4-4c1-1 3-1 4 0"/><path d="M4 19c4 0 8-1 11-4l5-4"/><path d="M12 12v4"/><circle cx="12" cy="17.5" r="1" fill="currentColor"/>',
  calendario: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  ubicacion: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
  sobre: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
  personas: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.3A4.5 4.5 0 0 1 21 18.5"/>',
  libro: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r=".9" fill="currentColor"/>',
  alerta: '<path d="M10.3 4.2 2.8 17.5A2 2 0 0 0 4.5 20.5h15a2 2 0 0 0 1.7-3L13.7 4.2a2 2 0 0 0-3.4 0Z"/><path d="M12 9.5v4.5"/><circle cx="12" cy="17" r=".9" fill="currentColor"/>',
  check: '<path d="m4.5 12.5 4.5 4.5L19.5 6.5"/>',
  flecha: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  cerrar: '<path d="M6 6l12 12M18 6 6 18"/>',
  institucion: '<path d="M3 21h18M4 10h16M12 3l8 5H4z"/><path d="M6 10v8M10 10v8M14 10v8M18 10v8"/>',
  lupa: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  enlace: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
} as const;

export type NombreIcono = keyof typeof ICONOS;
