// seed.mjs: the fake students used by both fake outside systems. Seats start at 1001.
export const COUNT = Number(process.env.STUDENTS || 5000);
export const studentAt = (i) => ({ seat: 1001 + i, nid: String(29900000000000 + i), name: `Student ${1001 + i}`, total: 250 + ((i * 7) % 151) });
