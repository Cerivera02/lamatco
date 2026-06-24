import { RequestHandler } from 'express';

import { ZodSchema } from 'zod';



type RequestPart = 'body' | 'query' | 'params';



export function validate(schema: ZodSchema, part: RequestPart = 'body'): RequestHandler {

  return (req, _res, next) => {

    const result = schema.safeParse(req[part]);

    if (!result.success) {

      next(result.error);

      return;

    }



    if (part === 'body') {

      req.body = result.data;

    } else if (part === 'query') {

      req.validatedQuery = result.data;

    } else {

      req.validatedParams = result.data;

    }



    next();

  };

}


