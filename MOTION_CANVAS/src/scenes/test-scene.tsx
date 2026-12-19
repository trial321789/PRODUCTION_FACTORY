import {Circle, Txt, makeScene2D} from '@motion-canvas/2d';
import {createRef, waitFor} from '@motion-canvas/core';

// First test scene for the Motion Canvas engine:
// a green circle pops in, the production label fades in, then it settles.
export default makeScene2D(function* (view) {
  const circle = createRef<Circle>();
  const label = createRef<Txt>();

  view.add(
    <Circle ref={circle} size={160} fill={'#7CFF6B'} scale={0.2} />,
  );
  view.add(
    <Txt ref={label} text={'PRODUCTION FACTORY'} y={150} fill={'#FFFFFF'} fontSize={44} opacity={0} />,
  );

  yield* circle().scale(1.6, 0.5).to(1, 0.5);
  yield* label().opacity(1, 0.5);
  yield* waitFor(0.5);
});
