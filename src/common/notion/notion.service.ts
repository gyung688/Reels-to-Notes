import axios from 'axios';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class NotionService {
  private readonly token: string;
  private readonly databaseId: string;

  constructor(private readonly config: ConfigService) {
    this.token = this.config.get<string>('notion.token') ?? '';
    this.databaseId = this.config.get<string>('notion.databaseId') ?? '';
  }

  private notionHeaders() {
    return {
      Authorization: `Bearer ${this.token}`,
      'Notion-Version': '2022-06-28',
      'Content-Type': 'application/json',
    };
  }

  async createNotePage(
    title: string,
    transcript: string,
    summary: any,
  ): Promise<string> {
    if (!this.token || !this.databaseId) throw new Error('Notion env missing');

    const blocks = [
      {
        object: 'block',
        type: 'paragraph',
        paragraph: {
          rich_text: [{ type: 'text', text: { content: summary.tldr ?? '' } }],
        },
      },
      {
        object: 'block',
        type: 'heading_2',
        heading_2: {
          rich_text: [{ type: 'text', text: { content: 'Key Points' } }],
        },
      },
      ...(summary.key_points ?? []).map((p: string) => ({
        object: 'block',
        type: 'bulleted_list_item',
        bulleted_list_item: {
          rich_text: [{ type: 'text', text: { content: p } }],
        },
      })),
      {
        object: 'block',
        type: 'heading_2',
        heading_2: {
          rich_text: [{ type: 'text', text: { content: 'Action Items' } }],
        },
      },
      ...(summary.action_items ?? []).map((a: string) => ({
        object: 'block',
        type: 'to_do',
        to_do: {
          rich_text: [{ type: 'text', text: { content: a } }],
          checked: false,
        },
      })),
      {
        object: 'block',
        type: 'heading_2',
        heading_2: {
          rich_text: [{ type: 'text', text: { content: 'Transcript' } }],
        },
      },
      {
        object: 'block',
        type: 'paragraph',
        paragraph: {
          rich_text: [{ type: 'text', text: { content: transcript ?? '' } }],
        },
      },
    ];

    const res = await axios.post(
      'https://api.notion.com/v1/pages',
      {
        parent: { database_id: this.databaseId },
        properties: {
          Name: { title: [{ text: { content: title } }] },
        },
        children: blocks,
      },
      { headers: this.notionHeaders(), timeout: 30000 },
    );

    return res.data.id;
  }
}
