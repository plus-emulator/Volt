export const PICTURE_WIDTH = 3000;
const PICTURE_HEIGHT = 1185;

export interface AreaOutline {
  readonly key: string;
  readonly clipPath: string;
  readonly x: number;
  readonly y: number;
  readonly top: number;
}

const OUTLINES_FROM_BACK_TO_FRONT: readonly (readonly [key: string, outline: string])[] = [
  [
    'cafe',
    '906,806 906,786 1272,607 1268,603 1272,602 1303,617 1306,624 1318,628 1335,632 1335,640 1320,660 1336,656 1410,703 1412,762 1147,909 984,828 984,819 993,800 923,813',
  ],
  [
    'lido',
    '1642,720 1648,685 1667,662 1690,655 1713,662 1770,677 1780,648 1823,648 1840,652 1850,663 1864,650 1868,638 1880,637 1885,617 1890,632 1903,628 1913,605 1924,628 1943,632 1950,617 1961,637 1961,680 2000,681 2007,668 2007,655 2011,635 2016,635 2020,653 2025,642 2035,642 2035,660 2049,668 2056,687 2057,803 2007,837 1673,831 1642,797',
  ],
  [
    'park',
    '1745,605 1750,573 1752,558 1753,528 1790,490 1791,476 1833,453 1903,420 1925,417 1927,408 1935,402 1935,390 1952,385 1955,365 1961,360 1968,369 2018,392 2018,409 2065,433 2065,453 2083,467 2095,480 2105,500 2111,513 2110,522 2087,550 2017,583 1960,603 1900,611 1833,627 1770,622',
  ],
  [
    'rooftop_pool',
    '1527,387 1541,362 1577,345 1597,352 1597,336 1613,322 1660,330 1689,330 1696,348 1707,384 1705,437 1614,483 1598,474 1598,462 1532,430',
  ],
  [
    'rooftop',
    '1373,177 1404,161 1416,150 1436,147 1440,141 1448,136 1449,92 1457,92 1458,136 1466,139 1467,160 1472,166 1493,175 1493,224 1430,255 1373,227',
  ],
  [
    'lobby',
    '1404,460 1461,474 1506,454 1506,430 1530,432 1600,459 1600,583 1605,583 1605,645 1553,672 1548,686 1541,697 1568,712 1568,719 1436,719 1436,712 1463,697 1455,688 1455,672 1397,641 1397,582 1404,582',
  ],
  [
    'diving',
    '1977,478 1993,508 1993,566 2003,580 2003,667 2007,668 2007,675 2000,681 1972,681 1961,667 1961,533 1953,533 1927,545 1925,540 1961,517',
  ],
];

const findMiddle = (numbers: readonly number[]): number => (Math.min(...numbers) + Math.max(...numbers)) / 2;
const writeShare = (distance: number, length: number): string => `${((distance / length) * 100).toFixed(3)}%`;

export const AREA_OUTLINES: readonly AreaOutline[] = OUTLINES_FROM_BACK_TO_FRONT.map(([key, outline]) => {
  const corners = outline.split(' ').map((corner) => corner.split(',').map(Number));
  const xs = corners.map(([x = 0]) => x);
  const ys = corners.map(([, y = 0]) => y);
  const shares = corners.map(([x = 0, y = 0]) => `${writeShare(x, PICTURE_WIDTH)} ${writeShare(y, PICTURE_HEIGHT)}`);
  return {
    key,
    clipPath: `polygon(${shares.join(', ')})`,
    x: findMiddle(xs),
    y: findMiddle(ys),
    top: Math.min(...ys),
  };
});
