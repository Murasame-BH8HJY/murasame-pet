import fs from 'node:fs';
import path from 'node:path';
import { app } from 'electron';

export interface PersistedPetData {
  x: number;
  y: number;
  muted: boolean;
  language: string;
  moodHistory: string[];
}

const defaultData: PersistedPetData = {
  x: 40,
  y: 40,
  muted: false,
  language: 'zh-CN',
  moodHistory: [],
};

function getFilePath(): string {
  return path.join(app.getPath('userData'), 'pet-state.json');
}

export function readPersistedData(): PersistedPetData {
  try {
    const filePath = getFilePath();
    if (!fs.existsSync(filePath)) {
      return defaultData;
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    return { ...defaultData, ...(JSON.parse(content) as Partial<PersistedPetData>) };
  } catch {
    return defaultData;
  }
}

export function writePersistedData(data: PersistedPetData): void {
  const filePath = getFilePath();
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}
