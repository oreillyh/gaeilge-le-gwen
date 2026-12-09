import { configure } from '@testing-library/react';
import '@testing-library/jest-dom/vitest';

// findBy*/waitFor default to 1s, which is tight on a busy machine or build server
configure({ asyncUtilTimeout: 3000 });

// jsdom does not implement scrolling
Element.prototype.scrollIntoView = () => {};
