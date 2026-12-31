/** Whether the visitor's device wants the cheaper way of everything: a finger for a pointer is a phone or a tablet. */
export const lite = (() => { try { return matchMedia('(pointer: coarse)').matches; } catch { return false; } })();
