// Application context that holds shared state and manages state transitions
class AppContext {
    constructor() {
        this.grid = null;
        this.popupMenu = null;
        this.geometryManager = null;
        this.historyManager = null;
        this.uiManager = null;
        this.isNearGrid = false;
        this.currentState = null;
    }

    setState(newState) {
        if (this.currentState) {
            this.currentState.exit();
        }
        this.currentState = newState;
        if (this.currentState) {
            this.currentState.enter();
        }
    }

    update() {
        if (this.currentState) {
            this.currentState.update();

            // Check if state wants to transition
            const nextState = this.currentState.getNextState();
            if (nextState) {
                this.setState(nextState);
            }
        }
    }

    draw() {
        if (this.currentState) {
            this.currentState.draw();
        }
    }

    mousePressed(event) {
        if (this.currentState) {
            const nextState = this.currentState.mousePressed(event);
            if (nextState) {
                this.setState(nextState);
            }
        }
    }

    mouseReleased(event) {
        if (this.currentState) {
            const nextState = this.currentState.mouseReleased(event);
            if (nextState) {
                this.setState(nextState);
            }
        }
    }

    mouseClicked(event) {
        if (this.currentState) {
            const nextState = this.currentState.mouseClicked(event);
            if (nextState) {
                this.setState(nextState);
            }
        }
    }

    handleUIAction(action) {
        if (action === 'undo') {
            this.historyManager.undo();
        } else if (action === 'redo') {
            this.historyManager.redo();
        } else if (action && action.action === 'removeHistoryItem') {
            if (action.isUndoStack) {
                this.historyManager.removeFromUndoStack(action.index);
            } else {
                this.historyManager.removeFromRedoStack(action.index);
            }
        }
    }

    handleMenuAction(result) {
        if (result.action === 'addPoint') {
            this.setState(new DrawPointState(this, result.gridX, result.gridY));
        } else if (result.action === 'drawCircle') {
            this.setState(new DrawCircleState(this, result.gridX, result.gridY));
        } else if (result.action === 'drawLine') {
            this.setState(new DrawLineState(this, result.gridX, result.gridY));
        } else if (result.action === 'drawLineSegment') {
            this.setState(new DrawLineSegmentState(this, result.gridX, result.gridY));
        }
    }
}
