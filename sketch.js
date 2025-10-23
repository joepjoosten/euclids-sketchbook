let appContext;

function setup() {
    createCanvas(windowWidth, windowHeight);

    // Initialize application context
    appContext = new AppContext();
    appContext.grid = new Grid();
    appContext.geometryManager = new GeometryManager();
    appContext.popupMenu = new PopupMenu(appContext.geometryManager);
    appContext.historyManager = new HistoryManager();
    appContext.uiManager = new UIManager(appContext.historyManager);

    // Start in idle state
    appContext.setState(new IdleState(appContext));
}

function draw() {
    appContext.grid.updateDrag();
    appContext.grid.draw();

    // Draw geometry objects
    appContext.geometryManager.draw(appContext.grid.offsetX, appContext.grid.offsetY);

    // Update and draw current state
    appContext.update();
    appContext.draw();

    // Draw popup menu (on top of everything)
    appContext.popupMenu.draw();

    // Draw UI (undo/redo buttons)
    appContext.uiManager.draw();
}

function mousePressed(event) {
    appContext.mousePressed(event);
}

function mouseReleased(event) {
    appContext.mouseReleased(event);
}

function mouseClicked(event) {
    appContext.mouseClicked(event);
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    appContext.grid.updateCenter();
}

// Prevent context menu on right click
document.addEventListener('contextmenu', event => event.preventDefault());
