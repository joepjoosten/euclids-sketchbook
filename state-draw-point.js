// State for drawing a point (selecting letter)
class DrawPointState extends State {
    constructor(context, gridX, gridY) {
        super(context);
        this.gridX = gridX;
        this.gridY = gridY;
    }

    enter() {
        // Show letter selection menu
        this.context.popupMenu.showLetterSelection(this.gridX, this.gridY);
    }

    draw() {
        // Show hover indicator for the target point
        const targetPos = this.context.popupMenu.getTargetPosition();
        push();
        fill(0, 150, 255, 100);
        noStroke();
        circle(targetPos.x, targetPos.y, 12);
        pop();
        cursor(ARROW);
    }

    mousePressed(event) {
        // Close menu if clicking outside
        if (this.context.popupMenu.isVisible) {
            if (!this.context.popupMenu.isHovering()) {
                this.context.popupMenu.hide();
                return new IdleState(this.context);
            }
        }
    }

    mouseClicked(event) {
        if (event.button === 2) {
            this.context.popupMenu.hide();
            return new IdleState(this.context);
        }

        if (this.context.popupMenu.isVisible) {
            const result = this.context.popupMenu.handleClick();
            if (result && result.action === 'selectLetter') {
                const command = new AddPointCommand(
                    this.context.geometryManager,
                    this.gridX,
                    this.gridY,
                    result.data
                );
                this.context.historyManager.executeCommand(command);
                return new IdleState(this.context);
            }
        }

        return null;
    }
}
