// Mod de Cell Machine para Sandboxels

function pushLine(x, y, dx, dy) {
    let targetX = x + dx;
    let targetY = y + dy;
    if (isEmpty(targetX, targetY)) {
        return true;
    }
    if (!outOfBounds(targetX, targetY)) {
        let targetPixel = pixelMap[targetX][targetY];
        if (!targetPixel) return true;
        
        // Si choca con Trash, desaparece el bloque empujado
        if (targetPixel.element === "cm_trash") {
            return "trash";
        }
        // Si choca con Enemy, se destruyen ambos
        if (targetPixel.element === "cm_enemy") {
            deletePixel(targetX, targetY);
            return "enemy";
        }
        // Reglas de movimiento según el tipo de celda
        let canPush = false;
        if (targetPixel.element === "cm_push" || targetPixel.element === "cm_mover" || targetPixel.element === "cm_generator") {
            canPush = true;
        } else if (targetPixel.element === "cm_slide" && dy === 0) {
            canPush = true;
        }
        
        if (canPush) {
            let res = pushLine(targetX, targetY, dx, dy);
            if (res === true) {
                movePixel(targetPixel, targetX + dx, targetY + dy);
                return true;
            } else if (res === "trash") {
                deletePixel(targetX, targetY);
                return true;
            } else if (res === "enemy") {
                deletePixel(targetX, targetY);
                return true;
            }
        }
    }
    return false;
}

elements.cm_mover = {
    color: "#3b82f6",
    behavior: behaviors.WALL,
    category: "Cell Machine",
    state: "solid",
    tick: function(pixel) {
        if (pixel.movedTick === pixelTicks) return;
        pixel.movedTick = pixelTicks;
        let res = pushLine(pixel.x, pixel.y, 1, 0);
        if (res === true) {
            movePixel(pixel, pixel.x + 1, pixel.y);
        } else if (res === "trash" || res === "enemy") {
            deletePixel(pixel.x, pixel.y);
        }
    }
};

elements.cm_generator = {
    color: "#22c55e",
    behavior: behaviors.WALL,
    category: "Cell Machine",
    state: "solid",
    tick: function(pixel) {
        let sourceX = pixel.x - 1;
        let sourceY = pixel.y;
        if (!isEmpty(sourceX, sourceY) && !outOfBounds(sourceX, sourceY)) {
            let sourcePixel = pixelMap[sourceX][sourceY];
            if (sourcePixel && sourcePixel.element !== "cm_wall") {
                let res = pushLine(pixel.x, pixel.y, 1, 0);
                if (res === true) {
                    createPixel(sourcePixel.element, pixel.x + 1, pixel.y);
                }
            }
        }
    }
};

elements.cm_push = {
    color: "#eab308",
    behavior: behaviors.WALL,
    category: "Cell Machine",
    state: "solid"
};

elements.cm_slide = {
    color: "#f97316",
    behavior: behaviors.WALL,
    category: "Cell Machine",
    state: "solid"
};

elements.cm_wall = {
    color: "#64748b",
    behavior: behaviors.WALL,
    category: "Cell Machine",
    state: "solid"
};

elements.cm_enemy = {
    color: "#ef4444",
    behavior: behaviors.WALL,
    category: "Cell Machine",
    state: "solid"
};

elements.cm_trash = {
    color: "#a855f7",
    behavior: behaviors.WALL,
    category: "Cell Machine",
    state: "solid"
};
