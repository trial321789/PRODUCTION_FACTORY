import {Circle, Line, makeScene2D, Txt} from '@revideo/2d';
import {all, createRef, easeOutCubic, waitFor} from '@revideo/core';

const INK = '#1a171c';
const PAPER = '#f5f1e8';

export default makeScene2D('stickman', function* (view) {
  const head = createRef<Circle>();
  const body = createRef<Line>();
  const legL = createRef<Line>();
  const legR = createRef<Line>();
  const armL = createRef<Line>();
  const armR = createRef<Line>();

  view.add(
    <>
      <Line ref={legL} points={[[0, 0], [0, 120]]} stroke={INK} lineWidth={10} lineCap={'round'} position={[-12, -60]} />
      <Line ref={legR} points={[[0, 0], [0, 120]]} stroke={INK} lineWidth={10} lineCap={'round'} position={[12, -60]} />
      <Line ref={body} points={[[0, -200], [0, -60]]} stroke={INK} lineWidth={12} lineCap={'round'} />
      <Line ref={armL} points={[[0, 0], [0, 95]]} stroke={INK} lineWidth={9} lineCap={'round'} position={[-14, -190]} />
      <Line ref={armR} points={[[0, 0], [0, 95]]} stroke={INK} lineWidth={9} lineCap={'round'} position={[14, -190]} />
      <Circle ref={head} size={130} fill={PAPER} stroke={INK} lineWidth={7} position={[0, -270]} />
      <Txt text={'REVIDEO TEST'} fill={INK} fontSize={34} y={300} fontFamily={'Georgia'} />
    </>
  );

  yield* waitFor(0.3);

  for (let i = 0; i < 3; i++) {
    yield* all(
      legL().rotation(28, 0.28, easeOutCubic),
      legR().rotation(-28, 0.28, easeOutCubic),
      armL().rotation(-22, 0.28, easeOutCubic),
      armR().rotation(22, 0.28, easeOutCubic),
    );
    yield* all(
      legL().rotation(-28, 0.28, easeOutCubic),
      legR().rotation(28, 0.28, easeOutCubic),
      armL().rotation(22, 0.28, easeOutCubic),
      armR().rotation(-22, 0.28, easeOutCubic),
    );
  }

  yield* all(
    legL().rotation(0, 0.2),
    legR().rotation(0, 0.2),
    armL().rotation(-120, 0.25, easeOutCubic),
    armR().rotation(120, 0.25, easeOutCubic),
    head().size({x: 160, y: 160}, 0.25),
    view.scale(1.25, 0.6, easeOutCubic),
  );

  yield* waitFor(0.8);
});
