import { useId } from 'react';
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg';

type IconProps = { size?: number };

/**
 * Real brand marks drawn as vectors, so they stay sharp at every size and
 * need no asset downloads or licence-restricted PNGs.
 */
export function FacebookIcon({ size = 22 }: IconProps) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityLabel="Facebook">
      <Path
        fill="#1877F2"
        d="M24 12.073C24 5.446 18.627 0.073 12 0.073S0 5.446 0 12.073c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073Z"
      />
    </Svg>
  );
}

export function InstagramIcon({ size = 22 }: IconProps) {
  const raw = useId();
  const id = `instagram-${raw.replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityLabel="Instagram">
      <Defs>
        <RadialGradient id={id} cx="30%" cy="107%" r="150%">
          <Stop offset="0%" stopColor="#FDF497" />
          <Stop offset="18%" stopColor="#FD5949" />
          <Stop offset="46%" stopColor="#D6249F" />
          <Stop offset="72%" stopColor="#833AB4" />
          <Stop offset="100%" stopColor="#5851DB" />
        </RadialGradient>
      </Defs>
      <Rect x="0" y="0" width="24" height="24" rx="6.6" fill={`url(#${id})`} />
      <Circle
        cx="12"
        cy="12"
        r="4.6"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.9"
      />
      <Circle cx="17.4" cy="6.6" r="1.35" fill="#FFFFFF" />
    </Svg>
  );
}

export function YouTubeIcon({ size = 22 }: IconProps) {
  const raw = useId();
  const id = `youtube-${raw.replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityLabel="YouTube">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0%" stopColor="#FF4242" />
          <Stop offset="100%" stopColor="#E40000" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="3.2" width="24" height="17.6" rx="5" fill={`url(#${id})`} />
      <Path fill="#FFFFFF" d="M10 8.4 16.2 12 10 15.6Z" />
    </Svg>
  );
}
