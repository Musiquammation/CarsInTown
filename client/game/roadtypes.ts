import { ImageLoader } from "../handler/ImageLoader";
import { CarColor } from "./CarColor";
import { Direction } from "./Direction"
import { Game } from "./Game";
import { road_t } from "./road_t"
import { roadfn } from "./roadfn";


export enum RoadType {
	/**
	 * +00: (type)
	 * +04: unbreakable
	 * +05: (empty)
	 * +15: (taken)
	 */
	VOID,

	/**
	 * +00: (type)
	 * +04: right?
	 * +05: up?
	 * +06: left?
	 * +07: down?
	 * +08: weight [in range 0-125]
	 * +15: (taken)
	 */
	ROAD,

	/**
	 * +00: (type)
	 * +04: color
	 * +07: symbol
	 * +12: spawner?
	 * +13: (empty)
	 * +15: (taken)
	 */
	TARGET,

	/**
	 * +00: (type)
	 * +04: first:  side
	 * +07: second: side
	 * +10: first:  direction
	 * +12: second: direction
	 * +14: (empty)
	 * +15: (taken)
	 * 
	 * 
	 * for side:
	 *   0: nothing
	 *   1: front
	 *   2: right
	 *   3: left
	 *   4: front-right
	 *   5: front-left
	 *   6: left-right
	 *   7: all
	 */
	DIRECTION,

	/**
	 * +00: (type)
	 * +04: (empty)
	 * +06: direction
	 * +08: (empty)
	 * +15: (taken)
	 */
	YIELD,

	/**
	 * +00: (type)
	 * +04: bits
	 * +12: direction
	 * +14: (empty)
	 * +15: (taken)
	 */
	LIGHT,
}



function drawDirection(
	ctx: CanvasRenderingContext2D,
	road: road_t,
	drawImage: any
) {
	const side0 = (road >> 4) & 0x7;
	const side1 = (road >> 7) & 0x7;
	const dir0 = (road >> 10) & 0x3;
	const dir1 = (road >> 12) & 0x3;


	if (side0 === 0 && side1 === 0) {
		// No direction
		ctx.fillStyle = "#ddd";
		ctx.fillRect(0, 0, 1, 1);
		return;
	}

	let uniqueSide = -1;
	let uniqueDir = -1;
	if (side0 === 0 && side1 !== 0) {
		uniqueSide = side1;
		uniqueDir = dir1;
	} else if (side0 !== 0 && side1 === 0) {
		uniqueSide = side0;
		uniqueDir = dir0;
	}


	// Draw both sides
	if (uniqueSide < 0) {
		/// TODO: draw both sides
		drawImage(null, 0);
		return;
	}

	// Draw unique side
	const angle = Math.PI/2 * uniqueDir;
	switch (uniqueSide) {
		case 1: // front
			drawImage('turn_front', angle);
			break;
			
		case 2: // right
			drawImage('turn_turn', angle, {x: false, y: false});
			break;

		case 3: // left
			drawImage('turn_turn', angle, {x: false, y: true});
			break;

		case 4: // front-right
			drawImage('turn_both', angle, {x: false, y: false});
			break;

		case 5: // front-left
			drawImage('turn_both', angle, {x: false, y: true});
			break;

		case 6: // left-right
			drawImage('turn_split', angle);
			break;

		case 7: // all
			drawImage('turn_all', angle);
			break;
		


	}





}

export function drawRoad(
	ctx: CanvasRenderingContext2D,
	iloader: ImageLoader,
	road: road_t,
	lightStep: number
) {
	interface DrawData {
		x: boolean;
		y: boolean;
		color?: number;
		decalage?: {x: number, y: number, w: number, h: number}
	}

	function drawImage(
		name: string | null,
		angle: number,
		data: DrawData = {x: false, y: false}
	) {
		ctx.save();
		ctx.translate(0.5, 0.5);
		ctx.rotate(-angle);
		ctx.scale(data.x ? -1 : 1, data.y ? -1 : 1);
		ctx.imageSmoothingEnabled = false;
		const color = data.color === undefined ? -1 : data.color;

		const img = iloader.get(name, color);
		const decalage = data.decalage;
		if (decalage) {
			ctx.drawImage(
				img, 
				decalage.x * decalage.w,
				decalage.y * decalage.h,
				decalage.w,
				decalage.h,
				-0.5, -0.5, 1, 1
			);

		} else {
			ctx.drawImage(img, -0.5, -0.5, 1, 1);
		}
		ctx.restore();
	}


	switch (roadfn.getType(road)) {
	case RoadType.VOID:
		if (road & (1<<4)) {
			ctx.fillStyle = "black";
			ctx.fillRect(0, 0, 1, 1);
			return;
		}
		
		return;

	case RoadType.ROAD:
	{
		ctx.fillStyle = "#fff";
		ctx.fillRect(0, 0, 1, 1);
		
		ctx.fillStyle = "black";

		// Right
		if (road & (1 << 4)) {
			ctx.beginPath();
			ctx.moveTo(0.6, 0.4); 
			ctx.lineTo(0.9, 0.5); 
			ctx.lineTo(0.6, 0.6); 
			ctx.lineTo(0.6, 0.4); 
			ctx.fill();
		}

		// Up
		if (road & (1 << 5)) {
			ctx.beginPath();
			ctx.moveTo(0.4, 0.4); 
			ctx.lineTo(0.5, 0.1); 
			ctx.lineTo(0.6, 0.4); 
			ctx.lineTo(0.4, 0.4); 
			ctx.fill();
		}

		// Left
		if (road & (1 << 6)) {
			ctx.beginPath();
			ctx.moveTo(0.4, 0.6); 
			ctx.lineTo(0.1, 0.5); 
			ctx.lineTo(0.4, 0.4); 
			ctx.lineTo(0.4, 0.6); 
			ctx.fill();
		}

		// Down
		if (road & (1 << 7)) {
			ctx.beginPath();
			ctx.moveTo(0.6, 0.6); 
			ctx.lineTo(0.5, 0.9); 
			ctx.lineTo(0.4, 0.6); 
			ctx.lineTo(0.6, 0.6); 
			ctx.fill();
		}
		return;
	}

	case RoadType.DIRECTION:
	{
		drawDirection(ctx, road, drawImage);
		return;
	}

	case RoadType.YIELD:
	{
		drawImage('yield', Math.PI/2 * ((road >> 6) & 0x3));
		break;
	}

	case RoadType.LIGHT:
	{
		const green = road & (1<<(lightStep+4));
		drawImage(green ? 'light_green' : 'light_red',
			Math.PI/2 * ((road >> 12) & 0x3));
		break;
	}

	case RoadType.TARGET:
	{
		const color: CarColor = (road >> 4) & 0x7;
		const symbol = (road >> 7) & 0x1f;
		drawImage(
			'consumers', 0,
			{x: false, y: false, color: color, decalage: {
				x: symbol, y: 0,
				w: 16, h: 16
			}}
		);
		break;
	}


	default:
		throw new Error("Invalid road type");
	}
}


export function onRoadRotation(road: road_t): road_t | 'target' | null {
	switch (roadfn.getType(road)) {
	case RoadType.YIELD: {
		let dir = (road >> 6) & 0x3;
		dir++;
		dir &= 0x3;

		road = (road & ~(0x3 << 6)) | (dir << 6);
		return road;
	}

	case RoadType.DIRECTION: {
		/// TODO: direction rotation
		return null;
	}

	case RoadType.LIGHT: {
		let dir = (road >> 12) & 0x3;
		dir++;
		dir &= 0x3;

		road = (road & ~(0x3 << 12)) | (dir << 12);
		return road;
	}

	case RoadType.TARGET: {
		return 'target';
	}


	default:
		return null;
	}
}


export function onRoadEdit(road: road_t):
	road_t | 'light' | 'direction' | null
{
	switch (roadfn.getType(road)) {
	case RoadType.LIGHT:
		return 'light';

	case RoadType.DIRECTION:
		return 'direction';

	default:
		return null;
	}
}


