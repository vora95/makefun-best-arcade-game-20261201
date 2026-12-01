// input.js — keyboard + mouse for the shield, launch, pause, restart, mute.
// Mouse coordinates are converted to the game's 1280x720 logical space so
// the shield follows the cursor exactly at any window size.
import { ARENA_WIDTH, ARENA_HEIGHT } from './config.js';

export function createInput(canvas, handlers) {
  const keys = new Set();
  const state = {
    mouseX: ARENA_WIDTH / 2,
    mouseActive: false,
    leftHeld: false,
    rightHeld: false,
  };

  function toLogical(clientX) {
    const rect = canvas.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * ARENA_WIDTH;
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    keys.add(event.code);
    if (event.code === 'ArrowLeft' || event.code === 'ArrowRight') {
      event.preventDefault();
      state.leftHeld = keys.has('ArrowLeft');
      state.rightHeld = keys.has('ArrowRight');
    }
    if (event.code === 'Space') {
      event.preventDefault();
      handlers.onLaunch();
    }
    if (event.code === 'KeyP') handlers.onPause();
    if (event.code === 'KeyR') handlers.onRestart();
    if (event.code === 'KeyM') handlers.onMute();
  }

  function onKeyUp(event) {
    keys.delete(event.code);
    state.leftHeld = keys.has('ArrowLeft');
    state.rightHeld = keys.has('ArrowRight');
  }

  function onMouseMove(event) {
    state.mouseX = toLogical(event.clientX);
    state.mouseActive = true;
  }

  function onMouseDown(event) {
    state.mouseX = toLogical(event.clientX);
    state.mouseActive = true;
    handlers.onLaunch();
  }

  function onBlur() {
    keys.clear();
    state.leftHeld = false;
    state.rightHeld = false;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);

  return state;
}
