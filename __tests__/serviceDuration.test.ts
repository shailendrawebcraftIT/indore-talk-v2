import { durationToMinutes, minutesToDurationLabel } from '../src/utils/serviceDuration';

it.each([
  ['15min', 15], ['30min', 30], ['45min', 45], ['1 hr', 60],
  ['1.5 hrs', 90], ['2 hrs', 120], ['3 hrs', 180],
  ['1 day', 1440], ['2 days', 2880], ['3 days', 4320],
])('converts %s to minutes and restores its edit label', (label, minutes) => {
  expect(durationToMinutes(label as string)).toBe(minutes);
  expect(minutesToDurationLabel(minutes)).toBe(label);
});
