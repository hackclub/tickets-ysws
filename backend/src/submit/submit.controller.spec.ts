import { Test, TestingModule } from '@nestjs/testing';
import { SubmitController } from './submit.controller.js';
import { SubmitService } from './submit.service.js';

describe('SubmitController', () => {
  let controller: SubmitController;
  const submitServiceMock = {
    getBestProjects: vi.fn(),
    submitProject: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SubmitController],
      providers: [{ provide: SubmitService, useValue: submitServiceMock }],
    }).compile();

    controller = module.get<SubmitController>(SubmitController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('returns best projects from SubmitService', async () => {
    const sample = [
      {
        id: 'rec1',
        name: 'Endurance flight computer',
        movie: 'Interstellar',
        screenshot: 'https://v5.airtableusercontent.com/shot.png',
        builderName: 'Maya Lin',
        slackUrl: 'https://hackclub.enterprise.slack.com/team/U0AEXPQNM5W',
        codeUrl: 'https://github.com/maya/endurance',
        liveUrl: 'https://endurance.example.com',
      },
    ];
    submitServiceMock.getBestProjects.mockResolvedValue(sample);

    const result = await controller.getBestProjects();

    expect(submitServiceMock.getBestProjects).toHaveBeenCalledTimes(1);
    expect(result).toEqual(sample);
  });
});
