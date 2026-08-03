import { CarColor } from "../game/CarColor";
import { Game } from "../game/Game";
import { MapConstructor } from "../game/MapConstructor";
import { GameHandler } from "../handler/GameHandler";
import { InputHandler } from "../handler/InputHandler";
import { DrawStateData, GameState } from "../handler/states";
import { Vector3 } from "../handler/Vector3";


declare global {
	interface Window {
		DEBUG: boolean;
	}
}

export class LevelsState extends GameState {
	constructor() {
		super();
	}


	enter(data: any, input: InputHandler): void {
		input.onMouseUp = e => {};
		input.onMouseDown = e => {};
		input.onMouseMove = e => {};
		input.onScroll = e => {};
		input.onTouchStart = e => {};
		input.onTouchEnd = e => {};
		input.onTouchMove = e => {};

	}

	frame(game: GameHandler): GameState | null {
		return new Game();
	}

	draw(args: DrawStateData): void {
		
	}

	exit() {
		if (window.DEBUG) {
			return LEVELS[6];
			
		} else {
			const v = prompt(`Level? [1 to ${LEVELS.length-1}]`);
			if (v !== null)
				return LEVELS[+v];

		}

	}

	getCamera(): Vector3 | null {
		return null;
	}
}



function b(x: number, y: number, data = 8) {
	return {x, y, data};
}

function rect(x: number, y: number, w: number, h: number, data=8) {
	const arr = [];
	for (let i = x; i < x + w; i++) {
		for (let j = y; j < y + h; j++) {
			arr.push(b(i, j, data));
		}
	}
	return arr;
}


const LEVELS: MapConstructor[] = [
	// Debug
	new MapConstructor({
		size: 32,
		

		roads: [
		],

		targets: [
			{
				label: "r+",
				x: 6, y: 10,
				spawnCount: 50000,
				spawnDelay: 15,
				color: CarColor.RED,
				targets: ["r-"]
			},

			{
				label: "r-",
				x: 24, y: 10,
				spawnCount: 0,
				spawnDelay: 15,
				color: CarColor.RED,
				targets: []
			}
		]
	}),


	// Level 1
	new MapConstructor({
		size: 32,

		roads: [],

		targets: [
			{
				label: "rA",
				x: 1, y: 15,
				spawnCount: 30,
				spawnDelay: 30,
				targets: ["rB"]
			},

			{
				label: "rB",
				x: 30, y: 15,
				spawnCount: 0,
				spawnDelay: 20,
				targets: ["rC"]
			},

			{
				label: "rC",
				x: 15, y: 20,
				spawnCount: 0,
				spawnDelay: 60,
				targets: []
			},

			{
				label: "c+",
				x: 16, y: 1,
				spawnCount: 10,
				spawnDelay: 60,
				targets: ["c-"]
			},

			{
				label: "c-",
				x: 16, y: 30,
				spawnCount: 0,
				spawnDelay: 20,
				targets: []
			},
		]
	}),

	// Level 2
	new MapConstructor({
		size: 32,

		roads: [],

		targets: [
			{
				label: "rA",
				x: 1, y: 20,
				spawnCount: 33,
				spawnDelay: 30,
				targets: ["rB"]
			},

			{
				label: "rB",
				x: 12, y: 20,
				spawnCount: 0,
				spawnDelay: 20,
				targets: ["rC"]
			},

			{
				label: "rC",
				x: 20, y: 20,
				spawnCount: 5,
				spawnDelay: 20,
				targets: ["rD"]
			},

			{
				label: "rD",
				x: 30, y: 20,
				spawnCount: 0,
				spawnDelay: 20,
				targets: ["rE"]
			},

			{
				label: "rE",
				x: 30, y: 10,
				spawnCount: 5,
				spawnDelay: 20,
				targets: ["rF"]
			},

			{
				label: "rF",
				x: 20, y: 10,
				spawnCount: 0,
				spawnDelay: 20,
				targets: ["rG"]
			},

			{
				label: "rG",
				x: 12, y: 10,
				spawnCount: 0,
				spawnDelay: 20,
				targets: ["r-"]
			},

			{
				label: "r-",
				x: 1, y: 10,
				spawnCount: 0,
				spawnDelay: 300,
				targets: []
			},

			{
				label: "c+",
				x: 16, y: 1,
				spawnCount: 18,
				spawnDelay: 60,
				targets: ["c-"]
			},

			{
				label: "c-",
				x: 16, y: 30,
				spawnCount: 0,
				spawnDelay: 20,
				targets: []
			},

			{
				label: "g0",
				x: 6, y: 6,
				spawnCount: 19,
				spawnDelay: 90,
				targets: ["g1"]
			},

			{
				label: "g1",
				x: 6, y: 24,
				spawnCount: 0,
				spawnDelay: 60,
				targets: ["g2"]
			},

			{
				label: "g2",
				x: 24, y: 24,
				spawnCount: 2,
				spawnDelay: 60,
				targets: ["g-"]
			},

			{
				label: "g-",
				x: 24, y: 6,
				spawnCount: 0,
				spawnDelay: 60,
				targets: []
			},
		]
	}),


	// Level 3
	new MapConstructor({
		size: 32,

		roads: [],

		targets: [
			{
				label: "r+",
				x: 1, y: 16,
				spawnCount: 40,
				spawnDelay: 20,
				targets: ["rA", "rB", "rA", "rB", "rA", "rB", "rC", "r-"]
			},

			{
				label: "rA",
				x: 10, y: 10,
				spawnCount: 0,
				spawnDelay: 5,
				targets: ["r-"]
			},

			{
				label: "rB",
				x: 10, y: 22,
				spawnCount: 0,
				spawnDelay: 5,
				targets: ["rI", "r-"]
			},

			{
				label: "rC",
				x: 10, y: 30,
				spawnCount: 0,
				spawnDelay: 5,
				targets: ["r-"]
			},

			{
				label: "rI",
				x: 20, y: 5,
				spawnCount: 0,
				spawnDelay: 5,
				targets: ["r-"]
			},

			{
				label: "r-",
				x: 30, y: 10,
				spawnCount: 0,
				spawnDelay: 30,
				targets: []
			},

			
		]
	}),


	// Level 4
	new MapConstructor({
		size: 32,

		roads: [
			
		],

		targets: [

			// Red spawners
			{
				label: "r1",
				x: 30, y: 5,
				spawnCount: 20,
				spawnDelay: 40,
				targets: ["rP", "rQ", "rR", "rS"]
			},

			{
				label: "r2",
				x: 30, y: 7,
				spawnCount: 20,
				spawnDelay: 40,
				targets: ["rP", "rQ", "rR", "rS"]
			},

			{
				label: "r3",
				x: 30, y: 9,
				spawnCount: 20,
				spawnDelay: 40,
				targets: ["rP", "rQ", "rR", "rS"]
			},

		
			// Yellow spawners
			{
				label: "y1",
				x: 5, y: 1,
				spawnCount: 20,
				spawnDelay: 40,
				targets: ["yP", "yQ", "yR", "yS"]
			},

			{
				label: "y2",
				x: 7, y: 1,
				spawnCount: 20,
				spawnDelay: 40,
				targets: ["yP", "yQ", "yR", "yS"]
			},

			{
				label: "y3",
				x: 9, y: 1,
				spawnCount: 20,
				spawnDelay: 40,
				targets: ["yP", "yQ", "yR", "yS"]
			},

			
			// Green spawners
			{
				label: "g1",
				x: 1, y: 22,
				spawnCount: 20,
				spawnDelay: 40,
				targets: ["gP", "gQ", "gR", "gS"]
			},

			{
				label: "g2",
				x: 1, y: 24,
				spawnCount: 20,
				spawnDelay: 40,
				targets: ["gP", "gQ", "gR", "gS"]
			},

			{
				label: "g3",
				x: 1, y: 26,
				spawnCount: 20,
				spawnDelay: 40,
				targets: ["gP", "gQ", "gR", "gS"]
			},


			// Blue spawners
			{
				label: "b1",
				x: 22, y: 30,
				spawnCount: 20,
				spawnDelay: 40,
				targets: ["bP", "bQ", "bR", "bS"]
			},

			{
				label: "b2",
				x: 24, y: 30,
				spawnCount: 20,
				spawnDelay: 40,
				targets: ["bP", "bQ", "bR", "bS"]
			},

			{
				label: "b3",
				x: 26, y: 30,
				spawnCount: 20,
				spawnDelay: 40,
				targets: ["bP", "bQ", "bR", "bS"]
			},






			// S Receivers (bottom-right)
			{
				label: "rS",
				x: 30, y: 26,
				spawnCount: 20,
				spawnDelay: 40,
				targets: []
			},
			{
				label: "yS",
				x: 30, y: 25,
				spawnCount: 20,
				spawnDelay: 40,
				targets: []
			},
			{
				label: "gS",
				x: 30, y: 23,
				spawnCount: 20,
				spawnDelay: 40,
				targets: []
			},
			{
				label: "bS",
				x: 30, y: 22,
				spawnCount: 20,
				spawnDelay: 40,
				targets: []
			},

			// P Receivers (top-right)
			{
				label: "bP",
				x: 22, y: 1,
				spawnCount: 20,
				spawnDelay: 40,
				targets: []
			},
			{
				label: "gP",
				x: 23, y: 1,
				spawnCount: 20,
				spawnDelay: 40,
				targets: []
			},
			{
				label: "yP",
				x: 25, y: 1,
				spawnCount: 20,
				spawnDelay: 40,
				targets: []
			},
			{
				label: "rP",
				x: 26, y: 1,
				spawnCount: 20,
				spawnDelay: 40,
				targets: []
			},

			// Q Receivers (top-left)
			{
				label: "rQ",
				x: 1, y: 5,
				spawnCount: 20,
				spawnDelay: 40,
				targets: []
			},

			{
				label: "yQ",
				x: 1, y: 6,
				spawnCount: 20,
				spawnDelay: 40,
				targets: []
			},

			{
				label: "gQ",
				x: 1, y: 8,
				spawnCount: 20,
				spawnDelay: 40,
				targets: []
			},

			{
				label: "bQ",
				x: 1, y: 9,
				spawnCount: 20,
				spawnDelay: 40,
				targets: []
			},

			// R Receivers (bottom-left)
			{
				label: "rR",
				x: 5, y: 30,
				spawnCount: 20,
				spawnDelay: 40,
				targets: []
			},

			{
				label: "yR",
				x: 6, y: 30,
				spawnCount: 20,
				spawnDelay: 40,
				targets: []
			},

			{
				label: "gR",
				x: 8, y: 30,
				spawnCount: 20,
				spawnDelay: 40,
				targets: []
			},

			{
				label: "bR",
				x: 9, y: 30,
				spawnCount: 20,
				spawnDelay: 40,
				targets: []
			},

		]
	}),

	
	// Level 5
	new MapConstructor({
		size: 32,

		roads: [],

		targets: [
			{
				label: "r1",
				x: 18, y: 30,
				spawnCount: 90,
				spawnDelay: 15,
				targets: ["rA", "rC", "rA", "rE"]
			},

			{
				label: "r2",
				x: 21, y: 30,
				spawnCount: 90,
				spawnDelay: 15,
				targets: ["rB", "rD", "rB", "rF"]
			},

			{
				label: "rC",
				x: 1, y: 13,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "rD",
				x: 1, y: 11,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "rE",
				x: 30, y: 11,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "rF",
				x: 30, y: 13,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "rA",
				x: 18, y: 1,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "rB",
				x: 21, y: 1,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},



			{
				label: "b1",
				x: 13, y: 1,
				spawnCount: 90,
				spawnDelay: 15,
				targets: ["bA", "bC", "bA", "bE"]
			},

			{
				label: "b2",
				x: 10, y: 1,
				spawnCount: 90,
				spawnDelay: 15,
				targets: ["bB", "bD", "bB", "bF"]
			},

			{
				label: "bC",
				x: 30, y: 18,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "bD",
				x: 30, y: 20,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "bE",
				x: 1, y: 20,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "bF",
				x: 1, y: 18,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "bA",
				x: 13, y: 30,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "bB",
				x: 10, y: 30,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},
		]
	}),

	// Level 6
	new MapConstructor({
		size: 32,

		roads: [],

		targets: [
			{
				label: "p+",
				x: 1, y: 15,
				spawnCount: 24,
				spawnDelay: 30,
				targets: ["pT"]
			},
			
			{
				label: "pT",
				x: 15, y: 15,
				spawnCount: 0,
				spawnDelay: 5,
				targets: ["p-"]
			},

			{
				label: "p-",
				x: 30, y: 15,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "r+",
				x: 8, y: 28,
				spawnCount: 100,
				spawnDelay: 7,
				targets: ["rA", "rB", "rC", "rD", "rE"]
			},

			{
				label: "rY",
				x: 22, y: 28,
				spawnCount: 100,
				spawnDelay: 7,
				targets: ["rA", "rB", "rC", "rD", "rE"]
			},

			{
				label: "rA",
				x: 13, y: 1,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "rB",
				x: 14, y: 1,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "rC",
				x: 15, y: 1,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "rD",
				x: 16, y: 1,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "rE",
				x: 17, y: 1,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},
		]
	}),

	// Level 7
	new MapConstructor({
		size: 32,

		roads: [],

		targets: [
			{
				label: "p+",
				x: 1, y: 15,
				spawnCount: 24,
				spawnDelay: 30,
				targets: ["pT"]
			},
			
			{
				label: "pT",
				x: 15, y: 15,
				spawnCount: 0,
				spawnDelay: 5,
				targets: ["p-"]
			},

			{
				label: "p-",
				x: 30, y: 15,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "b+",
				x: 8, y: 28,
				spawnCount: 100,
				spawnDelay: 7,
				targets: ["bA", "bB", "bC", "bD", "bE"]
			},

			{
				label: "g+",
				x: 22, y: 28,
				spawnCount: 100,
				spawnDelay: 7,
				targets: ["gA", "gB", "gC", "gD", "gE"]
			},

			{
				label: "bA",
				x: 26, y: 1,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "bB",
				x: 27, y: 1,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "bC",
				x: 28, y: 1,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "bD",
				x: 29, y: 1,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "bE",
				x: 30, y: 1,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "gA",
				x: 1, y: 1,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "gB",
				x: 2, y: 1,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "gC",
				x: 3, y: 1,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "gD",
				x: 4, y: 1,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},

			{
				label: "gE",
				x: 5, y: 1,
				spawnCount: 0,
				spawnDelay: 5,
				targets: []
			},
		]
	}),
	
	
];

