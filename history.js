class HistoryManager {
    constructor() {
        this.undoStack = [];
        this.redoStack = [];
    }

    executeCommand(command) {
        command.execute();
        this.undoStack.push(command);
        this.redoStack = []; // Clear redo stack when new action is performed
    }

    undo() {
        if (this.undoStack.length === 0) return false;

        const command = this.undoStack.pop();
        command.undo();
        this.redoStack.push(command);
        return true;
    }

    redo() {
        if (this.redoStack.length === 0) return false;

        const command = this.redoStack.pop();
        command.execute();
        this.undoStack.push(command);
        return true;
    }

    canUndo() {
        return this.undoStack.length > 0;
    }

    canRedo() {
        return this.redoStack.length > 0;
    }
}

// Command for adding a point
class AddPointCommand {
    constructor(geometryManager, gridX, gridY, letter) {
        this.geometryManager = geometryManager;
        this.gridX = gridX;
        this.gridY = gridY;
        this.letter = letter;
        this.point = null;
    }

    execute() {
        this.point = this.geometryManager.addPoint(this.gridX, this.gridY, this.letter);
    }

    undo() {
        this.geometryManager.removePoint(this.point);
    }
}

// Command for adding a circle
class AddCircleCommand {
    constructor(geometryManager, centerGridX, centerGridY, radiusCm) {
        this.geometryManager = geometryManager;
        this.centerGridX = centerGridX;
        this.centerGridY = centerGridY;
        this.radiusCm = radiusCm;
        this.circle = null;
    }

    execute() {
        this.circle = this.geometryManager.addCircle(this.centerGridX, this.centerGridY, this.radiusCm);
    }

    undo() {
        this.geometryManager.removeCircle(this.circle);
    }
}

// Command for adding a line
class AddLineCommand {
    constructor(geometryManager, pointGridX, pointGridY, angleDegrees) {
        this.geometryManager = geometryManager;
        this.pointGridX = pointGridX;
        this.pointGridY = pointGridY;
        this.angleDegrees = angleDegrees;
        this.line = null;
    }

    execute() {
        this.line = this.geometryManager.addLine(this.pointGridX, this.pointGridY, this.angleDegrees);
    }

    undo() {
        this.geometryManager.removeLine(this.line);
    }
}
