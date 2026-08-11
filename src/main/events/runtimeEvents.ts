import { PetState } from '../behavior/types';
import { ChatResponse, TtsStatePayload } from '../../shared/ipc';

export interface RuntimeEvents {
  'state:changed': PetState;
  'chat:reply': ChatResponse;
  'chat:error': string;
  'tts:state': TtsStatePayload;
}
