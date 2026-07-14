/**
 * Data layout structure:
 * +00: (type)
 * +04: first:  side
 * +07: second: side
 * +10: first:  direction
 * +12: second: direction
 * +14: (empty)
 * +15: (taken)
 * * for side:
 * 0: nothing, 1: front, 2: right, 3: left, 4: front-right, 5: front-left, 6: left-right, 7: all
 */

function getSide(data: number, direction: number): number {
    const dir1 = (data >> 10) & 0x3;
    const dir2 = (data >> 12) & 0x3;
    const side1 = (data >> 4) & 0x7;
    const side2 = (data >> 7) & 0x7;

    if (side1 !== 0 && dir1 === direction) return side1;
    if (side2 !== 0 && dir2 === direction) return side2;
    return 0;
}

function setSide(data: number, direction: number, value: number): number {
    const dir1 = (data >> 10) & 0x3;
    const dir2 = (data >> 12) & 0x3;
    let side1 = (data >> 4) & 0x7;
    let side2 = (data >> 7) & 0x7;

    // If direction already exists in slot 1
    if (side1 !== 0 && dir1 === direction) {
        data &= ~(0x7 << 4);
        data |= (value & 0x7) << 4;
        return data;
    }
    // If direction already exists in slot 2
    if (side2 !== 0 && dir2 === direction) {
        data &= ~(0x7 << 7);
        data |= (value & 0x7) << 7;
        return data;
    }
    // If slot 1 is free
    if (side1 === 0) {
        data &= ~(0x7 << 4);
        data &= ~(0x3 << 10);
        data |= (value & 0x7) << 4;
        data |= (direction & 0x3) << 10;
        return data;
    }
    // If slot 2 is free
    if (side2 === 0) {
        data &= ~(0x7 << 7);
        data &= ~(0x3 << 12);
        data |= (value & 0x7) << 7;
        data |= (direction & 0x3) << 12;
        return data;
    }
    return 0; // No free slots
}

// 0: RIGHT (from left to right), 1: UP (from down to up), 2: LEFT (from right to left), 3: DOWN (from up to down)
const DIRECTIONS = [0, 1, 2, 3];

interface RenderableLane {
    fromDir: number;
    subType: 'front' | 'right' | 'left';
    path2D: Path2D;   // Chemin de la ligne pour dessin et détection de clic
    arrow2D: Path2D;  // Chemin du polygone de la flèche
}

export class TurnSelector {
    parent: HTMLElement;
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private errorDiv: HTMLElement;
    private callback: ((data: number | null) => void) | null = null;
    
    private currentData = 0;
    private lanes: RenderableLane[] = [];
    private size = 320;

    // Current toggled state per entry direction and lane type
    // structure: state[fromDir][subType] = boolean
    private state: Record<number, { front: boolean; right: boolean; left: boolean }> = {};

    constructor(parent: HTMLElement) {
        this.parent = parent;
        this.canvas = parent.querySelector("#ts-canvas") as HTMLCanvasElement;
        this.ctx = this.canvas.getContext("2d")!;
        this.errorDiv = parent.querySelector("#ts-error-msg") as HTMLElement;
        this.size = this.canvas.width;

        parent.addEventListener("contextmenu", (e) => e.preventDefault());
        this.parent.querySelector("#ts-ok")!.addEventListener("click", () => this.confirm());
        this.parent.querySelector("#ts-cancel")!.addEventListener("click", () => this.cancel());
        this.canvas.addEventListener("click", (e) => this.handleCanvasClick(e));

        this.initLaneDefinitions();
    }

    private initLaneDefinitions() {
        this.lanes = [];
        const s = this.size;

        // On définit la rotation pour chaque direction d'entrée
        // 1: Bas (pas de rotation)
        // 0: Gauche (rotation 90° horaire)
        // 3: Haut (rotation 180°)
        // 2: Droite (rotation 270° horaire)
        const DIRS = [
            { dir: 1, rot: 0 },
            { dir: 0, rot: Math.PI / 2 },
            { dir: 3, rot: Math.PI },
            { dir: 2, rot: -Math.PI / 2 }
        ];

        for (const { dir, rot } of DIRS) {
            // Fonction utilitaire pour appliquer la rotation aux coordonnées (autour du centre 0.5, 0.5)
            const tr = (x: number, y: number) => {
                const nx = x - 0.5;
                const ny = y - 0.5;
                return {
                    x: (nx * Math.cos(rot) - ny * Math.sin(rot) + 0.5) * s,
                    y: (nx * Math.sin(rot) + ny * Math.cos(rot) + 0.5) * s
                };
            };
            
            // Applique la rotation aux angles
            const tra = (angle: number) => angle + rot;

            // Construit un chemin et sa flèche
            const build = (
                subType: 'front' | 'right' | 'left',
                buildPath: (p: Path2D) => void,
                arrowTip: { x: number, y: number },
                arrowAngle: number
            ) => {
                const path = new Path2D();
                buildPath(path);

                const arrow = new Path2D();
                const tip = tr(arrowTip.x, arrowTip.y);
                const ang = tra(arrowAngle);
                
                // Dimensions de la flèche proportionnelles au canvas
                const L = s * 0.05; // Longueur
                const W = s * 0.03; // Demi-largeur

                arrow.moveTo(tip.x, tip.y);
                arrow.lineTo(tip.x - L * Math.cos(ang) + W * Math.sin(ang), tip.y - L * Math.sin(ang) - W * Math.cos(ang));
                arrow.lineTo(tip.x - L * Math.cos(ang) - W * Math.sin(ang), tip.y - L * Math.sin(ang) + W * Math.cos(ang));
                arrow.closePath();

                this.lanes.push({ fromDir: dir, subType, path2D: path, arrow2D: arrow });
            };

            // --- TOUT DROIT ---
            build('front', (p) => {
                const start = tr(0.6, 1);
                const end = tr(0.6, 0);
                p.moveTo(start.x, start.y);
                p.lineTo(end.x, end.y);
            }, { x: 0.6, y: 0 }, -Math.PI / 2); // pointe vers le HAUT (-90°)

            // --- TOURNER A DROITE ---
            build('right', (p) => {
                const p1 = tr(0.6, 1);
                const p2 = tr(0.6, 0.8);
                const c = tr(0.8, 0.8);
                const p4 = tr(1, 0.6);
                p.moveTo(p1.x, p1.y);
                p.lineTo(p2.x, p2.y);
                p.arc(c.x, c.y, 0.2 * s, tra(Math.PI), tra(1.5 * Math.PI), false);
                p.lineTo(p4.x, p4.y);
            }, { x: 1, y: 0.6 }, 0); // pointe vers la DROITE (0°)

            // --- TOURNER A GAUCHE ---
            build('left', (p) => {
                const p1 = tr(0.6, 1);
                const p2 = tr(0.6, 0.6);
                const c = tr(0.4, 0.6);
                const p4 = tr(0, 0.4);
                p.moveTo(p1.x, p1.y);
                p.lineTo(p2.x, p2.y);
                p.arc(c.x, c.y, 0.2 * s, tra(0), tra(-Math.PI / 2), true);
                p.lineTo(p4.x, p4.y);
            }, { x: 0, y: 0.4 }, Math.PI); // pointe vers la GAUCHE (180°)
        }
    }

    public take(data: number, callback: (data: number | null) => void): void {
        this.currentData = data;
        this.callback = callback;
        this.parent.classList.remove("hidden");
        this.errorDiv.textContent = "";

        for (const d of DIRECTIONS) {
            const sideVal = getSide(data, d);
            this.state[d] = {
                front: sideVal === 1 || sideVal === 4 || sideVal === 5 || sideVal === 7,
                right: sideVal === 2 || sideVal === 4 || sideVal === 6 || sideVal === 7,
                left:  sideVal === 3 || sideVal === 5 || sideVal === 6 || sideVal === 7,
            };
        }
        this.draw();
    }

    private draw(): void {
        this.ctx.clearRect(0, 0, this.size, this.size);
        
        // Dessin des bords décoratifs de l'intersection
        this.ctx.strokeStyle = '#2d2d35';
        this.ctx.lineWidth = 2;
        const c1 = this.size * 0.2; // Limite intérieure
        const c2 = this.size * 0.8; // Limite extérieure

        this.ctx.beginPath();
        // Coin Haut Gauche
        this.ctx.moveTo(c1, 0); this.ctx.lineTo(c1, c1); this.ctx.lineTo(0, c1);
        // Coin Bas Gauche
        this.ctx.moveTo(0, c2); this.ctx.lineTo(c1, c2); this.ctx.lineTo(c1, this.size);
        // Coin Bas Droite
        this.ctx.moveTo(c2, this.size); this.ctx.lineTo(c2, c2); this.ctx.lineTo(this.size, c2);
        // Coin Haut Droite
        this.ctx.moveTo(this.size, c1); this.ctx.lineTo(c2, c1); this.ctx.lineTo(c2, 0);
        this.ctx.stroke();

        // Dessin de chaque direction
        this.ctx.lineJoin = 'round';
        this.ctx.lineCap = 'round';

        for (const lane of this.lanes) {
            const isActive = this.state[lane.fromDir]?.[lane.subType];
            this.ctx.strokeStyle = isActive ? '#ff0044' : '#ffffff';
            this.ctx.fillStyle = isActive ? '#ff0044' : '#ffffff';
            this.ctx.lineWidth = isActive ? 5 : 2;

            this.ctx.stroke(lane.path2D);
            this.ctx.fill(lane.arrow2D);
        }
    }

    private handleCanvasClick(e: MouseEvent): void {
        const rect = this.canvas.getBoundingClientRect();
        // Calcul pour gérer les cas où le CSS modifie la taille du canvas
        const scaleX = this.canvas.width / rect.width;
        const scaleY = this.canvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;

        let clickedLane: RenderableLane | null = null;
        
        // Largeur fictive pour la tolérance du clic
        this.ctx.lineWidth = 16; 

        for (const lane of this.lanes) {
            // isPointInStroke vérifie intelligemment les arcs et les lignes pour nous !
            if (this.ctx.isPointInStroke(lane.path2D, x, y) || this.ctx.isPointInPath(lane.arrow2D, x, y)) {
                clickedLane = lane;
                break;
            }
        }

        if (clickedLane) {
            this.errorDiv.textContent = "";
            const dir = clickedLane.fromDir;
            const sub = clickedLane.subType;
            const currentVal = this.state[dir][sub];

            if (!currentVal) {
                const activeOrigins = DIRECTIONS.filter(d => this.state[d].front || this.state[d].right || this.state[d].left);
                if (activeOrigins.length >= 2 && !activeOrigins.includes(dir)) {
                    this.errorDiv.textContent = "Maximum of 2 entry directions allowed!";
                    return;
                }
            }

            this.state[dir][sub] = !currentVal;
            this.draw();
        }
    }

    private bitsToValue(front: boolean, right: boolean, left: boolean): number {
        if (front && right && left) return 7;
        if (right && left)          return 6;
        if (front && left)          return 5;
        if (front && right)         return 4;
        if (left)                   return 3;
        if (right)                  return 2;
        if (front)                  return 1;
        return 0;
    }

    private confirm(): void {
        let data = 0; 
        const activeDirs = DIRECTIONS.filter(d => this.state[d].front || this.state[d].right || this.state[d].left);

        if (activeDirs[0] !== undefined) {
            const val = this.bitsToValue(this.state[activeDirs[0]].front, this.state[activeDirs[0]].right, this.state[activeDirs[0]].left);
            data = setSide(data, activeDirs[0], val);
        }
        if (activeDirs[1] !== undefined) {
            const val = this.bitsToValue(this.state[activeDirs[1]].front, this.state[activeDirs[1]].right, this.state[activeDirs[1]].left);
            data = setSide(data, activeDirs[1], val);
        }

        this.close(data);
    }

    private cancel(): void {
        this.close(null);
    }

    private close(result: number | null): void {
        this.parent.classList.add("hidden");
        if (this.callback) {
            this.callback(result);
            this.callback = null;
        }
    }
}

export const turnSelector = new TurnSelector(document.getElementById("turnSelector")!);
