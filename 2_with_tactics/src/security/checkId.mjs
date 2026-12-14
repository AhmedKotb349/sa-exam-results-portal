// checkId.mjs: cheap format check before we look anything up. A national ID has 14 digits.
export const looksLikeId = (nid) => /^\d{14}$/.test(nid || '');
