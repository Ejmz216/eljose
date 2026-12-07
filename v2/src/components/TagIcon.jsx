// Small generic icons for the skill tags (drawn here, not brand logos).
const ICONS = [
  [/electr/, "M7 3v3M12 3v3M17 3v3M7 18v3M12 18v3M17 18v3M3 7h3M3 12h3M3 17h3M18 7h3M18 12h3M18 17h3M6 6h12v12H6z"],
  [/telecom/, "M12 12v9M8 21h8M12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM7.5 14.5a6 6 0 0 1 0-8.5M16.5 6a6 6 0 0 1 0 8.5M4.6 17.4a10 10 0 0 1 0-14M19.4 3.4a10 10 0 0 1 0 14"],
  [/telem|redes|network|reti/, "M12 4a2 2 0 1 0 0 .01M5 18a2 2 0 1 0 0 .01M19 18a2 2 0 1 0 0 .01M12 6v5M12 11l-6 5.5M12 11l6 5.5"],
  [/gesti|project|progett/, "M4 5h9M7 10h11M5 15h7M10 20h10M4 3v18"],
  [/^ux$|usab/, "M5 3l12 6-5 2-2 5z M12 11l6 6"],
  [/diseño|design|utente|user-cent/, "M12 8a3 3 0 1 0 0-.01M6 20a6 6 0 0 1 12 0M4 4h4M16 4h4"],
  [/invest|research|ricerca/, "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5L21 21"],
  [/requer|requirem|requisit/, "M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"],
  [/python/, "M9 7l-5 5 5 5M15 7l5 5-5 5M13 5l-2 14"],
  [/sql/, "M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3zM5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"],
  [/^qa$/, "M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6zM9 12l2 2 4-4"],
  [/scrum|kanban/, "M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v6h-4z"],
  [/iso|mensaj|messag/, "M3 6h18v12H3zM3 6l9 7 9-7"],
  [/pago|payment|pagament/, "M3 6h18v12H3zM3 10h18M6 15h4"],
  [/impact|impatto/, "M4 20V10M10 20V4M16 20v-7M22 20H2"],
  [/ieee/, "M12 2l2.4 6.9H21l-5.4 4 2 7.1L12 16l-5.6 4 2-7.1L3 8.9h6.6z"],
];

export default function TagIcon({ tag }) {
  const key = tag.toLowerCase();
  const hit = ICONS.find(([re]) => re.test(key));
  if (!hit) return null;
  return (
    <svg className="tag-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={hit[1]} />
    </svg>
  );
}
