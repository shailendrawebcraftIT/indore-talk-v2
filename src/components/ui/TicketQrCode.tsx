import React from 'react';
import { Image, ImageStyle, StyleProp, View } from 'react-native';
import { SvgUri, SvgXml } from 'react-native-svg';

export function ticketQrSource(value: unknown) {
  if (typeof value !== 'string' || !value.trim()) return null;
  const code = value.trim();
  if (code.startsWith('<')) return { kind: 'xml' as const, value: code };
  if (/^data:image\/svg\+xml[;,]/i.test(code)) {
    return { kind: 'svg' as const, value: code };
  }
  if (/^(data:image\/|https?:\/\/)/i.test(code)) {
    return { kind: 'image' as const, value: code };
  }
  const base64 = code.replace(/\s/g, '');
  // The API returns either legacy PNG bytes or base64-encoded SVG markup.
  const isSvg = /^(PD94bW|PHN2Zy)/.test(base64);
  return {
    kind: isSvg ? ('svg' as const) : ('image' as const),
    value: `data:image/${isSvg ? 'svg+xml' : 'png'};base64,${base64}`,
  };
}

export default function TicketQrCode({
  code,
  style,
}: {
  code: unknown;
  style: StyleProp<ImageStyle>;
}) {
  const source = ticketQrSource(code);
  if (!source) return null;
  return (
    <View
      style={style}
      accessible
      accessibilityRole="image"
      accessibilityLabel="Ticket QR code"
    >
      {source.kind === 'xml' ? (
        <SvgXml xml={source.value} width="100%" height="100%" />
      ) : source.kind === 'svg' ? (
        <SvgUri uri={source.value} width="100%" height="100%" />
      ) : (
        <Image
          source={{ uri: source.value }}
          style={{ width: '100%', height: '100%' }}
          resizeMode="contain"
        />
      )}
    </View>
  );
}
