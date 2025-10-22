let grid;
let popupMenu;
let geometryManager;
let historyManager;
let uiManager;
let isNearGrid = false;

// Circle drawing state
let drawingCircle = false;
let circleCenter = null; // {gridX, gridY}
let circleRadius = 0; // in cm

// Line drawing state
let drawingLine = false;
let linePoint = null; // {gridX, gridY}
let lineAngle = 0; // in degrees

function setup() {
    createCanvas(windowWidth, windowHeight);
    grid = new Grid();
    popupMenu = new PopupMenu();
    geometryManager = new GeometryManager();
    historyManager = new HistoryManager();
    uiManager = new UIManager(historyManager);
}

function draw() {
    grid.updateDrag();
    grid.draw();

    // Draw geometry objects
    geometryManager.draw(grid.offsetX, grid.offsetY);

    // Handle line drawing mode
    if (drawingLine) {
        // Convert grid coordinates to current screen position
        const pointScreen = gridToScreen(linePoint.gridX, linePoint.gridY, grid.offsetX, grid.offsetY);

        // Calculate angle from point to mouse, snapped to 5 degree increments
        // Note: screen y-axis is inverted, so we negate dy to get proper grid angle
        const dx = mouseX - pointScreen.x;
        const dy = -(mouseY - pointScreen.y); // Negate to convert screen coords to grid coords
        const angleRad = Math.atan2(dy, dx);
        const angleDeg = (angleRad * 180) / Math.PI;
        lineAngle = Math.round(angleDeg / 5) * 5; // Snap to 5 degree increments

        // Draw preview line
        push();
        stroke(0, 150, 0, 150);
        strokeWeight(2);

        const angleRadSnapped = (lineAngle * Math.PI) / 180;
        const extension = 10000;
        const x1 = pointScreen.x - extension * Math.cos(angleRadSnapped);
        const y1 = pointScreen.y + extension * Math.sin(angleRadSnapped); // + because screen y is inverted
        const x2 = pointScreen.x + extension * Math.cos(angleRadSnapped);
        const y2 = pointScreen.y - extension * Math.sin(angleRadSnapped); // - because screen y is inverted
        line(x1, y1, x2, y2);

        // Draw point
        fill(0, 150, 255, 100);
        noStroke();
        circle(pointScreen.x, pointScreen.y, 12);

        // Draw angle label
        fill(50);
        textAlign(CENTER, CENTER);
        textSize(12);
        text(`${lineAngle}°`, mouseX, mouseY - 20);
        pop();

        cursor(CROSS);
    } else if (drawingCircle) {
        // Convert grid coordinates to current screen position
        const centerScreen = gridToScreen(circleCenter.gridX, circleCenter.gridY, grid.offsetX, grid.offsetY);

        // Calculate distance from center to mouse in cm, snapped to whole cm
        const dx = mouseX - centerScreen.x;
        const dy = mouseY - centerScreen.y;
        const distancePixels = Math.sqrt(dx * dx + dy * dy);
        circleRadius = Math.max(1, Math.round(distancePixels / GRID_SIZE));

        // Draw preview circle
        push();
        noFill();
        stroke(255, 100, 0, 150);
        strokeWeight(2);
        const radiusPixels = circleRadius * GRID_SIZE;
        ellipse(centerScreen.x, centerScreen.y, radiusPixels * 2, radiusPixels * 2);

        // Draw center point
        fill(0, 150, 255, 100);
        noStroke();
        circle(centerScreen.x, centerScreen.y, 12);

        // Draw radius label
        fill(50);
        textAlign(CENTER, CENTER);
        textSize(12);
        text(`r = ${circleRadius} cm`, mouseX, mouseY - 20);
        pop();

        cursor(CROSS);
    } else {
        // Check if mouse is near a grid point
        isNearGrid = isNearGridPoint(mouseX, mouseY, grid.offsetX, grid.offsetY);

        // Draw hover indicator on grid points
        if (isNearGrid && !popupMenu.isVisible && !grid.isDragging) {
            const gridPoint = getNearestGridPoint(mouseX, mouseY, grid.offsetX, grid.offsetY);
            push();
            fill(0, 150, 255, 100);
            noStroke();
            circle(gridPoint.x, gridPoint.y, 12);
            pop();

            cursor(HAND);
        } else if (popupMenu.isVisible) {
            // Show hover indicator for the target point even when menu is visible
            const targetPos = popupMenu.getTargetPosition();
            push();
            fill(0, 150, 255, 100);
            noStroke();
            circle(targetPos.x, targetPos.y, 12);
            pop();

            cursor(ARROW);
        } else {
            cursor(grid.isDragging ? MOVE : ARROW);
        }
    }

    // Draw popup menu (on top of everything)
    popupMenu.draw();

    // Draw UI (undo/redo buttons)
    uiManager.draw();
}

function mousePressed(event) {
    // Handle right click to cancel drawing modes
    if (event.button === 2) {
        if (drawingCircle) {
            drawingCircle = false;
            circleCenter = null;
            circleRadius = 0;
            return;
        }
        if (drawingLine) {
            drawingLine = false;
            linePoint = null;
            lineAngle = 0;
            return;
        }
    }

    // Check if clicking on UI buttons
    if (uiManager.isHoveringAnyButton()) {
        return;
    }

    // Check if clicking on popup menu
    if (popupMenu.isVisible) {
        if (!popupMenu.isHovering()) {
            popupMenu.hide();
        }
        return;
    }

    // Check if clicking on a grid point
    if (isNearGrid && !drawingCircle && !drawingLine) {
        const gridPoint = getNearestGridPoint(mouseX, mouseY, grid.offsetX, grid.offsetY);
        const gridCoords = screenToGrid(gridPoint.x, gridPoint.y, grid.offsetX, grid.offsetY);
        popupMenu.show(gridPoint.x, gridPoint.y, gridCoords.x, gridCoords.y);
        return;
    }

    // Otherwise start dragging (only if not in drawing mode)
    if (!drawingCircle && !drawingLine) {
        grid.startDrag();
    }
}

function mouseReleased() {
    grid.endDrag();
}

function mouseClicked(event) {
    // Ignore right clicks
    if (event.button === 2) {
        return;
    }

    // Handle line drawing - finalize the line
    if (drawingLine) {
        const command = new AddLineCommand(geometryManager, linePoint.gridX, linePoint.gridY, lineAngle);
        historyManager.executeCommand(command);
        drawingLine = false;
        linePoint = null;
        lineAngle = 0;
        return;
    }

    // Handle circle drawing - finalize the circle
    if (drawingCircle) {
        const command = new AddCircleCommand(geometryManager, circleCenter.gridX, circleCenter.gridY, circleRadius);
        historyManager.executeCommand(command);
        drawingCircle = false;
        circleCenter = null;
        circleRadius = 0;
        return;
    }

    // Check if clicking on UI buttons
    const uiAction = uiManager.handleClick();
    if (uiAction) {
        handleUIAction(uiAction);
        return;
    }

    // Check if clicking on popup menu
    if (popupMenu.isVisible) {
        const result = popupMenu.handleClick();
        if (result) {
            handleMenuAction(result);
        }
    }
}

function handleMenuAction(result) {
    if (result.action === 'addPoint') {
        // Show letter selection menu at same position
        popupMenu.showLetterSelection(result.gridX, result.gridY);
    } else if (result.action === 'selectLetter') {
        // Create point with selected letter
        const command = new AddPointCommand(geometryManager, result.gridX, result.gridY, result.data);
        historyManager.executeCommand(command);
    } else if (result.action === 'drawCircle') {
        // Start circle drawing mode
        circleCenter = {
            gridX: result.gridX,
            gridY: result.gridY
        };
        drawingCircle = true;
        circleRadius = 1;
    } else if (result.action === 'drawLine') {
        // Start line drawing mode
        linePoint = {
            gridX: result.gridX,
            gridY: result.gridY
        };
        drawingLine = true;
        lineAngle = 0;
    }
}

// Prevent context menu on right click
document.addEventListener('contextmenu', event => event.preventDefault());

function handleUIAction(action) {
    if (action === 'undo') {
        historyManager.undo();
    } else if (action === 'redo') {
        historyManager.redo();
    }
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    grid.updateCenter();
}
