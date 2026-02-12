import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { NotesService } from './notes.service';
import { CreateNoteDto } from './dto/create-note.dto';
import { ApiKeyGuard } from '../common/auth/api-key.guard';
import {
  BadRequestException,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';

@UseGuards(ApiKeyGuard)
@Controller('notes')
export class NotesController {
  constructor(private readonly notes: NotesService) {}

  @Post()
  create(@Body() dto: CreateNoteDto) {
    return this.notes.create(dto);
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.notes.get(id);
  }

  @Post(':id/summarize-export')
  summarizeExport(@Param('id') id: string) {
    return this.notes.summarizeAndExport(id);
  }

  @Post(':id/upload-mp4')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const safeName = `${uuidv4()}${extname(file.originalname).toLowerCase()}`;
          cb(null, safeName);
        },
      }),
      limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
      fileFilter: (req, file, cb) => {
        // only allow mp4 files
        const okMime = file.mimetype === 'video/mp4';
        const okExt = extname(file.originalname).toLowerCase() === '.mp4';
        if (!okMime || !okExt)
          return cb(new Error('Only .mp4 is allowed'), false);
        cb(null, true);
      },
    }),
  )
  async uploadMp4(
    @Param('id') id: string,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('File is missing');
    return this.notes.attachMedia(id, file.path);
  }

  @Post(':id/transcribe-summarize-export')
  transcribeSummarizeExport(@Param('id') id: string) {
    return this.notes.transcribeSummarizeExport(id);
  }
}
