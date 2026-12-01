import React from 'react';
import { act, create } from 'react-test-renderer';
import { Image } from 'react-native';
import { SvgUri, SvgXml } from 'react-native-svg';
import TicketQrCode, {
  ticketQrSource,
} from '../src/components/ui/TicketQrCode';

jest.mock('react-native-svg', () => ({ SvgUri: 'SvgUri', SvgXml: 'SvgXml' }));
const xml =
  '<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="white"/></svg>';
const encoded = Buffer.from(xml).toString('base64');

it.each([
  [encoded, SvgUri, 'uri', `data:image/svg+xml;base64,${encoded}`],
  [
    `data:image/svg+xml;base64,${encoded}`,
    SvgUri,
    'uri',
    `data:image/svg+xml;base64,${encoded}`,
  ],
  [xml, SvgXml, 'xml', xml],
])(
  'renders SVG QR data using the SVG renderer',
  (code, type, prop, expected) => {
    let tree: any;
    act(() => {
      tree = create(
        <TicketQrCode code={code} style={{ width: 160, height: 160 }} />,
      );
    });
    expect(tree.root.findByType(type).props[prop]).toBe(expected);
    expect(tree.root.findAllByType(Image)).toHaveLength(0);
    act(() => tree.unmount());
  },
);

it('preserves legacy PNG data', () => {
  expect(ticketQrSource('iVBORw0KGgo=')).toEqual({
    kind: 'image',
    value: 'data:image/png;base64,iVBORw0KGgo=',
  });
  expect(ticketQrSource('data:image/png;base64,iVBORw0KGgo=')?.value).toBe(
    'data:image/png;base64,iVBORw0KGgo=',
  );
});
it('supports SVG without an XML declaration and wrapped base64', () => {
  const code = Buffer.from(
    '<svg xmlns="http://www.w3.org/2000/svg"/>',
  ).toString('base64');
  expect(ticketQrSource(code)?.kind).toBe('svg');
  expect(ticketQrSource(` \n${encoded}\n `)?.value).toBe(
    `data:image/svg+xml;base64,${encoded}`,
  );
});
it('handles missing QR data', () => {
  expect(ticketQrSource(undefined)).toBeNull();
  expect(ticketQrSource(' ')).toBeNull();
});
