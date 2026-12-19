import {Circle, Txt, makeScene2D} from '@motion-canvas/2d';
import {all, createRef, sequence, waitFor} from '@motion-canvas/core';

// 10-second engine test:
// titles in -> hero dot pops -> three dots in sequence -> caption
// -> layout moves and colour changes -> spin + dots drop -> fade out.
export default makeScene2D(function* (view) {
  const title = createRef<Txt>();
  const subtitle = createRef<Txt>();
  const hero = createRef<Circle>();
  const dotA = createRef<Circle>();
  const dotB = createRef<Circle>();
  const dotC = createRef<Circle>();
  const caption = createRef<Txt>();

  view.add(<Txt ref={title} text={'PRODUCTION FACTORY'} y={-300} fontSize={52} fill={'#FFFFFF'} opacity={0} />);
  view.add(<Txt ref={subtitle} text={'Motion Canvas test'} y={-240} fontSize={28} fill={'#9AA4B2'} opacity={0} />);
  view.add(<Circle ref={hero} size={120} fill={'#7CFF6B'} y={-80} scale={0} />);
  view.add(<Circle ref={dotA} size={36} fill={'#4CC9F0'} x={-120} y={90} scale={0} />);
  view.add(<Circle ref={dotB} size={36} fill={'#F72585'} x={0} y={90} scale={0} />);
  view.add(<Circle ref={dotC} size={36} fill={'#FFD166'} x={120} y={90} scale={0} />);
  view.add(<Txt ref={caption} text={'one idea -> one video'} y={220} fontSize={34} fill={'#E8E8E8'} opacity={0} />);

  // 0.0 - 0.8 : titles in
  yield* all(title().opacity(1, 0.8), subtitle().opacity(1, 0.8));

  // 0.8 - 1.6 : hero dot pops with overshoot
  yield* hero().scale(1.2, 0.5).to(1, 0.3);

  // 1.6 - 2.4 : three dots in sequence
  yield* sequence(0.25, dotA().scale(1, 0.3), dotB().scale(1, 0.3), dotC().scale(1, 0.3));

  // 2.4 - 3.0 : caption
  yield* caption().opacity(1, 0.6);

  // 3.0 - 4.0 : hold so the frame can be read
  yield* waitFor(1.0);

  // 4.0 - 4.8 : titles lift, hero changes colour
  yield* all(
    title().y(-350, 0.8),
    subtitle().y(-295, 0.8),
    hero().fill('#4CC9F0', 0.8),
  );

  // 4.8 - 6.5 : hero spins, dots drop
  yield* all(
    hero().rotation(360, 1.5),
    dotA().y(140, 0.8),
    dotB().y(140, 0.8),
    dotC().y(140, 0.8),
  );

  // 6.5 - 7.5 : dots spread, hero breathes
  yield* all(
    dotA().x(-220, 1.0),
    dotB().x(0, 1.0),
    dotC().x(220, 1.0),
    hero().scale(0.85, 0.5).to(1, 0.5),
  );

  // 7.5 - 8.5 : hold
  yield* waitFor(1.0);

  // 8.5 - 9.5 : fade out
  yield* all(
    title().opacity(0, 1.0),
    subtitle().opacity(0, 1.0),
    hero().opacity(0, 1.0),
    dotA().opacity(0, 1.0),
    dotB().opacity(0, 1.0),
    dotC().opacity(0, 1.0),
    caption().opacity(0, 1.0),
  );

  // 9.5 - 10.0 : tail
  yield* waitFor(0.5);
});
