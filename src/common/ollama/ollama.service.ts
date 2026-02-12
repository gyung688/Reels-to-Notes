import axios from 'axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class OllamaService {
  private readonly baseUrl: string;
  private readonly model: string;

  constructor(private readonly config: ConfigService) {
    this.baseUrl =
      this.config.get<string>('ollama.baseUrl') ?? 'http://localhost:11434';
    this.model = this.config.get<string>('ollama.model') ?? 'qwen2.5:7b';
  }

  async summarizeToJson(title: string, text: string): Promise<any> {
    const prompt =
      `You are a strict JSON generator. Return ONLY valid JSON, no markdown.\n` +
      `Task: Summarize the content into a structured note.\n\n` +
      `Title: ${title}\n\n` +
      `Content:\n${text}\n\n` +
      `JSON schema:\n` +
      `{\n` +
      `  "suggested_title": string,\n` +
      `  "tldr": string,\n` +
      `  "key_points": string[5],\n` +
      `  "action_items": string[],\n` +
      `  "terms": string[],\n` +
      `  "outline": [{ "heading": string, "bullets": string[] }]\n` +
      `}\n` +
      `Rules:\n` +
      `- suggested_title must be <= 60 chars, concise, specific.\n` +
      `- key_points must have exactly 5 items.\n` +
      `- Keep tldr 2-3 sentences.\n` +
      `- Use Korean if input is Korean, otherwise use the input language.\n`;

    const res = await axios.post(
      `${this.baseUrl}/api/generate`,
      {
        model: this.model,
        prompt,
        stream: false,
      },
      { timeout: 120000 },
    );

    const raw = res.data?.response ?? '';
    // Try parsing JSON safely
    return JSON.parse(raw);
  }
}
