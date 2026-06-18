import { Direction, getAbsoluteToRelativeDirection, getDirectionDelta, rotateDirectionToLeft, rotateDirectionToRight } from "./Direction";
import { GameMap } from "./GameMap";
import { road_t } from "./road_t";
import { RoadType } from "./roadtypes";

interface Spy {
	x: number;
	y: number;
	dx: number;
	dy: number;
	dir: Direction;
	prevDir?: Direction;
}


function createSpy(
	x: number,
	y: number,
	direction: Direction
) {
	const delta = getDirectionDelta(direction);

	const spy: Spy = {
		x: x,
		y: y,
		dx: delta.x,
		dy: delta.y,
		dir: direction
	};

	return spy;
}

function appendSpy(spies: (Spy|null)[], spy: Spy) {
	for (let i = 0; i < spies.length; i++) {
		if (spies[i] === null) {
			spies[i] = spy;
			return;
		}
	}

	spies.push(spy);
}



/**
 * @return 1<<4 for right, 1<<5 for up, 1<<6 for left, 1<<7 for down
 */
function getDirections(map: GameMap, x: number, y: number) {
	const cell = map.getRoad(x, y);
	switch ((cell & 0xf) as RoadType) {
		case RoadType.VOID: {
			return null;
		}

		case RoadType.ROAD: {
			return cell;
		}

		case RoadType.TARGET: {
			return cell & (1<<12) ?
				~0 : // spawner
				0; // not a spawner
		}

		case RoadType.DIRECTION: {
			return 0;
		}

		case RoadType.YIELD: {
			return 0;
		}

		case RoadType.LIGHT: {
			return 0;
		}

	}
}


function appendDirection(map: GameMap, x: number, y: number, dir: Direction) {
	const cell = map.getRoad(x, y);
	switch ((cell & 0xf) as RoadType) {
		case RoadType.ROAD: {
			break;
		}

		case RoadType.DIRECTION: {
			break;
		}

		default:
			break;
	}
}


export namespace roadfn {
	export function getType(road: road_t) {
		return (road & 0xf) as RoadType;
	}

	export function setType(type: RoadType) {
		return (type & 0xf) as road_t;
	}


	export function deleteRoad(map: GameMap, originX: number, originY: number) {

	}


	const DIRECTIONS: Direction[] = [
		Direction.RIGHT, Direction.UP,
		Direction.LEFT, Direction.DOWN
	];

	function getRelativeSide(origin: number, target: number): number {
		const diff = (target - origin + 4) % 4;

		switch (diff) {
			case 0:
				return 1; // front

			case 1:
				return 2; // right

			case 3:
				return 3; // left

			case 2:
				return 6; // left-right (demi-tour)

			default:
				return 0;
		}
	}

	export function placeRoad(map: GameMap, originX: number, originY: number) {
		// Add direction block
		{
			interface Neighboor {
				dir: Direction;
				x: number;
				y: number;
			}

			const neighboors: Neighboor[] = [];
			for (let dir = 0; dir < 4; dir++) {
				const {x, y} = getDirectionDelta(dir);
				const flag = getDirections(map, originX - x, originY - y);

				if (flag) {
					neighboors.push({dir, x, y});
				}
			}

			if (neighboors.length === 1) {
				const n = neighboors[0];
				appendDirection(map, n.x, n.y, n.dir);
			}
		}




		const spies: (Spy | null)[] = [];
		for (const dir of DIRECTIONS) {
			const {x, y} = getDirectionDelta(dir);

			// Front spy
			const flag = getDirections(map, originX - x, originY - y);
			if (flag && flag & (1 << (dir+4))) {
				spies.push(createSpy(originX - x, originY - y, dir));
			}
		}



		let count = spies.length;
		while (count > 0) {
			count = spies.length;

			const placed = new Array<{
				x: number, y: number,
				origin: Direction,
				targets: Direction[]
			}>();


			const newSpies = new Array<Spy>();

			for (let i = 0; i < spies.length; i++) {
				const spy = spies[i];
				if (spy === null) {count--; continue;}
	
	
				// Move spy
				spy.x += spy.dx;
				spy.y += spy.dy;


				const targets = new Array<Direction>();
				
				// Front
				{
					const dirs = getDirections(map, spy.x, spy.y);
					if (dirs === null || (dirs & (1<<(4+spy.dir)))) {
						// Kill spy
						spies[i] = null;
						count--;
						continue;
					}
					
					if (getDirections(map, spy.x+spy.dx, spy.y+spy.dy) !== null) {
						targets.push(spy.dir);
					}
				}
				
	
				// Turn left
				{
					const x = spy.x + spy.dy;
					const y = spy.y - spy.dx;
					const dir = rotateDirectionToLeft(spy.dir);
					const dirs = getDirections(map, x, y);
					if (dirs !== null && ((dirs & 0b11110000 & ~(1<<(4+dir))) === 0)) {
						newSpies.push(createSpy(spy.x, spy.y, dir));
						targets.push(dir);
					}
				}

				// Turn right
				{
					const x = spy.x - spy.dy;
					const y = spy.y + spy.dx;
					const dir = rotateDirectionToRight(spy.dir);
					const dirs = getDirections(map, x, y);
					if (dirs !== null && ((dirs & 0b11110000 & ~(1<<(4+dir))) === 0)) {
						newSpies.push(createSpy(spy.x, spy.y, dir));
						targets.push(dir);
					}
				}

				placed.push({x: spy.x, y: spy.y, origin: spy.dir, targets});
			}

			// Add placed
			for (const i of placed) {
				const cell = map.getRoad(i.x, i.y);
				switch ((cell & 0xf) as RoadType) {
				case RoadType.VOID:
				case RoadType.TARGET:
					break;

				case RoadType.YIELD:
				case RoadType.LIGHT:
					break;

				case RoadType.ROAD: {
					const targets = i.targets;
					const origin = i.origin;

					console.log(origin, targets);
					if (
						targets.length === 0 ||
						(targets.length === 1 && targets[0] === origin)
					) {
						map.setRoad(i.x, i.y, cell | (1<<(origin+4)));
						break
					}

					let side = 0;
					for (const target of targets) {
						const diff = (target - origin + 4) % 4;
						switch (diff) {
						case 0: side |= 1; break;
						case 1: side |= 4; break;
						case 2: throw new Error("Opposite direction");
						case 3: side |= 2; break;
						}	
					}

					const table = [0,1,2,4,3,5,6,7];
					const data = RoadType.DIRECTION |
						(table[side] << 4) |
						(origin<<10);

					map.setRoad(i.x, i.y, data);

					break;
					
				}

				case RoadType.DIRECTION: {
					break;
				}
				}
			}



			// Add spies
			spies.push(...newSpies);
			count += newSpies.length;


		}
	}
}