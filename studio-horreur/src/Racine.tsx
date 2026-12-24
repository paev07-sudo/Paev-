import React from 'react';
import { Composition, staticFile } from 'remotion';
import { Episode, EpisodeProps } from './Episode';
import { EPISODES } from './episodes';

/** Une composition par épisode mis en scène. La durée vient du montage, donc des voix enregistrées. */
export const Racine: React.FC = () => (
  <>
    {Object.values(EPISODES).map(({ histoire, id }) => (
      <Composition
        key={id}
        id={id}
        component={Episode}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={1}
        defaultProps={{ histoire, id, montage: null, son: true } as EpisodeProps}
        calculateMetadata={async ({ props }) => {
          const montage = await (await fetch(staticFile(`${props.histoire}/${props.id}/montage.json`))).json();
          return { durationInFrames: montage.images, fps: montage.ips, props: { ...props, montage } };
        }}
      />
    ))}
  </>
);
