/** Turns a time from the server or the database into "24 December 2026". */
export const readAt = (time: string | null) =>
  time
    ? new Date(time.replace(" ", "T").replace(/([+-]\d\d)$/, "$1:00")).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Europe/Helsinki",
      })
    : null;
