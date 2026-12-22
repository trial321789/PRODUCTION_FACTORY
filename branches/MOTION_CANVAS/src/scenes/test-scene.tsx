import {Circle, Line, Node, Rect, Txt, makeScene2D} from '@motion-canvas/2d';
import {all, createRef, waitFor} from '@motion-canvas/core';

// Motion Canvas stickman, now built by ANIMATION_BRAIN rules:
// R1  six-beat action        (wave: anticipation -> action -> follow-through -> recovery -> reaction)
// R2  overlapping action     (eyes lead, head follows, forearm lags the upper arm)
// R3  anticipation           (body settles before it walks, arm pulls back before the wave)
// R4  follow-through         (overshoot, then settle - never a snap)
// R5  secondary motion       (head lags the body, shadow reacts to the bob)
// R6  weight transfer        (hips ride over the stance foot)
// R7  moving holds           (title keeps drifting instead of freezing)
// R8  irregular blink        (not periodic)
// R9  uneven timing/spacing  (contact/down/passing/push have different lengths)
// R10 knee bend              (two-segment legs, shin solves under the thigh)
export default makeScene2D(function* (view) {
  view.add(<Rect width={720} height={1280} fill={'#F3E9D8'} />);
  view.add(<Rect width={720} height={6} fill={'#D8C6A8'} y={262} />);

  const man = createRef<Node>();
  const headJoint = createRef<Node>();
  const eyeL = createRef<Circle>();
  const eyeR = createRef<Circle>();
  const armL = createRef<Node>();
  const foreL = createRef<Node>();
  const armR = createRef<Node>();
  const foreR = createRef<Node>();
  const legL = createRef<Node>();
  const shinL = createRef<Node>();
  const legR = createRef<Node>();
  const shinR = createRef<Node>();
  const shadow = createRef<Rect>();
  const title = createRef<Txt>();
  const caption = createRef<Txt>();

  view.add(
    <Node ref={man} y={60} scale={1.3}>
      <Rect ref={shadow} width={120} height={14} radius={7} fill={'#00000015'} y={185} />
      <Line points={[[0, -110], [0, 40]]} stroke={'#1A171C'} lineWidth={10} lineCap={'round'} />
      <Node ref={headJoint} y={-180}>
        <Circle size={140} fill={'#F5F1E8'} stroke={'#1A171C'} lineWidth={7} />
        <Circle ref={eyeL} size={16} fill={'#1A171C'} x={-25} y={-15} />
        <Circle ref={eyeR} size={16} fill={'#1A171C'} x={25} y={-15} />
      </Node>

      {/* arms: upper + forearm, forearm lags */}
      <Node ref={armL} position={[-14, -85]} rotation={-18}>
        <Line points={[[0, 0], [0, 55]]} stroke={'#1A171C'} lineWidth={9} lineCap={'round'} />
        <Node ref={foreL} position={[0, 55]}>
          <Line points={[[0, 0], [0, 50]]} stroke={'#1A171C'} lineWidth={9} lineCap={'round'} />
        </Node>
      </Node>
      <Node ref={armR} position={[14, -85]} rotation={18}>
        <Line points={[[0, 0], [0, 55]]} stroke={'#1A171C'} lineWidth={9} lineCap={'round'} />
        <Node ref={foreR} position={[0, 55]}>
          <Line points={[[0, 0], [0, 50]]} stroke={'#1A171C'} lineWidth={9} lineCap={'round'} />
        </Node>
      </Node>

      {/* legs: thigh + shin */}
      <Node ref={legL} position={[-8, 40]} rotation={-10}>
        <Line points={[[0, 0], [0, 65]]} stroke={'#1A171C'} lineWidth={10} lineCap={'round'} />
        <Node ref={shinL} position={[0, 65]}>
          <Line points={[[0, 0], [0, 65]]} stroke={'#1A171C'} lineWidth={10} lineCap={'round'} />
        </Node>
      </Node>
      <Node ref={legR} position={[8, 40]} rotation={10}>
        <Line points={[[0, 0], [0, 65]]} stroke={'#1A171C'} lineWidth={10} lineCap={'round'} />
        <Node ref={shinR} position={[0, 65]}>
          <Line points={[[0, 0], [0, 65]]} stroke={'#1A171C'} lineWidth={10} lineCap={'round'} />
        </Node>
      </Node>
    </Node>,
  );

  view.add(<Txt ref={title} text={'PRODUCTION FACTORY'} y={-420} fontSize={54} fontWeight={800} fill={'#1A171C'} opacity={0} />);
  view.add(<Txt ref={caption} text={'Motion Canvas - stickman test'} y={470} fontSize={30} fill={'#6B5B45'} opacity={0} />);

  // R8: irregular blink, never on a beat.
  const blink = function* () {
    yield* all(eyeL().scale.y(0.08, 0.06), eyeR().scale.y(0.08, 0.06));
    yield* all(eyeL().scale.y(1, 0.08), eyeR().scale.y(1, 0.08));
  };

  man().position.x(-380);
  man().opacity(0);

  // Enter with anticipation (R3): a small settle before the walk.
  yield* all(man().opacity(1, 0.4), man().position.x(-160, 0.8));
  yield* man().position.y(66, 0.12);
  yield* blink();

  // Walk: one half-step = contact -> down -> passing -> push, uneven lengths (R9).
  let x = -160;
  const halfStep = function* (lead: 'L' | 'R') {
    const front = lead === 'L' ? legL : legR;
    const frontShin = lead === 'L' ? shinL : shinR;
    const back = lead === 'L' ? legR : legL;
    const backShin = lead === 'L' ? shinR : shinL;
    const frontArm = lead === 'L' ? armR : armL; // arms oppose legs
    const backArm = lead === 'L' ? armL : armR;
    const frontFore = lead === 'L' ? foreR : foreL;
    const backFore = lead === 'L' ? foreL : foreR;

    x += 55;
    man().position.x(x, 0.38); // root travel runs under the cycle

    // Contact - front heel lands, back toe pushes.
    yield* all(
      front().rotation(-24, 0.06), frontShin().rotation(6, 0.06),
      back().rotation(24, 0.06), backShin().rotation(18, 0.06),
      frontArm().rotation(26, 0.06), backArm().rotation(-26, 0.06),
      man().position.y(58, 0.06),
      shadow().scale.x(1.05, 0.06),
    );
    // Down - lowest, front knee absorbs the weight (R6).
    yield* all(
      front().rotation(-10, 0.10), frontShin().rotation(28, 0.10),
      back().rotation(30, 0.10), backShin().rotation(4, 0.10),
      man().position.y(70, 0.10),
      shadow().scale.x(0.92, 0.10),
      headJoint().rotation(2, 0.10), // R5: head lags the body
    );
    // Passing - highest, back leg lifts.
    yield* all(
      front().rotation(6, 0.12), frontShin().rotation(10, 0.12),
      back().rotation(-10, 0.12), backShin().rotation(40, 0.12),
      man().position.y(54, 0.12),
      shadow().scale.x(1.0, 0.12),
      headJoint().rotation(-1, 0.12),
    );
    // Push - drive off the back foot, shortest phase.
    yield* all(
      front().rotation(20, 0.10), frontShin().rotation(4, 0.10),
      back().rotation(-22, 0.10), backShin().rotation(14, 0.10),
      man().position.y(60, 0.10),
    );
    // R2: forearm arrives after the upper arm.
    yield* all(frontFore().rotation(-12, 0.05), backFore().rotation(10, 0.05));
  };

  yield* halfStep('L');
  yield* halfStep('R');
  yield* halfStep('L');
  yield* halfStep('R');
  yield* halfStep('L');
  yield* halfStep('R');

  // Settle: brake, then a moving hold (R4/R7).
  yield* all(
    legL().rotation(0, 0.25), legR().rotation(0, 0.25),
    shinL().rotation(0, 0.25), shinR().rotation(0, 0.25),
    armL().rotation(-18, 0.25), armR().rotation(18, 0.25),
    man().position.y(62, 0.25),
  );
  yield* blink();

  // Wave - the full six-beat action (R1/R3/R4).
  yield* all(armR().rotation(12, 0.15), man().position.y(64, 0.15)); // anticipation
  yield* armR().rotation(-148, 0.25);                                // action
  yield* armR().rotation(-162, 0.08).to(-140, 0.12);                 // overshoot + settle
  yield* all(foreR().rotation(-14, 0.1), headJoint().rotation(4, 0.2)); // follow-through + reaction
  yield* blink();
  yield* armR().rotation(-118, 0.18).to(-150, 0.18).to(-118, 0.18);  // moving hold
  yield* all(armR().rotation(18, 0.25), headJoint().rotation(0, 0.25)); // recovery

  // Title: fade in, then a moving hold instead of a freeze (R7).
  yield* all(title().opacity(1, 0.5), caption().opacity(1, 0.5));
  yield* all(title().y(-426, 2.0), caption().y(474, 2.0), man().position.y(60, 2.0));
  yield* waitFor(0.2);
});
