import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AbsoluteFill, staticFile, useCurrentFrame, useDelayRender, useVideoConfig } from 'remotion';
import { Audio } from '@remotion/media';
import { EPISODES } from './episodes';
import { jouer, monterPlateau, Plateau } from './episodes/plateau';
import { rappel } from './moteur/habillage';
import type { Montage } from './moteur/jeu';

export type EpisodeProps = { histoire: string; id: string; montage: Montage | null; son: boolean; /** 1 = pleine définition, .5 = brouillon rapide */ finesse?: number };

/** L'image est une fonction du numéro d'image : même numéro, même image, dans n'importe quel ordre. */
export const Episode: React.FC<EpisodeProps> = ({ histoire, id, montage, son, finesse = 1 }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const L = Math.round(width * finesse), H = Math.round(height * finesse);
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const image = useRef<HTMLCanvasElement>(null);
  const calque = useRef<HTMLCanvasElement>(null);
  const plateau = useRef<Plateau | null>(null);
  const [pret, setPret] = useState(false);
  const [attente] = useState(() => delayRender('Chargement du plateau', { timeoutInMilliseconds: 180_000 }));

  useEffect(() => {
    monterPlateau(image.current!, L, H, (p) => staticFile(p))
      .then((p) => { plateau.current = p; setPret(true); })
      .catch((e) => cancelRender(e));
  }, [H, L, cancelRender]);

  useLayoutEffect(() => {
    if (!pret || !montage || !plateau.current) return;
    const t = frame / fps, fiche = EPISODES[id], P = plateau.current;
    jouer(P, montage, fiche.plans, t);
    const gl = P.m.r.getContext();
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); // attend la fin du dessin avant la capture
    const x = calque.current!.getContext('2d')!;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, L, H);
    x.scale(L / 1080, H / 1920);
    fiche.habillage(x, montage, t);
    if (montage.rappel) rappel(x, montage.rappel, t, Math.floor(t * 8 + 1e-6));
    continueRender(attente);
  }, [H, L, attente, continueRender, fps, frame, id, montage, pret]);

  const plein: React.CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%' };
  return (
    <AbsoluteFill style={{ backgroundColor: 'black' }}>
      <canvas ref={image} width={L} height={H} style={plein} />
      <canvas ref={calque} width={L} height={H} style={plein} />
      {son ? <Audio src={staticFile(`${histoire}/${id}/mixage.flac`)} /> : null}
    </AbsoluteFill>
  );
};
