class InputManager {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = {};
    this.mouseX = CANVAS_WIDTH / 2;
    this.mouseY = CANVAS_HEIGHT / 2;
    this.mouseDown = false;
    this.mouseClicked = false;
    this._audio = null;

    window.addEventListener('keydown',   e => this._onKeyDown(e));
    window.addEventListener('keyup',     e => this._onKeyUp(e));
    canvas.addEventListener('mousemove', e => this._onMouseMove(e));
    canvas.addEventListener('mousedown', e => this._onMouseDown(e));
    canvas.addEventListener('mouseup',   e => this._onMouseUp(e));
    // Prevent context menu on right click
    canvas.addEventListener('contextmenu', e => e.preventDefault());
  }

  _onKeyDown(e) {
    this.keys[e.key] = true;
    if (this._audio) this._audio._init();
    // Prevent arrow keys from scrolling the page
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) {
      e.preventDefault();
    }
  }

  _onKeyUp(e) {
    delete this.keys[e.key];
  }

  _onMouseMove(e) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width  / rect.width;
    const scaleY = this.canvas.height / rect.height;
    this.mouseX = (e.clientX - rect.left) * scaleX;
    this.mouseY = (e.clientY - rect.top)  * scaleY;
  }

  _onMouseDown(e) {
    if (e.button !== 0) return;
    this.mouseDown = true;
    this.mouseClicked = true;
    if (this._audio) this._audio._init();
  }

  _onMouseUp(e) {
    if (e.button !== 0) return;
    this.mouseDown = false;
  }

  consumeClick() {
    this.mouseClicked = false;
  }

  setAudio(audio) {
    this._audio = audio;
  }
}
