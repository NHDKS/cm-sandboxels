// Mod de Cell Machine para Sandboxels v2 (Direcciones + Rotadores)

const DIRS = [
    { dx: 1, dy: 0 },  // 0: Derecha (R)
    { dx: 0, dy: 1 },  // 1: Abajo (D)
    { dx: -1, dy: 0 }, // 2: Izquierda (L)
    { dx: 0, dy: -1 }  // 3: Arriba (U)
];

const MOVER_NAMES = ["cm_mover_r", "cm_mover_d", "cm_mover_l", "cm_mover_u"];
const GEN_NAMES = ["cm_gen_r", "cm_gen_d", "cm_gen_l", "cm_gen_u"];

function isDirectionalCell(el) {
    return MOVER_NAMES.includes(el) || GEN_NAMES.includes(el);
}

function rotateCell(pixel, step) {
    if (!pixel) return;
    let mIdx = MOVER_NAMES.indexOf(pixel.element);
    if (mIdx !== -1) {
        let newIdx = (mIdx + step + 4) % 4;
        changePixel(pixel, MOVER_NAMES[newIdx]);
        return;
    }
    let gIdx = GEN_NAMES.indexOf(pixel.element);
    if (gIdx !== -1) {
        let newIdx = (gIdx + step + 4) % 4;
        changePixel(pixel, GEN_NAMES[newIdx]);
    }
}

function pushLine(x, y, dx, dy) {
    let targetX = x + dx;
    let targetY = y + dy;
    if (isEmpty(targetX, targetY)) return true;
    if (!outOfBounds(targetX, targetY)) {
        let targetPixel = pixelMap[targetX][targetY];
        if (!targetPixel) return true;
        
        if (targetPixel.element === "cm_trash") return "trash";
        if (targetPixel.element === "cm_enemy") {
            deletePixel(targetX, targetY);
            return "enemy";
        }
        
        let el = targetPixel.element;
        let canPush = (
            el === "cm_push" ||
            isDirectionalCell(el) ||
            el.startsWith("cm_rot_") ||
            (el === "cm_slide" && dy === 0)
        );
        
        if (canPush) {
            let res = pushLine(targetX, targetY, dx, dy);
            if (res === true) {
                movePixel(targetPixel, targetX + dx, targetY + dy);
                return true;
            } else if (res === "trash" || res === "enemy") {
                deletePixel(targetX, targetY);
                return true;
            }
        }
    }
    return false;
}

// Crear los 4 Movers
const MOVER_COLORS = ["#3b82f6", "#2563eb", "#1d4ed8", "#60a5fa"];
MOVER_NAMES.forEach((name, idx) => {
    elements[name] = {
        color: MOVER_COLORS[idx],
        behavior: behaviors.WALL,
        category: "machines",
        state: "solid",
        tick: function(pixel) {
            if (pixel.movedTick === pixelTicks) return;
            pixel.movedTick = pixelTicks;
            let dir = DIRS[idx];
            let res = pushLine(pixel.x, pixel.y, dir.dx, dir.dy);
            if (res === true) movePixel(pixel, pixel.x + dir.dx, pixel.y + dir.dy);
            else if (res === "trash" || res === "enemy") deletePixel(pixel.x, pixel.y);
        }
    };
});

// Crear los 4 Generators
const GEN_COLORS = ["#22c55e", "#16a34a", "#15803d", "#4ade80"];
GEN_NAMES.forEach((name, idx) => {
    elements[name] = {
        color: GEN_COLORS[idx],
        behavior: behaviors.WALL,
        category: "machines",
        state: "solid",
        tick: function(pixel) {
            if (pixel.genTick === pixelTicks) return;
            pixel.genTick = pixelTicks;
            let dir = DIRS[idx];
            let sourceX = pixel.x - dir.dx;
            let sourceY = pixel.y - dir.dy;
            if (!isEmpty(sourceX, sourceY) && !outOfBounds(sourceX, sourceY)) {
                let sourcePixel = pixelMap[sourceX][sourceY];
                if (sourcePixel && sourcePixel.element !== "cm_wall") {
                    let res = pushLine(pixel.x, pixel.y, dir.dx, dir.dy);
                    if (res === true) {
                        createPixel(sourcePixel.element, pixel.x + dir.dx, pixel.y + dir.dy);
                        let created = pixelMap[pixel.x + dir.dx][pixel.y + dir.dy];
                        if (created) {
                            created.movedTick = pixelTicks;
                            created.genTick = pixelTicks;
                        }
                    }
                }
            }
        }
    };
});

// Función auxiliar para los rotadores
function applyRotation(pixel, getStep) {
    if (pixel.rotTick === pixelTicks) return;
    pixel.rotTick = pixelTicks;
    DIRS.forEach(d => {
        let nx = pixel.x + d.dx;
        let ny = pixel.y + d.dy;
        if (!outOfBounds(nx, ny) && !isEmpty(nx, ny)) {
            let neighbor = pixelMap[nx][ny];
            if (neighbor && isDirectionalCell(neighbor.element)) {
                rotateCell(neighbor, getStep());
            }
        }
    });
}

// Los 4 Rotadores
elements.cm_rot_cw = {
    color: "#06b6d4",
    behavior: behaviors.WALL,
    category: "machines",
    state: "solid",
    tick: function(pixel) { applyRotation(pixel, () => 1); }
};

elements.cm_rot_ccw = {
    color: "#0d9488",
    behavior: behaviors.WALL,
    category: "machines",
    state: "solid",
    tick: function(pixel) { applyRotation(pixel, () => -1); }
};

elements.cm_rot_180 = {
    color: "#ec4899",
    behavior: behaviors.WALL,
    category: "machines",
    state: "solid",
    tick: function(pixel) { applyRotation(pixel, () => 2); }
};

elements.cm_rot_rand = {
    color: "#c084fc",
    behavior: behaviors.WALL,
    category: "machines",
    state: "solid",
    tick: function(pixel) { applyRotation(pixel, () => Math.floor(Math.random() * 4)); }
};

// Bloques base
elements.cm_push = { color: "#eab308", behavior: behaviors.WALL, category: "machines", state: "solid" };
elements.cm_slide = { color: "#f97316", behavior: behaviors.WALL, category: "machines", state: "solid" };
elements.cm_wall = { color: "#64748b", behavior: behaviors.WALL, category: "machines", state: "solid" };
elements.cm_enemy = { color: "#ef4444", behavior: behaviors.WALL, category: "machines", state: "solid" };
elements.cm_trash = { color: "#9333ea", behavior: behaviors.WALL, category: "machines", state: "solid" };
