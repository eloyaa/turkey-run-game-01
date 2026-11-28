// input.js — keyboard and mouse state, edge-triggered presses included.
export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.pressed = new Set();
    this.mouseClicked = false;
    this.mouseX = 0;
    this.mouseY = 0;
    this.canvas = canvas;
    this.onKeyDown = (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) {
        event.preventDefault();
      }
      if (!event.repeat) this.pressed.add(event.key);
      this.keys.add(event.key);
    };
    this.onKeyUp = (event) => {
      this.keys.delete(event.key);
    };
    this.onMouseDown = (event) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = (event.clientX - rect.left) * (canvas.width / rect.width);
      this.mouseY = (event.clientY - rect.top) * (canvas.height / rect.height);
      this.mouseClicked = true;
    };
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    canvas.addEventListener('mousedown', this.onMouseDown);
  }

  jumpPressed() {
    return this.pressed.has('ArrowUp') || this.pressed.has('w') || this.pressed.has('W')
      || this.pressed.has(' ') || this.mouseClicked;
  }

  duckHeld() {
    return this.keys.has('ArrowDown') || this.keys.has('s') || this.keys.has('S');
  }

  slowHeld() {
    return this.keys.has('ArrowLeft') || this.keys.has('a') || this.keys.has('A');
  }

  fastHeld() {
    return this.keys.has('ArrowRight') || this.keys.has('d') || this.keys.has('D');
  }

  confirmPressed() {
    return this.pressed.has('Enter') || this.mouseClicked;
  }

  restartPressed() {
    return this.pressed.has('r') || this.pressed.has('R');
  }

  pausePressed() {
    return this.pressed.has('p') || this.pressed.has('P');
  }

  mutePressed() {
    return this.pressed.has('m') || this.pressed.has('M');
  }

  endFrame() {
    this.pressed.clear();
    this.mouseClicked = false;
  }
}
