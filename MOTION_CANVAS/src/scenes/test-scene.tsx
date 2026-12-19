import {Circle, Line, Node, Rect, Txt, makeScene2D} from '@motion-canvas/2d';
import {all, createRef, waitFor} from '@motion-canvas/core';

// Stickman in Motion Canvas:
// walks in, cycles legs and arms, stops, waves, title lands.
export default makeScene2D(function* (view) {
  view.add(<Rect width={720} height={1280} fill={'#F3E9D8'} />);
  view.add(<Rect width={720} height={6} fill={'#D8C6A8'} y={262} />);

  const man = createRef<Node>();
  const head = createRef<Circle>();
  const body = createRef<Line>();
  const armL = createRef<Line>();
  const armR = createRef<Line>();
  const legL = createRef<Line>();
  const legR = createRef<Line>();
  const eyeL = createRef<Circle>();
  const eyeR = createRef<Circle>();
  const title = createRef<Txt>();
  const caption = createRef<Txt>();

  view.add(
    <Node ref={man} y={60} scale={1.3}>
      <Circle ref={head} size={140} fill={'#F5F1E8'} stroke={'#1A171C'} lineWidth={7} y={-180} />
      <Circle ref={eyeL} size={16} fill={'#1A171C'} x={-25} y={-195} />
      <Circle ref={eyeR} size={16} fill={'#1A171C'} x={25} y={-195} />
      <Line ref={body} points={[[0, -110], [0, 40]]} stroke={'#1A171C'} lineWidth={10} lineCap={'round'} />
      <Line ref={armL} points={[[0, 0], [0, 105]]} stroke={'#1A171C'} lineWidth={9} lineCap={'round'} position={[-14, -85]} rotation={-20} />
      <Line ref={armR} points={[[0, 0], [0, 105]]} stroke={'#1A171C'} lineWidth={9} lineCap={'round'} position={[14, -85]} rotation={20} />
      <Rect width={120} height={14} radius={7} fill={'#00000015'} y={185} />
      <Line ref={legL} points={[[0, 0], [0, 130]]} stroke={'#1A171C'} lineWidth={10} lineCap={'round'} position={[-8, 40]} rotation={-12} />
      <Line ref={legR} points={[[0, 0], [0, 130]]} stroke={'#1A171C'} lineWidth={10} lineCap={'round'} position={[8, 40]} rotation={12} />
    </Node>,
  );

  view.add(<Txt ref={title} text={'PRODUCTION FACTORY'} y={-420} fontSize={54} fontWeight={800} fill={'#1A171C'} opacity={0} />);
  view.add(<Txt ref={caption} text={'Motion Canvas - stickman test'} y={470} fontSize={30} fill={'#6B5B45'} opacity={0} />);

  man().position.x(-380);
  man().opacity(0);

  // Enter
  yield* all(man().opacity(1, 0.4), man().position.x(-150, 0.8));

  // Four walk cycles - legs and arms in opposition
  let x = -150;
  for (let i = 0; i < 4; i++) {
    x += 36;
    yield* all(
      man().position.x(x, 0.25),
      legL().rotation(26, 0.25), legR().rotation(-26, 0.25),
      armL().rotation(-38, 0.25), armR().rotation(38, 0.25),
      man().position.y(72, 0.25),
    );
    x += 36;
    yield* all(
      man().position.x(x, 0.25),
      legL().rotation(-26, 0.25), legR().rotation(26, 0.25),
      armL().rotation(38, 0.25), armR().rotation(-38, 0.25),
      man().position.y(56, 0.25),
    );
  }
  yield* all(legL().rotation(0, 0.3), legR().rotation(0, 0.3), armL().rotation(0, 0.3), armR().rotation(0, 0.3));

  // Look at the viewer, then wave
  yield* all(eyeL().x(-18, 0.3), eyeR().x(32, 0.3));
  yield* armR().rotation(-145, 0.4);
  yield* armR().rotation(-110, 0.2).to(-150, 0.2).to(-110, 0.2).to(-150, 0.2);

  // Title
  yield* all(title().opacity(1, 0.6), caption().opacity(1, 0.6));
  yield* waitFor(1.6);
});


