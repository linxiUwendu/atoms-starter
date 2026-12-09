import type { AppGenerationFiles, GenerateSseEvent } from '@atoms-demo/shared';
import { withGenerationFallback } from '@atoms-demo/shared';
import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Response } from 'express';
import { Repository } from 'typeorm';
import { LLM_CLIENT, type LlmClient, type LlmMessage } from '../llm/llm.types.js';
import { ArtifactEntity } from './artifact.entity.js';
import { ProjectsService } from './projects.service.js';

const SYSTEM_PROMPT = `You generate small React demo apps for a Sandpack preview.
Return ONLY JSON (no markdown) with shape:
{"template":"react","dependencies":{"react":"^18.2.0","react-dom":"^18.2.0"},"files":{"/App.js":"..."}}
Rules:
- Single-page React using /App.js as entry
- Use inline styles, no imports beyond react/react-dom
- Persist user data with localStorage when relevant
- Keep code compact and runnable`;

@Injectable()
export class GenerationService {
  constructor(
    private readonly projectsService: ProjectsService,
    @InjectRepository(ArtifactEntity)
    private readonly artifactsRepo: Repository<ArtifactEntity>,
    @Inject(LLM_CLIENT) private readonly llm: LlmClient,
  ) {}

  async streamGenerate(projectId: string, res: Response): Promise<void> {
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const send = (event: GenerateSseEvent) => {
      res.write(`data: ${JSON.stringify(event)}\n\n`);
    };

    try {
      const project = await this.projectsService.findEntity(projectId);
      send({ type: 'phase', phase: 'understand' });
      send({
        type: 'assistant_delta',
        text: '正在理解需求并规划应用结构…',
      });

      const conversation: LlmMessage[] = project.messages
        .filter((message) => message.role !== 'system')
        .map((message) => ({
          role: message.role === 'assistant' ? 'assistant' : 'user',
          content: message.content,
        }));
      if (conversation.length === 0) {
        conversation.push({
          role: 'user',
          content: '创建一个简洁的待办事项示例应用',
        });
      }

      send({ type: 'phase', phase: 'build' });
      send({ type: 'assistant_delta', text: '正在生成代码…' });

      const raw = await this.llm.complete(SYSTEM_PROMPT, conversation);
      const useFallback = process.env.LLM_USE_FALLBACK !== 'false';
      const generated: AppGenerationFiles = withGenerationFallback(raw, useFallback);

      const latest = await this.artifactsRepo.findOne({
        where: { projectId },
        order: { version: 'DESC' },
      });
      const version = (latest?.version ?? 0) + 1;
      const artifact = this.artifactsRepo.create({
        projectId,
        version,
        filesJson: JSON.stringify(generated.files),
        dependenciesJson: JSON.stringify(generated.dependencies ?? {}),
        template: generated.template ?? 'react',
      });
      await this.artifactsRepo.save(artifact);

      await this.projectsService.addMessage(projectId, {
        role: 'assistant',
        content: `已生成第 ${version} 版应用预览（${Object.keys(generated.files).length} 个文件）。`,
      });

      send({ type: 'phase', phase: 'ready' });
      send({ type: 'artifact', artifact: generated });
      send({ type: 'done' });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'generate failed';
      send({ type: 'error', message });
    } finally {
      res.end();
    }
  }
}