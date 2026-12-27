import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

export type Mood = 'hello' | 'curious' | 'focused' | 'cheer' | 'oops';

export function useReduceMotion() {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
      const refresh = () => setReduced(preference.matches);
      refresh();
      preference.addEventListener('change', refresh);
      return () => preference.removeEventListener('change', refresh);
    }
    let mounted = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((value) => { if (mounted) setReduced(value); }).catch(() => {});
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => { mounted = false; listener.remove(); };
  }, []);
  return reduced;
}

export function Rosie({ mood, compact = false }: { mood: Mood; compact?: boolean }) {
  const smilingEyes = mood === 'cheer' || mood === 'hello';
  return (
    <Svg width="100%" height="100%" viewBox={compact ? '30 43 260 162' : '0 0 320 254'}
      accessibilityElementsHidden aria-hidden>
      <Defs>
        <LinearGradient id="shell" x1="0" y1="0" x2="0.65" y2="1">
          <Stop offset="0" stopColor="#fffdf6" />
          <Stop offset="1" stopColor="#e7d3cc" />
        </LinearGradient>
        <LinearGradient id="bumper" x1="0" y1="0" x2="0.7" y2="1">
          <Stop offset="0" stopColor="#f26476" />
          <Stop offset="1" stopColor="#aa1938" />
        </LinearGradient>
        <LinearGradient id="visor" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#422a38" />
          <Stop offset="1" stopColor="#21141e" />
        </LinearGradient>
      </Defs>

      {!compact && (
        <G>
          <Circle cx="160" cy="122" r="103" fill="#f6c4cb" opacity="0.45" />
          <Circle cx="160" cy="122" r="90" fill="none" stroke="#fff5ed" strokeWidth="1.2" />
          <Path d="M51 64c23-34 62-51 106-49M257 172c-14 24-36 42-63 49"
            stroke="#fff4ef" strokeWidth="1.4" strokeLinecap="round" fill="none" />
          <Circle cx="59" cy="170" r="3.4" fill="#d94e69" opacity="0.65" />
          <Circle cx="260" cy="74" r="3.4" fill="#d94e69" opacity="0.65" />
          <Path d="M63 69q1 10 11 11-10 1-11 11-1-10-11-11 10-1 11-11ZM255 104q1 9 10 10-9 1-10 10-1-9-10-10 9-1 10-10Z"
            fill="#fffaf3" />
          {mood === 'cheer' && (
            <Path d="M84 42l-5-7m143 4 5-8M42 137l-8 1m251 12 8 3"
              stroke="#a8173a" strokeWidth="3" strokeLinecap="round" />
          )}
        </G>
      )}

      <Ellipse cx="160" cy="188" rx="96" ry="16" fill="#7c2441" opacity="0.12" />
      <Ellipse cx="160" cy="183" rx="76" ry="11" fill="#7c2441" opacity="0.15" />
      <Path d="M101 172l-7 11m12-10 1 13m111-14 7 11m-12-10-1 13"
        stroke="#50303d" strokeWidth="3.4" strokeLinecap="round" />
      <Rect x="83" y="143" width="154" height="41" rx="20" fill="#492936" />
      <Path d="M67 123c0-27 34-51 93-51s93 24 93 51v20c0 23-38 37-93 37s-93-14-93-37Z"
        fill="url(#shell)" stroke="#aa747c" strokeWidth="1.4" />
      <Path d="M67 133c8 22 50 32 93 32s85-10 93-32v11c0 23-38 36-93 36s-93-13-93-36Z"
        fill="url(#bumper)" />
      <Path d="M79 113c17-23 45-33 81-33 37 0 69 13 81 33"
        stroke="#fffaf4" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      <Ellipse cx="160" cy="103" rx="29" ry="13" fill="#c1a5a4" opacity="0.44" />
      <Path d="M136 96v-8c0-7 11-13 24-13s24 6 24 13v8c0 6-11 11-24 11s-24-5-24-11Z"
        fill="#80334b" />
      <Ellipse cx="160" cy="88" rx="24" ry="11" fill="#c74a64" />
      <Ellipse cx="160" cy="87" rx="15" ry="5.5" fill="#e67e90" />
      <Path d="M147 85c5-3 17-3 23 0" stroke="#f5b9bf" strokeLinecap="round" fill="none" />
      <Rect x="101" y="111" width="118" height="47" rx="23.5" fill="#f7e0d8" />
      <Rect x="106" y="115" width="108" height="39" rx="19.5" fill="url(#visor)" />
      <Path d="M119 122c8-4 18-4 29-4" stroke="#745160" strokeLinecap="round" fill="none" />
      {smilingEyes ? (
        <Path d="M130 135q6-9 12 0m36 0q6-9 12 0" fill="none" stroke="#ffd6d9"
          strokeWidth="3" strokeLinecap="round" />
      ) : (
        <G fill="#ffe1dd">
          <Rect x="135" y="126" width="5" height={mood === 'curious' ? 12 : 9} rx="2.5" />
          <Rect x="180" y="126" width="5" height="9" rx="2.5" />
        </G>
      )}
      {mood === 'oops' || mood === 'curious' ? (
        <Ellipse cx="160" cy="140" rx="3" ry="3.4" fill="#ff9eaa" />
      ) : (
        <Path d="M154 137q6 7 12 0" fill="none" stroke="#ff9eaa" strokeWidth="2.8" strokeLinecap="round" />
      )}
      <Ellipse cx="125" cy="141" rx="4" ry="1.8" fill="#d8647c" />
      <Ellipse cx="195" cy="141" rx="4" ry="1.8" fill="#d8647c" />
      <Path d="M146 171q14 2 28 0" fill="none" stroke="#ffacb4" strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}
