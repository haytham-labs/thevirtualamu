/**
 * Equirectangular projection on a 360 × 180 grid.
 *
 * x = lon + 180, y = 90 − lat: one degree of longitude and one degree of
 * latitude occupy the same distance, and the stage keeps a 2:1 aspect ratio, so
 * coastlines are never stretched. Pins are positioned as percentages of the same
 * box, which is why a pin lands on its own coastline at any rendered size.
 *
 * No data lives in this module — it is imported by both the server-rendered
 * land layer and the client-rendered pins.
 */

export const VIEW_WIDTH = 360;
export const VIEW_HEIGHT = 180;

export function projectX(lon: number): number {
  return lon + VIEW_WIDTH / 2;
}

export function projectY(lat: number): number {
  return VIEW_HEIGHT / 2 - lat;
}
