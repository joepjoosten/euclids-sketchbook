class UIManager {
    constructor(historyManager) {
        this.historyManager = historyManager;
        this.buttonSize = 40;
        this.buttonPadding = 10;
        this.buttons = [];

        // Create undo button
        this.buttons.push({
            x: this.buttonPadding,
            y: this.buttonPadding,
            width: this.buttonSize,
            height: this.buttonSize,
            label: '↶',
            action: 'undo',
            enabled: () => this.historyManager.canUndo()
        });

        // Create redo button
        this.buttons.push({
            x: this.buttonPadding + this.buttonSize + 5,
            y: this.buttonPadding,
            width: this.buttonSize,
            height: this.buttonSize,
            label: '↷',
            action: 'redo',
            enabled: () => this.historyManager.canRedo()
        });
    }

    draw() {
        push();

        for (let button of this.buttons) {
            const enabled = button.enabled();

            // Draw button background
            if (this.isHoveringButton(button) && enabled) {
                fill(220);
            } else {
                fill(enabled ? 255 : 240);
            }
            stroke(enabled ? 150 : 200);
            strokeWeight(1);
            rect(button.x, button.y, button.width, button.height, 5);

            // Draw button label
            fill(enabled ? 50 : 180);
            noStroke();
            textAlign(CENTER, CENTER);
            textSize(24);
            text(button.label, button.x + button.width / 2, button.y + button.height / 2);
        }

        pop();
    }

    isHoveringButton(button) {
        return mouseX >= button.x &&
               mouseX <= button.x + button.width &&
               mouseY >= button.y &&
               mouseY <= button.y + button.height;
    }

    isHoveringAnyButton() {
        for (let button of this.buttons) {
            if (this.isHoveringButton(button)) {
                return true;
            }
        }
        return false;
    }

    handleClick() {
        for (let button of this.buttons) {
            if (this.isHoveringButton(button) && button.enabled()) {
                return button.action;
            }
        }
        return null;
    }
}
