import * as Joi from 'joi';

export const envValidationSchema: Joi.ObjectSchema = Joi.object({
  PORT: Joi.number().default(3000),

  API_KEY: Joi.string().min(10).required(),

  DATABASE_URL: Joi.string().uri().required(),

  OLLAMA_BASE_URL: Joi.string().uri().required(),
  OLLAMA_MODEL: Joi.string().required(),

  NOTION_TOKEN: Joi.string().required(),
  NOTION_DATABASE_ID: Joi.string().required(),

  UPLOAD_DIR: Joi.string().default('./uploads'),
  MAX_UPLOAD_MB: Joi.number().default(100),
});
