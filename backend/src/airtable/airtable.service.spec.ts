import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { AirtableService } from './airtable.service.js';

describe('AirtableService', () => {
  let service: AirtableService;
  const configValues: Record<string, string> = {
    AIRTABLE_ACCESS_TOKEN: 'pat-test-token',
    AIRTABLE_BASE_ID: 'appTestBase',
    AIRTABLE_TABLE: 'Submissions',
    AIRTABLE_BEST_PROJECTS_TABLE: 'Best Projects',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AirtableService,
        {
          provide: ConfigService,
          useValue: {
            get: (key: string) => configValues[key],
          },
        },
      ],
    }).compile();

    service = module.get<AirtableService>(AirtableService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('fetches best projects from the configured Airtable table', async () => {
    const allMock = vi.fn().mockResolvedValue([
      {
        id: 'rec123',
        fields: {
          'Project Name': 'Endurance flight computer',
          'Project Movie': 'Interstellar',
        },
      },
    ]);
    const selectMock = vi.fn().mockReturnValue({ all: allMock });
    const tableMock = vi.fn().mockReturnValue({ select: selectMock });
    const baseSpy = vi
      .spyOn(service, 'base')
      .mockReturnValue({ table: tableMock } as never);

    const result = await service.getBestProjects();

    expect(baseSpy).toHaveBeenCalledWith('appTestBase');
    expect(tableMock).toHaveBeenCalledWith('Best Projects');
    expect(selectMock).toHaveBeenCalled();
    expect(result).toEqual([
      {
        id: 'rec123',
        fields: {
          'Project Name': 'Endurance flight computer',
          'Project Movie': 'Interstellar',
        },
      },
    ]);
  });
});
