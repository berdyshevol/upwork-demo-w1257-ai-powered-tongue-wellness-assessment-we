'use client';
import { useState } from 'react';
import { Disclaimer } from './Disclaimer';
import { AssessFlow } from './AssessFlow';

export function EmbedFlow() {
  const [started, setStarted] = useState(false);
  return started ? <AssessFlow mode="embed" /> : <Disclaimer onStart={() => setStarted(true)} />;
}
