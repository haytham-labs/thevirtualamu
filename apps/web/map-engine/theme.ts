export const AVATAR = { scale: 0.75 } as const;

export const CAMERA = {
  minZoom: 0.18,
  maxZoom: 2.0,
  startZoom: 0.46,
  introZoom: 0.58,
  bounds: { x: -4200, y: -400, width: 8400, height: 4400 },
} as const;

export const COLORS = {
  background: 0x141b11,
  outerGround: 0x141b11,
  lawn: 0x2e4524,
  lawnDark: 0x263a1e,
  lawnDry: 0x4a4a2a,
  pathEdge: 0x6b543a,
  path: 0xb99a70,
  pathStone: 0xcbb08a,
  pathShine: 0xe4d3b4,
  plaza: 0xd9c3a3,
  plazaEdge: 0xa9825c,
  water: 0x4f7d86,
  gold: 0xe8cf94,
} as const;
