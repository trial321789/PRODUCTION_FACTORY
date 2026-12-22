import {makeProject} from '@revideo/core';
import stickman from './scenes/stickman';

export default makeProject({
  scenes: [stickman],
  settings: {
    shared: {
      size: {x: 720, y: 1280},
      background: '#f3e9d8',
    },
  },
});
