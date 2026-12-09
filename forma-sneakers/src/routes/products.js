import { z } from 'zod';
import { textField } from '../middleware/validate.js';
import { resourceRouter } from './resourceRouter.js';

const number = z.union([z.number(), z.string().trim().regex(/^\d+(?:\.\d+)?$/).transform(Number)]).pipe(z.number());
const schema = z.strictObject({
  title: textField(240),
  brand: textField(160),
  size: number.pipe(z.number().min(1)),
  price: number.pipe(z.number().nonnegative()),
  quantity: number.pipe(z.number().int().min(0).max(2147483647)).optional(),
  description: textField(12000),
  image: z.null().optional(),
});

export default resourceRouter({
  model: 'product',
  ownerKey: 'userId',
  schema,
  present: product => ({ ...product, _id: product.id }),
});
