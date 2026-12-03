/** Inline style for one piece's delay in the homepage's mo-* motion classes (globals.css). Safe on server and client. */
export const delay = (ms: number) => ({ "--d": ms }) as React.CSSProperties;
