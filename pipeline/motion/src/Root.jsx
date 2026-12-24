import React from 'react'; import { Composition } from 'remotion';
import { HookTitle, Steps, BigNumber, EndCard } from './cards';
const C = { hook: [HookTitle, { lines: ['Who gets your', 'next letter?'], mark: 'next letter?' }, 3], steps: [Steps, { title: 'Tonight', items: ['Pick one person', 'One thing they did', 'Send it'], at: [0.3, 1.2, 2.1] }, 5], number: [BigNumber, { to: 10, unit: 'minutes', note: 'is plenty' }, 3], end: [EndCard, { line: 'A private place for your pages' }, 4] };
// duration: pass "sec" in the props; every card enters AND leaves inside it
export const Root = () => <>{Object.entries(C).map(([id, [comp, d, sec]]) => <Composition key={id} id={id} component={comp} width={1080} height={1920} fps={30} durationInFrames={Math.round(sec * 30)} defaultProps={{ ...d, sec }} calculateMetadata={({ props }) => ({ durationInFrames: Math.round((props.sec || sec) * 30) })} />)}</>;
