import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

// Local OFL fonts (Geist from the repo, Montserrat 800 for captions, Kalam 700 for handwriting).
export const UI_FONT = 'Geist';
export const CAPTION_FONT = 'Montserrat';
export const HAND_FONT = 'Kalam';

loadFont({family: UI_FONT, url: staticFile('fonts/Geist-Variable.woff2'), weight: '100 900'});
loadFont({family: CAPTION_FONT, url: staticFile('fonts/Montserrat-800-latin.woff2'), weight: '800', unicodeRange: 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD'});
loadFont({family: CAPTION_FONT, url: staticFile('fonts/Montserrat-800-latinext.woff2'), weight: '800', unicodeRange: 'U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF'});
loadFont({family: HAND_FONT, url: staticFile('fonts/Kalam-700-latin.woff2'), weight: '700'});
