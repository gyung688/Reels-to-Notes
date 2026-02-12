import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NoteEntity } from './entities/note.entity';
import { CreateNoteDto } from './dto/create-note.dto';
import { OllamaService } from '../common/ollama/ollama.service';
import { NotionService } from '../common/notion/notion.service';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';
import { spawn } from 'child_process';

@Injectable()
export class NotesService {
  constructor(
    @InjectRepository(NoteEntity) private readonly repo: Repository<NoteEntity>,
    private readonly config: ConfigService,
    private readonly ollama: OllamaService,
    private readonly notion: NotionService,
  ) {
    const dir = this.config.get<string>('upload.dir');
    if (dir && !fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  }

  async create(dto: CreateNoteDto) {
    const note = this.repo.create({
      title: dto.title,
      inputText: dto.text ?? null,
      sourceUrl: dto.sourceUrl ?? null,
      status: 'PENDING',
    });
    return this.repo.save(note);
  }

  async get(id: string) {
    return this.repo.findOneByOrFail({ id });
  }

  async summarizeAndExport(id: string) {
    const note = await this.get(id);

    if (!note.inputText || note.inputText.trim().length === 0) {
      throw new Error('No input text to summarize');
    }

    await this.repo.update(
      { id },
      { status: 'SUMMARIZING', errorMessage: null },
    );

    let summary: any;
    try {
      summary = await this.ollama.summarizeToJson(note.title, note.inputText);
    } catch (e: any) {
      await this.repo.update(
        { id },
        { status: 'FAILED', errorMessage: e?.message ?? 'Summarize failed' },
      );
      throw e;
    }

    await this.repo.update(
      { id },
      {
        summaryTextJson: summary,
        finalSummaryJson: summary,
        finalSource: 'TEXT',
        status: 'EXPORTING',
      },
    );

    try {
      const transcript = note.transcriptText ?? '';
      const notionPageId = await this.notion.createNotePage(
        note.title,
        transcript,
        summary,
      );
      await this.repo.update({ id }, { notionPageId, status: 'DONE' });
    } catch (e: any) {
      await this.repo.update(
        { id },
        {
          status: 'FAILED',
          errorMessage: e?.message ?? 'Notion export failed',
        },
      );
      throw e;
    }

    return this.get(id);
  }

  async attachMedia(id: string, mediaPath: string) {
    const uploadDir = path.resolve(
      this.config.get<string>('upload.dir') ?? './uploads',
    );
    const resolved = path.resolve(mediaPath);
    if (!resolved.startsWith(uploadDir)) throw new Error('Unsafe media path');

    await this.repo.update({ id }, { mediaPath: resolved });
    return this.get(id);
  }

  private runTranscription(
    mediaPath: string,
  ): Promise<{ text: string; language?: string }> {
    return new Promise((resolve, reject) => {
      const script = path.resolve('tools/whisper/transcribe.py');

      const p = spawn('python', [script, mediaPath], { windowsHide: true });

      let out = '';
      let err = '';

      p.stdout.on('data', (d) => (out += d.toString()));
      p.stderr.on('data', (d) => (err += d.toString()));

      p.on('close', (code) => {
        if (code !== 0)
          return reject(new Error(err || `transcribe failed: code ${code}`));
        try {
          const parsed = JSON.parse(out);
          if (parsed.error) return reject(new Error(parsed.error));
          resolve({ text: parsed.text ?? '', language: parsed.language });
        } catch {
          reject(new Error('transcribe output is not valid JSON'));
        }
      });
    });
  }

  async transcribeSummarizeExport(id: string) {
    const note = await this.get(id);
    if (!note.mediaPath) throw new Error('No mediaPath. Upload mp4 first.');

    await this.repo.update(
      { id },
      { status: 'TRANSCRIBING', errorMessage: null },
    );

    let transcript = '';
    try {
      console.log('Starting transcription for mediaPath:', note.mediaPath);
      const res = await this.runTranscription(note.mediaPath);
      transcript = res.text;
    } catch (e: any) {
      await this.repo.update(
        { id },
        { status: 'FAILED', errorMessage: e?.message ?? 'Transcribe failed' },
      );
      throw e;
    }

    await this.repo.update(
      { id },
      { transcriptText: transcript, status: 'SUMMARIZING' },
    );

    let summary: any;
    try {
      console.log('Starting summarization for note id:', id);
      summary = await this.ollama.summarizeToJson(note.title, transcript);
    } catch (e: any) {
      await this.repo.update(
        { id },
        { status: 'FAILED', errorMessage: e?.message ?? 'Summarize failed' },
      );
      throw e;
    }

    await this.repo.update(
      { id },
      {
        title: summary.suggested_title ?? note.title,
        summaryAudioJson: summary,
        finalSummaryJson: summary,
        finalSource: 'AUDIO',
        status: 'EXPORTING',
      },
    );

    try {
      console.log('Starting Notion export for note id:', id);
      const notionPageId = await this.notion.createNotePage(
        summary.suggested_title ?? note.title,
        transcript,
        summary,
      );
      await this.repo.update({ id }, { notionPageId, status: 'DONE' });
    } catch (e: any) {
      await this.repo.update(
        { id },
        {
          status: 'FAILED',
          errorMessage: e?.message ?? 'Notion export failed',
        },
      );
      throw e;
    }

    const deleteAfter = true;
    if (deleteAfter) {
      try {
        fs.unlinkSync(note.mediaPath);
      } catch {}
      await this.repo.update({ id }, { mediaPath: null });
    }

    return this.get(id);
  }
}
