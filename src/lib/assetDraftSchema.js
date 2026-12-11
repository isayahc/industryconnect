import { z } from 'zod';

const size = z.number().min(0.001).max(100);
const radius = z.number().min(0).max(100);
const segment = (min, max) => z.number().int().min(min).max(max);
const position = z.array(z.number().min(-100).max(100)).length(3);
const rotation = z.array(z.number().min(-Math.PI * 2).max(Math.PI * 2)).length(3);
const color = z.string().regex(/^(#[\da-f]{6}|accent)$/i).transform(value => value.toLowerCase());
const unit = z.number().min(0).max(1);
const shapes = {
  box: z.tuple([size, size, size]),
  roundBox: z.tuple([size, size, size, segment(1, 3), size]),
  cylinder: z.tuple([radius, radius, size, segment(3, 48)]).refine(([a, b]) => a + b > 0),
  cone: z.tuple([size, size, segment(3, 48)]),
  sphere: z.tuple([size, segment(3, 48), segment(2, 32)]),
  torus: z.tuple([size, size, segment(3, 24), segment(3, 48), z.number().min(0.001).max(Math.PI * 2)]),
};

const part = z.object({
  shape: z.enum(['box', 'roundBox', 'cylinder', 'cone', 'sphere', 'torus']),
  args: z.array(z.number()).min(3).max(5),
  position,
  rotation,
  surface: z.object({ color, emissive: color, roughness: unit, metalness: unit, emissiveIntensity: z.number().min(0).max(5) }),
  cast_shadow: z.boolean().default(true),
}).superRefine(({ shape, args }, ctx) => {
  if (!shapes[shape].safeParse(args).success) ctx.addIssue({ code: 'custom', path: ['args'], message: `Invalid geometry arguments for ${shape}` });
});

export const assetDraftSchema = z.object({
  key: z.string().max(64).regex(/^[a-z][a-z0-9-]*$/).refine(key => key !== 'bundle'),
  label: z.string().trim().min(2).max(80),
  footprint: z.tuple([size, size, size]),
  parts: z.array(part).min(1).max(64),
});