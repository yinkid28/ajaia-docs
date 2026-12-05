"use client";

import { useEffect, useState } from "react";

// Formats a timestamp in the viewer's own time zone. Rendering it on the server
// would use the server's zone (UTC on Vercel), which shows the wrong time.
export default function LocalTime({ iso }: { iso: string }) {
  const [text, setText] = useState("");
  useEffect(() => {
    setText(new Date(iso).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }));
  }, [iso]);
  return <time dateTime={iso}>{text}</time>;
}
