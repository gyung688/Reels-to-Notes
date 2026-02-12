import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export type NoteStatus =
  | 'PENDING'
  | 'SUMMARIZING'
  | 'EXPORTING'
  | 'DONE'
  | 'TRANSCRIBING'
  | 'FAILED';

@Entity({ name: 'notes' })
export class NoteEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'text' })
  title!: string;

  @Column({ type: 'text', nullable: true })
  inputText!: string | null;

  @Column({ type: 'text', nullable: true })
  transcriptText!: string | null;

  @Column({ type: 'jsonb', nullable: true })
  summaryTextJson!: any | null;

  @Column({ type: 'jsonb', nullable: true })
  summaryAudioJson!: any | null;

  @Column({ type: 'jsonb', nullable: true })
  finalSummaryJson!: any | null;

  @Column({ type: 'text', nullable: true })
  finalSource!: 'TEXT' | 'AUDIO' | null;

  @Column({ type: 'text', default: 'PENDING' })
  status!: NoteStatus;

  @Column({ type: 'text', nullable: true })
  notionPageId!: string | null;

  @Column({ type: 'text', nullable: true })
  errorMessage!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @Column({ type: 'text', nullable: true })
  sourceUrl!: string | null;

  @Column({ type: 'text', nullable: true })
  mediaPath!: string | null;
}
