export default () => ({
  server: {
    port: parseInt(process.env.PORT ?? '3000', 10),
  },

  security: {
    apiKey: process.env.API_KEY,
  },

  database: {
    url: process.env.DATABASE_URL,
  },

  ollama: {
    baseUrl: process.env.OLLAMA_BASE_URL,
    model: process.env.OLLAMA_MODEL,
  },

  notion: {
    token: process.env.NOTION_TOKEN,
    databaseId: process.env.NOTION_DATABASE_ID,
  },

  upload: {
    dir: process.env.UPLOAD_DIR ?? './uploads',
    maxUploadMb: parseInt(process.env.MAX_UPLOAD_MB ?? '100', 10),
  },
});
