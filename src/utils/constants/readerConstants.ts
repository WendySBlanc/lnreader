import { ReaderTheme } from '@hooks/persisted/useSettings';
import { MaterialDesignIconName } from '@type/icon';

export const presetReaderThemes: ReaderTheme[] = [
  { backgroundColor: '#f5f5fa', textColor: '#111111' },
  { backgroundColor: '#F7DFC6', textColor: '#593100' },
  { backgroundColor: '#dce5e2', textColor: '#000000' },
  { backgroundColor: '#292832', textColor: '#CCCCCC' },
  { backgroundColor: '#000000', textColor: '#FFFFFFB3' },
  // Solarized Light
  { backgroundColor: '#fdf6e3', textColor: '#586e75' },
  // Solarized Dark
  { backgroundColor: '#002b36', textColor: '#93a1a1' },
  // Nord (dark)
  { backgroundColor: '#2e3440', textColor: '#d8dee9' },
  // Gruvbox (dark)
  { backgroundColor: '#282828', textColor: '#ebdbb2' },
];

interface TextAlignments {
  value: string;
  icon: MaterialDesignIconName;
}

export const textAlignments: TextAlignments[] = [
  { value: 'left', icon: 'format-align-left' },
  { value: 'center', icon: 'format-align-center' },
  { value: 'justify', icon: 'format-align-justify' },
  { value: 'right', icon: 'format-align-right' },
];

export interface Font {
  fontFamily: string;
  name: string;
}

export const readerFonts: Font[] = [
  { fontFamily: '', name: 'Original' },
  { fontFamily: 'lora', name: 'Lora' },
  { fontFamily: 'nunito', name: 'Nunito' },
  { fontFamily: 'noto-sans', name: 'Noto Sans' },
  { fontFamily: 'open-sans', name: 'Open Sans' },
  { fontFamily: 'arbutus-slab', name: 'Arbutus Slab' },
  { fontFamily: 'domine', name: 'Domine' },
  { fontFamily: 'lato', name: 'Lato' },
  { fontFamily: 'pt-serif', name: 'PT Serif' },
  { fontFamily: 'OpenDyslexic3-Regular', name: 'OpenDyslexic' },
];
