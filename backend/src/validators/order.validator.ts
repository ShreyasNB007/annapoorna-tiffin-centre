import { z } from 'zod';

export const orderSchema = z.object({
  officeId: z.number()
    .int()
    .positive(),

  vegQuantity: z.number()
    .int()
    .min(0)
    .max(250),

  nonVegQuantity: z.number()
    .int()
    .min(0)
    .max(250)
})
.strict()
.refine(
  data =>
    data.vegQuantity + data.nonVegQuantity > 0,
  {
    message: 'Order must contain at least one lunch box'
  }
)
.refine(
  data =>
    data.vegQuantity + data.nonVegQuantity <= 250,
  {
    message: 'Maximum 250 boxes per order'
  }
);

export const demoOrderSchema = z.object({
  officeId: z.number().int().positive(),

  vegQuantity: z.number().int().min(0).max(250),

  nonVegQuantity: z.number().int().min(0).max(250),

  simulatedTime: z.string().regex(
    /^([01]\d|2[0-3]):[0-5]\d$/,
    'Time must be in HH:mm format'
  )
})
.strict()
.refine(
  data =>
    data.vegQuantity + data.nonVegQuantity > 0 &&
    data.vegQuantity + data.nonVegQuantity <= 250,
  {
    message: 'Total quantity must be between 1 and 250'
  }
);

export type OrderInput = z.infer<typeof orderSchema>;