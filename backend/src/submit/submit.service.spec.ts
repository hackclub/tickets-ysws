import { Test, TestingModule } from '@nestjs/testing';
import axios from 'axios';
import { AirtableService } from '../airtable/airtable.service.js';
import { HackatimeService } from '../hackatime/hackatime.service.js';
import { UserService } from '../user/user.service.js';
import { SubmitService } from './submit.service.js';

describe('SubmitService', () => {
  let service: SubmitService;
  const airtableMock = {
    getBestProjects: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubmitService,
        { provide: AirtableService, useValue: airtableMock },
        { provide: HackatimeService, useValue: {} },
        { provide: UserService, useValue: {} },
      ],
    }).compile();

    service = module.get<SubmitService>(SubmitService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('maps Airtable best project records using Slack username instead of real name', async () => {
    const axiosSpy = vi
      .spyOn(axios, 'get')
      .mockResolvedValue({ data: { displayName: 'maya' } } as never);

    airtableMock.getBestProjects.mockResolvedValue([
      {
        id: 'rec1',
        fields: {
          'Project Name': 'Endurance flight computer',
          'Project Movie': 'Interstellar',
          Screenshot: [
            {
              url: 'https://v5.airtableusercontent.com/shot.png',
            },
          ],
          'First Name': 'Maya',
          'Last Name': 'Lin',
          'Slack Id': 'U0AEXPQNM5W',
          'Code URL': 'https://github.com/maya/endurance',
          'Playable URL': 'https://endurance.example.com',
        },
      },
      {
        id: 'recEmpty',
        fields: {},
      },
    ]);

    const result = await service.getBestProjects();

    expect(axiosSpy).toHaveBeenCalledWith(
      'https://cachet.dunkirk.sh/users/U0AEXPQNM5W',
      { timeout: 3000 },
    );
    expect(result).toEqual([
      {
        id: 'rec1',
        name: 'Endurance flight computer',
        movie: 'Interstellar',
        screenshot: 'https://v5.airtableusercontent.com/shot.png',
        builderName: '@maya',
        slackUrl: 'https://hackclub.enterprise.slack.com/team/U0AEXPQNM5W',
        codeUrl: 'https://github.com/maya/endurance',
        liveUrl: 'https://endurance.example.com',
      },
    ]);
  });
});
