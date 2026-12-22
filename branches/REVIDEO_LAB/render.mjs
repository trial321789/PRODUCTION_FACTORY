import {renderVideo} from '@revideo/renderer';

const chrome = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const result = await renderVideo({
  projectFile: './src/project.tsx',
  settings: {
    outFile: 'renders/revideo-test.mp4',
    workers: 1,
    logProgress: true,
    puppeteer: {executablePath: chrome, headless: true},
    projectSettings: {size: {x: 720, y: 1280}, background: '#f3e9d8'},
  },
});

console.log('RENDERED', result);
