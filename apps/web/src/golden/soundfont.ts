/*
█▄   ▄█   █   █    ███
█ █ █ █   █   █   █   █
█  █  █   █████   █████
█     █ . █   █ . █   █ .
█     █ . █   █ . █   █ .

Página hecha por M.H.A.
*/

// la SoundFont se baja una vez y se reutiliza (la escucha y la comparación la comparten)

export const SOUNDFONT_URL = `${import.meta.env.BASE_URL}soundfont/MuseScore_General.sf3`;

let cached: Promise<ArrayBuffer> | undefined;

export function fetchSoundFont(): Promise<ArrayBuffer> {
  cached ??= fetch(SOUNDFONT_URL).then((res) => {
    if (!res.ok)
      throw new Error(`No encuentro la SoundFont (${SOUNDFONT_URL}). Bájala con pnpm soundfont.`);
    return res.arrayBuffer();
  });
  cached.catch(() => {
    cached = undefined;
  });
  return cached;
}
