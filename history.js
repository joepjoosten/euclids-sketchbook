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

    // Remove a specific command from the undo stack by index (0 = most recent)
    // Moves only the target item to redo stack, keeping other items in place
    removeFromUndoStack(index) {
        if (index < 0 || index >= this.undoStack.length) return false;

        // Get the actual index in the array (reverse of display index)
        const actualIndex = this.undoStack.length - 1 - index;

        // Get all commands that need to be temporarily undone (from actualIndex to end)
        const commandsToReapply = [];
        for (let i = this.undoStack.length - 1; i > actualIndex; i--) {
            commandsToReapply.push(this.undoStack[i]);
        }

        // Undo commands from most recent down to the target (including target)
        for (let i = 0; i < commandsToReapply.length; i++) {
            commandsToReapply[i].undo();
        }

        // Undo the target command
        const targetCommand = this.undoStack[actualIndex];
        targetCommand.undo();

        // Remove target from undo stack and add to redo stack
        this.undoStack.splice(actualIndex, 1);
        this.redoStack.push(targetCommand);

        // Re-execute the commands that were temporarily undone
        for (let i = commandsToReapply.length - 1; i >= 0; i--) {
            commandsToReapply[i].execute();
        }

        return true;
    }

    // Remove a specific command from the redo stack by index (0 = next to redo)
    removeFromRedoStack(index) {
        if (index < 0 || index >= this.redoStack.length) return false;

        // Simply remove from redo stack - no execution needed
        this.redoStack.splice(this.redoStack.length - 1 - index, 1);
        return true;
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
        // Add the point and mark the letter as used
        this.point = this.geometryManager.addPoint(this.gridX, this.gridY, this.letter);
    }

    undo() {
        // Remove the point and free up the letter
        this.geometryManager.removePoint(this.point);
    }

    getDescription() {
        return {
            icon: '●',
            text: `Add point ${this.letter || ''}`,
            type: 'point'
        };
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

    getDescription() {
        return {
            icon: '◯',
            text: `Draw circle (r=${this.radiusCm.toFixed(1)}cm)`,
            type: 'circle'
        };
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

    getDescription() {
        return {
            icon: '∞',
            text: `Draw line (${this.angleDegrees.toFixed(0)}°)`,
            type: 'line'
        };
    }
}

// Command for adding a line segment
class AddLineSegmentCommand {
    constructor(geometryManager, point1GridX, point1GridY, point2GridX, point2GridY) {
        this.geometryManager = geometryManager;
        this.point1GridX = point1GridX;
        this.point1GridY = point1GridY;
        this.point2GridX = point2GridX;
        this.point2GridY = point2GridY;
        this.segment = null;
    }

    execute() {
        this.segment = this.geometryManager.addLineSegment(
            this.point1GridX,
            this.point1GridY,
            this.point2GridX,
            this.point2GridY
        );
    }

    undo() {
        this.geometryManager.removeLineSegment(this.segment);
    }

    getDescription() {
        return {
            icon: '─',
            text: 'Draw line segment',
            type: 'segment'
        };
    }
}
