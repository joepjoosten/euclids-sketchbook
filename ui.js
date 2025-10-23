class UIManager {
    constructor(historyManager) {
        this.historyManager = historyManager;
        this.buttonSize = 40;
        this.buttonPadding = 10;
        this.buttons = [];

        // History list settings
        this.historyListX = this.buttonPadding;
        this.historyListY = this.buttonPadding + this.buttonSize + 10;
        this.historyListWidth = 250;
        this.historyItemHeight = 32;
        this.maxVisibleItems = 8;
        this.trashIconSize = 16;
        this.hoveredTrashIndex = null;
        this.hoveredTrashIsUndo = true;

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

        // Draw buttons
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

        // Draw history list
        this.drawHistoryList();

        pop();
    }

    drawHistoryList() {
        const undoStack = this.historyManager.undoStack;
        const redoStack = this.historyManager.redoStack;

        if (undoStack.length === 0 && redoStack.length === 0) {
            return; // Nothing to show
        }

        // Reset hover state
        this.hoveredTrashIndex = null;

        // Combine stacks for display (undo stack reversed + redo stack)
        const allActions = [...undoStack].reverse();
        const currentIndex = undoStack.length - 1;

        // Calculate how many items to show
        const totalItems = Math.min(allActions.length + redoStack.length, this.maxVisibleItems);
        const listHeight = totalItems * this.historyItemHeight + 10;

        // Draw background panel
        fill(255, 255, 255, 245);
        stroke(150);
        strokeWeight(1);
        rect(this.historyListX, this.historyListY, this.historyListWidth, listHeight, 5);

        // Draw items
        let y = this.historyListY + 5;
        let itemIndex = 0;

        // Draw undo stack items (most recent first)
        for (let i = 0; i < Math.min(allActions.length, this.maxVisibleItems); i++) {
            const command = allActions[i];
            const desc = command.getDescription();
            const isCurrentAction = i === 0;

            this.drawHistoryItem(desc.icon, desc.text, y, isCurrentAction, false, i, true);
            y += this.historyItemHeight;
            itemIndex++;

            if (itemIndex >= this.maxVisibleItems) break;
        }

        // Draw redo stack items (greyed out)
        for (let i = redoStack.length - 1; i >= 0 && itemIndex < this.maxVisibleItems; i--) {
            const command = redoStack[i];
            const desc = command.getDescription();
            const redoIndex = redoStack.length - 1 - i;

            this.drawHistoryItem(desc.icon, desc.text, y, false, true, redoIndex, false);
            y += this.historyItemHeight;
            itemIndex++;
        }
    }

    drawHistoryItem(icon, description, y, isCurrent, isUndone, stackIndex, isUndoStack) {
        const itemY = y;
        const itemHeight = this.historyItemHeight;
        const padding = 8;

        // Highlight current action
        if (isCurrent) {
            fill(230, 240, 255);
            noStroke();
            rect(this.historyListX + 5, itemY, this.historyListWidth - 10, itemHeight - 4, 3);
        }

        // Draw icon
        fill(isUndone ? 180 : 80);
        noStroke();
        textAlign(LEFT, CENTER);
        textSize(16);
        text(icon, this.historyListX + padding + 5, itemY + itemHeight / 2);

        // Draw description text
        fill(isUndone ? 160 : 50);
        textSize(12);
        text(description, this.historyListX + padding + 25, itemY + itemHeight / 2);

        // Draw trashcan icon on the right
        const trashX = this.historyListX + this.historyListWidth - padding - this.trashIconSize - 5;
        const trashY = itemY + (itemHeight - this.trashIconSize) / 2;
        const isHovering = this.isHoveringTrash(trashX, trashY);

        if (isHovering) {
            this.hoveredTrashIndex = stackIndex;
            this.hoveredTrashIsUndo = isUndoStack;
        }

        // Draw trash icon (🗑) - just the icon, no background or border
        fill(isHovering ? 200 : (isUndone ? 180 : 150));
        noStroke();
        textAlign(CENTER, CENTER);
        textSize(12);
        text('🗑', trashX + this.trashIconSize / 2, trashY + this.trashIconSize / 2);
    }

    isHoveringTrash(trashX, trashY) {
        return mouseX >= trashX &&
               mouseX <= trashX + this.trashIconSize &&
               mouseY >= trashY &&
               mouseY <= trashY + this.trashIconSize;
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
        // Check if clicking on a trashcan icon
        if (this.hoveredTrashIndex !== null) {
            return {
                action: 'removeHistoryItem',
                index: this.hoveredTrashIndex,
                isUndoStack: this.hoveredTrashIsUndo
            };
        }

        // Check regular buttons
        for (let button of this.buttons) {
            if (this.isHoveringButton(button) && button.enabled()) {
                return button.action;
            }
        }
        return null;
    }
}
