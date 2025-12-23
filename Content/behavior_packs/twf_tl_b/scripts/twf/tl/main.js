// @TheWorldFoundry
import * as mc from "@minecraft/server";
import * as mcui from "@minecraft/server-ui";
// import { } from './runonce.js'

const gvfo = get_value_from_obj;
const C = constant;
const P = dynpropkey;

let DEBUG = false; // CHANGE ME

/* PRODUCT DEFINITION GOES HERE */

const NS = "twf_tl:";

const PRODUCT = {
	product_name : "TIMELINE ADD-ON",
	notify : { // Dummy notify
		msg : "TIMELINE ADD-ON",
		description : "By @TheWorldFoundry",
		duration : 300,
		particles : [
			{
				what: "twf_tl:temporal_echo"
			}
		],
		sounds : [
			{
				what: "sounds.twf.tl.sound2",
				who: "player",
				volume: "1.0",
				pitch: "random"
			}
		]
	},

	on_tick : [	// Table of repeating actions to take 
		{
			ticks : 7,
			action : run_each_dimension
		},
		{
			ticks : 1,
			action : run_each_player
		}
	],
	
	each_player : [
		{
			"player timeline run out" : {	// Gamemode changes
				ticks : 1,
				action: tick_player_timeline_gone,
				timesup: {
					notify: {
						msg : "-={TIMELINE END}=-",
						description : "§cNO Lifetime Remaining"
					}
				},
				restore: {
					notify: {
						msg : "-={TIMELINE REFRESH}=-",
						description : "Timeline restored"
					}
				}
			}
		},
		{
			"player timeline running out" : {	// Alerts
				ticks : 1,
				action: tick_player_timeline_low,
				MIN10 : {
					notify: {
						msg : "10 Minutes",
						description : "Timeline remaining"					
					}
				},
				MIN1 : {
					notify: {
						msg : "1 Minute",
						description : "Timeline remaining"					
					}
				},
				SEC20 : {
					notify: {
						msg : "20 Seconds",
						description : "Timeline remaining"					
					}
				},
				SEC10 : {
					notify: {
						msg : "10 Seconds",
						description : "Timeline remaining"					
					}
				},
				SEC9 : {
					notify: {
						msg : "9 Seconds",
						description : "Timeline remaining"					
					}
				},
				SEC8 : {
					notify: {
						msg : "8 Seconds",
						description : "Timeline remaining"					
					}
				},
				SEC7 : {
					notify: {
						msg : "7 Seconds",
						description : "Timeline remaining"					
					}
				},
				SEC6 : {
					notify: {
						msg : "6 Seconds",
						description : "Timeline remaining"					
					}
				},
				SEC5 : {
					notify: {
						msg : "5 Seconds",
						description : "Timeline remaining"					
					}
				},
				SEC4 : {
					notify: {
						msg : "4 Seconds",
						description : "Timeline remaining"					
					}
				},
				SEC3 : {
					notify: {
						msg : "3 Seconds",
						description : "Timeline remaining"					
					}
				},
				SEC2 : {
					notify: {
						msg : "2 Seconds",
						description : "Timeline remaining"					
					}
				},
				SEC1 : {
					notify: {
						msg : "1 Seconds",
						description : "Timeline remaining"					
					}
				}
			}
		},
		{
			"player process inventory" : {	// item buffs, nerfs, lifecycle, colour changing items, backtrack, etc
				ticks : 1,
				action: tick_player_inventory
			}
		},
		{
			"player in grass like block" : {
				ticks : 31,
				action: tick_player_in_grassy_block,
				notify : {
					msg : "A new friend!",
					description : "Check your inventory.",
					duration : 200,
					particles : [
						{	
							what: "minecraft:large_explosion"
						}			
					],
					sounds : [
						{
							what: "SOUNDS",
							who: "player",
							volume: "1.0",
							pitch: "random"
						}
					],
					items : [
						{
							what : "twf_tl:time_parasite_larva",
							amount: 1
						}
					],
					entities : [					
						{
							what : "twf_tl:time_rift",
							sounds : [ 
								{
									what: "sounds.twf.tl.sound6",
									who: "player",
									volume: "1.0",
									pitch: "random"
								}
							],
							particles : [
								{	
									what: "twf_tl:temporal_echo"
								}					
							]						
						}
					]				
				}			
			}
		},
		{
			"player in time crystal block" : {
				ticks : 37,
				action: tick_player_in_time_crystal_block,
				notify : {
					msg : "You got worms!",
					description : "",
					duration : 200,
					particles : [
						{	
							what: "minecraft:large_explosion"
						}			
					],
					sounds : [
						{
							what: "SOUNDS",
							who: "player",
							volume: "1.0",
							pitch: "random"
						}
					]				
				}			
			}
		},
		{
			"player in portal block" : {
				ticks : 37,
				action: tick_player_in_portal_block,
				notify : {
					msg : "A new friend!",
					description : "Check your inventory.",
					duration : 200,
					particles : [
						{	
							what: "minecraft:large_explosion"
						}			
					],
					sounds : [
						{
							what: "SOUNDS",
							who: "player",
							volume: "1.0",
							pitch: "random"
						}
					],
					entities : [					
						{
							what : "twf_tl:time_rift",
							sounds : [ 
								{
									what: "sounds.twf.tl.sound6",
									who: "player",
									volume: "1.0",
									pitch: "random"
								}
							],
							particles : [
								{	
									what: "twf_tl:temporal_echo"
								}					
							]						
						}
					]				
				}				
			}
		}
	],

	each_dimension: [
		{
			"tnt create singularity" : {
				ticks : 21,
				chance: 0.004,
				action: tick_tnt_density_to_singularity,
				entities : [					
					{
						what : "twf_tl:singularity",
						sounds : [ 
							{
								what: "sounds.twf.tl.fwoop1",
								who: "player",
								volume: "1.0",
								pitch: "random"
							}
						],
						particles : [
							{	
								what: "twf_tl:temporal_echo"
							}					
						]						
					}
				]			
			}
		},
		{
			"singularity time rift effect" : {
				ticks : 1,
				chance : 0.7,
				action: tick_singularity_particles,
				entities : [
					{
						what : "twf_tl:time_rift",
						notify : {
							sounds : [ 
								{
									what: "SOUNDS",
									who: "player",
									volume: "1.0",
									pitch: "random"
								}
							],
							particles : [
								{	
									what: "twf_tl:temporal_echo"
								}					
							]
						}
					}
				]			
			}
		},
		{
			"singularity evaporate" : {
				ticks : 7,
				chance: 0.0001,
				action: tick_singularity_evaporate,
				notify : {
					particles : [
						{	
							what: "twf_tl:temporal_echo"
						}					
					],
					sounds : [
						{
							what: "sounds.twf.tl.fwoop1",
							who: "player",
							volume: "1.0",
							pitch: "random"
						}
					]
				}			
			}
		},
		{
			"singularity age area" : {
				ticks : 29,
				action: tick_singularity_age_area
			}
		},
		{
			"singularity revert" : {
				ticks : 41,
				action: tick_singularity_revert,
				chance: 0.01
			}	
		}
	],

	on_spawn_player : {
		action : give_items,
		items: [ 
			{
				what: "minecraft:iron_sword"
			},
			{
				what: "minecraft:book",
				amount: 1,
				name: "Guide Book"
			},
			{
				what: "minecraft:book",
				name: "Another Guide Book"
			}
		],
		tag_player: { key: NS+"spawn_items_given", val: 1 },
		notify : {
			msg : "New Items!",
			description : "Check your inventory.",
			duration : 200,
			particles : [
				{	
					what: "minecraft:large_explosion"
				},
				{	
					what: "minecraft:large_explosion"
				}					
			],
			sounds : [
				{
					what: "random.explode",
					who: "player",
					volume: "1.0",
					pitch: "random"
				}
			]
		}
	},

	on_player_use_item : [
		{
			what : "time_editor",
			action : on_use_time_editor,
			notify : {
				msg : "§4Timeline extracted§r",
				description : "You used the Time Editor.",
				duration : 200,
				particles : [
					{	
						what: "twf_tl:temporal_echo"
					}					
				],
				sounds : [
					{
						what: "sounds.twf.tl.fwoop1",
						who: "player",
						volume: "1.0",
						pitch: "random"
					}
				]
			},
			items: [ 
				{
					what: NS+"time_chord"
				}
			]			
		},
		{
			what : "twf_tl:time_chord",
			action : on_use_chord,
			notify : {
				msg : "++ Time ++",
				description : "You used a Time Chord.",
				duration : 200,
				particles : [
					{	
						what: "twf_tl:temporal_echo"
					}					
				],
				sounds : [
					{
						what: "sounds.twf.tl.sound2",
						who: "player",
						volume: "1.0",
						pitch: "random"
					}
				]
			}
		},
		{
			what : "twf_tl:time_worm_ring",
			action : on_use_worm_ring,
			notify : {
				msg : "",
				description : "You used a Worm Ring.",
				duration : 200,
				particles : [
					{	
						what: "twf_tl:temporal_echo"
					}					
				],
				sounds : [
					{
						what: "sounds.twf.tl.sound2",
						who: "player",
						volume: "1.0",
						pitch: "random"
					}
				],
				entities : [
					{
						what : "twf_tl:time_rift",
						notify : {
							sounds : [ 
								{
									what: "SOUNDS",
									who: "player",
									volume: "1.0",
									pitch: "random"
								}
							],
							particles : [
								{	
									what: "twf_tl:temporal_echo"
								}					
							]
						}
					}
				]
			}
		},
		{
			what : "time_gem_",
			action : "show_guide_book"
		},
		{
			what : "minecraft:book",
			name : "Another Guide Book",
			action : "on_spawn_player"
		},
		{
			what : "minecraft:book",
			name : "Guide Book",
			action : guide_book_show
		},
		{
			what : "minecraft:iron_sword",
			action : give_items,
			items: [ 
				{
					what: "minecraft:stick"
				}
			]
		}
	],
	
	on_player_break_block : [
		{
			action : player_break_block_handler,
			notify : {
				msg : "A paradox!",
				description : "You cause a small paradox",
				duration : 200,
				particles : [
					{	
						what: "twf_tl:temporal_echo"
					}					
				],
				sounds : [
					{
						what: "sounds.twf.tl.sound3",
						who: "player",
						volume: "1.0",
						pitch: "random"
					}
				]
			}
			
		}	
	
	],
	
	on_hurt_entity : [
		{
			what: "twf_tl:time_leach",
			action : time_leach_hurt_player,
			notify : {
				msg : "Slimy...",
				description : "A new friend!",
				duration : 200,
				particles : [
					{	
						what: "minecraft:large_explosion"
					}					
				],
				sounds : [
					{
						what: "random.explode",
						who: "player",
						volume: "1.0",
						pitch: "random"
					}
				]
			}
		},
		{
			what: "twf_tl:time_snail",
			action : time_snail_hurt_player,
			notify : {
				msg : "Ouch!",
				description : "You feel lighter...",
				duration : 200,
				particles : [
					{	
						what: "minecraft:large_explosion"
					}					
				],
				sounds : [
					{
						what: "sounds.twf.tl.sound8",
						who: "player",
						volume: "1.0",
						pitch: "random"
					}
				]
			}
		}		
	],
	
	on_script_event_receive : [
		{
			what : "twf_tl:time_crystalise",
			action : set_time_crystals_in_world
		}
	],
	
	player_backtrack : {
		before : {
			notify : {
				msg : "A §bParadox§r!! ",
				description : "Sending you to your past",
				duration : 200,
				particles : [
					{	
						what: "minecraft:large_explosion"
					}					
				],
				sounds : [
					{
						what: "sounds.twf.tl.sound8",
						who: "player",
						volume: "1.0",
						pitch: "random"
					}
				],
				entities : [
					{
						what : "twf_tl:time_rift",
						sounds : [ 
							{
								what: "sounds.twf.tl.sound6",
								who: "player",
								volume: "1.0",
								pitch: "random"
							}
						],
						particles : [
							{	
								what: "twf_tl:temporal_echo"
							}					
						]						
					}
				]
			}			
		},
		after : {
			notify : {
				msg : "§c<§6{§e(§a-§b=§a-§e)§6}§c>§r",
				description : "Sending you to your past",
				duration : 200,
				particles : [
					{	
						what: "minecraft:large_explosion"
					}					
				],
				sounds : [
					{
						what: "sounds.twf.tl.sound8",
						who: "player",
						volume: "1.0",
						pitch: "random"
					}
				],
				entities : [
					{
						what : "twf_tl:time_rift",
						sounds : [ 
							{
								what: "sounds.twf.tl.sound6",
								who: "player",
								volume: "1.0",
								pitch: "random"
							}
						],
						particles : [
							{	
								what: "twf_tl:temporal_echo"
							}					
						]						
					},
					{
						what : "twf_tl:wormhole",
						sounds : [ 
							{
								what: "sounds.twf.tl.sound6",
								who: "player",
								volume: "1.0",
								pitch: "random"
							}
						],
						particles : [
							{	
								what: "twf_tl:temporal_echo"
							}					
						]						
					}
				]
			}			
		}
	},
	
	notifications : {	// Player notification settings.
		key: "notify_on",
		prefix: "[§cT§6I§eM§aE§bL§aI§eN§6E§c.§r]",
		key_msg: "notify_msg_on",
		key_title: "notify_title_on",
		key_particle: "notify_particle_on",
		key_sound: "notify_sound_on"
	},
	
	constants : { 
		SOUNDS : [
			"sounds.twf.tl.sound1",
			"sounds.twf.tl.sound2",
			"sounds.twf.tl.sound3",
			"sounds.twf.tl.sound4",
			"sounds.twf.tl.sound5",
			"sounds.twf.tl.sound6",
			"sounds.twf.tl.sound7",
			"sounds.twf.tl.sound8",
			"sounds.twf.tl.sound9",
			"sounds.twf.tl.sound10",
			"sounds.twf.tl.sound11",
			"sounds.twf.tl.sound12",
			"sounds.twf.tl.sound13",
			"sounds.twf.tl.sound14",
			"sounds.twf.tl.sound15",
			"sounds.twf.tl.sound16",
			"sounds.twf.tl.sound17",
			"sounds.twf.tl.sound18"
		],
		
		TTL : 25,
		LIFETIME_DURATION : 24000*50,
		CHORD_QUANTA : 4200,
		CHANCE_OF_TICK : 0.03,
		CHECK_TICK_TICKS : 31,
		CHECK_TIME_GEM_REFRESH : 10,
		CHECK_TIMELINE_EXPIRY : 301,
		CHANCE_SINGULARITY_BLOCK : 0.8,
		CHANCE_OF_ITEM_REVERT : 0.01,
		CHANCE_BACKTRACK_STORE : 0.01,
		CHANCE_BACKTRACK_PARADOX : 0.0001,
		CHANCE_LEACH : 0.3,
		TIMESCALER_NETHER : 8,
		TIMESCALER_THE_END : 0.0001,
		SINGULARITY_RADIUS : 16,
		MIN30 : 36000,
		MIN10 : 12000,
		MIN1 : 1200,
		SEC20 : 400,
		SEC10 : 200,
		SEC9 : 180,
		SEC8 : 160,
		SEC7 : 140,
		SEC6 : 120,
		SEC5 : 100,
		SEC4 : 80,
		SEC3 : 60,
		SEC2 : 40,
		SEC1 : 20,
		
		LSE_CHANCE : 0.0005,

		TNT_RADIUS : 2,
		TNT_CRITICAL_MASS : 16,
		CHANCE_SINGULARITY_EVAPORATE : 0.0001,
		SINGULARITY_HORIZON : 54,
		
		MAX_BREAK_HISTORY : 2000,

		PROP_PLAYER_TIME_REMAINING: "PROP_PLAYER_TIME_REMAINING",
		PROP_PLAYER_TIME_EPOCH: "PROP_PLAYER_TIME_EPOCH",
		PROP_PLAYER_TIME_RATE: "PROP_PLAYER_TIME_RATE",
		PROP_PLAYER_ITERATIONS: "PROP_PLAYER_ITERATIONS",
		PROP_PLAYER_PARADOX: "PROP_PLAYER_PARADOX",
		PROP_PLAYER_NORMAL_GAMEMODE: "PROP_PLAYER_NORMAL_GAMEMODE",
		PROP_ALERT_THRESHOLD: "PROP_ALERT_THRESHOLD",
		PROP_PLAYER_BACKTRACK1:	"PROP_PLAYER_BACKTRACK1",
		PROP_PLAYER_BACKTRACK2:	"PROP_PLAYER_BACKTRACK2",
		PROP_PLAYER_BACKTRACK3:	"PROP_PLAYER_BACKTRACK3",
		PROP_PLAYER_BACKTRACK4:	"PROP_PLAYER_BACKTRACK4",
		PROP_PLAYER_BACKTRACK5:	"PROP_PLAYER_BACKTRACK5",
		STAT_LIFETIME_START:	"STAT_LIFETIME_START",
		STAT_LIFETIME_DURATION:	"STAT_LIFETIME_DURATION",
		STAT_LIFETIME_ADJUSTMENTS:	"STAT_LIFETIME_ADJUSTMENTS",
		FLAG_PLAYER_LIFETIME_EXPIRED:	"FLAG_PLAYER_LIFETIME_EXPIRED",
		BREAK_BLOCK_HISTORY:	"BREAK_BLOCK_HISTORY",
		BREAK_BLOCK_POS_HISTORY:	"BREAK_BLOCK_POS_HISTORY",

		
		SNAIL_FOOD : [
			"twf_tl:time_worm_ring",
			"twf_tl:time_worm_adult",
			"twf_tl:time_worm_pupal",
			"twf_tl:time_worm_advanced",
			"twf_tl:time_worm_juve",
			"twf_tl:time_worm_larva",
			"twf_tl:time_parasite_larva",
			"twf_tl:time_parasite_juve",
			"twf_tl:time_parasite_advanced",
			"twf_tl:time_parasite_pupal",
			"twf_tl:time_parasite_adult",
			"twf_tl:time_leach"
		],
		TIMELINE_FLOWERS : [
			NS+"timeline_flower_black",
			NS+"timeline_flower_brown",
			NS+"timeline_flower_red",
			NS+"timeline_flower_orange",
			NS+"timeline_flower_yellow",
			NS+"timeline_flower_green",
			NS+"timeline_flower_blue",
			NS+"timeline_flower_indigo",
			NS+"timeline_flower_violet",
			NS+"timeline_flower_cyan"
		],
		TIMELINE_GEMS : [
			NS+"time_gem_black",
			NS+"time_gem_red",
			NS+"time_gem_orange",
			NS+"time_gem_yellow",
			NS+"time_gem_green",
			NS+"time_gem_blue",
			NS+"time_gem_indigo",
			NS+"time_gem_violet"
		],
		ITEM_REVERTS : [
			["beef", "minecraft:cow"],
			["porkchop", "minecraft:pig"],
			["wool", "minecraft:sheep"],
			["ink_sac", "minecraft:squid"]
		],
		TRANSFORM_AGE : [
			"minecraft:red_sand",
			"minecraft:sand",
			"minecraft:gravel",
			"minecraft:cobblestone",
			"minecraft:mossy_cobblestone", 
			"minecraft:stone",
			"minecraft:cracked_stone_bricks",
			"minecraft:stone_bricks",
			"minecraft:mossy_stone_bricks"
		],
		TRANSFORM_CLAY : [
			"minecraft:clay",
			"minecraft:hardened_clay",
			"minecraft:brick_block" 
		]
	}
};

/*  ============================================
	Complex global constants
*/


const player_break_block = new Map();
const TIME_TABLE = new Map([
	["time_leach", [20, -25]],

	["time_worm_ring", [10, 10]],
	["time_worm_adult", [5, 0.05, ["time_worm_ring", C("LSE_CHANCE"), 1, 1]]],
	["time_worm_pupal", [4, 0, ["time_worm_adult", C("LSE_CHANCE"), 1, 1]]],
	["time_worm_advanced", [3, 0.08, ["time_worm_pupal", C("LSE_CHANCE"), 1, 1]]],
	["time_worm_juve", [2, 0.03, ["time_worm_advanced", C("LSE_CHANCE"), 1, 1]]],
	["time_worm_larva", [1, 0, ["time_worm_juve", C("LSE_CHANCE"), 0, 1]]],

	["time_parasite_larva", [1, 0, ["time_parasite_juve", C("LSE_CHANCE"), 0, 1]]],
	["time_parasite_juve", [2, -0.1, ["time_parasite_advanced", C("LSE_CHANCE"), 1, 1]]],
	["time_parasite_advanced", [3, -0.5, ["time_parasite_pupal", C("LSE_CHANCE"), 1, 1]]],
	["time_parasite_pupal", [4, 0, ["time_parasite_adult", C("LSE_CHANCE"), 1, 1]]],
	["time_parasite_adult", [5, -5, ["time_parasite_larva", C("LSE_CHANCE"), 3, 28]]],
	
	["time_residue", [1, 0, [undefined, C("LSE_CHANCE"), 0, 0], undefined]]
]);

let players_processed = new Map(); // Global scope

const PROPS_PLAYER_BACKTRACK = [ 
		C("PROP_PLAYER_BACKTRACK1"),
		C("PROP_PLAYER_BACKTRACK2"),
		C("PROP_PLAYER_BACKTRACK3"),
		C("PROP_PLAYER_BACKTRACK4"),
		C("PROP_PLAYER_BACKTRACK5")
	];

const BLOCK_TRANSFORMS = [
	C("TRANSFORM_AGE"),
	C("TRANSFORM_CLAY")
];

/*  ===========================================
	Project specific handlers
	(your code goes here)

*/

function tick_singularity_revert(dimension, context) {
	const singularities = dimension.getEntities( { type: "twf_tl:singularity" } );
	for (let singularity of singularities) {
		const chance = gvfo(context, ["chance"]);	// Determines how often to "flicker"
		const items = dimension.getEntities({
			location: singularity.location,
			maxDistance: C("SINGULARITY_RADIUS")
		});
		if(Math.random() < chance) {
			for (const item of items) {
				const itemComp = item.getComponent("minecraft:item");
				if (itemComp) {
					for(const reversion of C("ITEM_REVERTS")) {
						if(itemComp.itemStack) {
							if (itemComp.itemStack.typeId.endsWith(reversion[0])) {
								try {
									spawn_entity("twf_tl:time_rift", dimension, item.location);
									spawn_entity( reversion[1], dimension, item.location );
									item.kill()
									break;
								} catch(error) {
									
								}
							}
						}
					}
				}
			}
		}
	}
}

function age_area_plan(dimension, p1, p2, transformers, chance) {
	// Choose a position in the space at random
	const direction = [1, 1, 1, -1];
	
	const midx = (Math.abs(p1.x - p2.x))>>1;
	const midy = (Math.abs(p1.y - p2.y))>>1;
	const midz = (Math.abs(p1.z - p2.z))>>1;
	
	// const radius = Math.random()*(Math.abs(p2.x-p1.x) + Math.abs(p2.y-p1.y) + Math.abs(p2.z-p2.z)) / 3;
	const radius = (midx + midy + midz) / 3;
	
	/*
	const angle_h = Math.random()*Math.PI*2;
	const angle_v = Math.PI/2 - Math.random()*Math.PI;
	
	const px = Math.floor(midx + Math.cos(angle_h) * Math.sin(angle_v) * radius) + 0.5;
	const py = Math.floor(midy + Math.sin(angle_v) * radius);
	const pz = Math.floor(midz + Math.sin(angle_h) * Math.sin(angle_v) * radius) + 0.5;
	*/
	// mc.world.sendMessage(String(radius)); //+" : "+String(angle_h)+" , "+String(angle_v))
	
	const px = Math.floor(Math.random()*(Math.abs(p2.x-p1.x)))
	const py = Math.floor(Math.random()*(Math.abs(p2.y-p1.y)))
	const pz = Math.floor(Math.random()*(Math.abs(p2.z-p1.z)))
	
	if(Math.random() < chance) {
		const dx = px-midx
		const dy = py-midy
		const dz = pz-midz
		if(dx*dx + dy*dy + dz*dz <= radius * radius) {
			try_smart_replace_block(dimension, p1.x+px, p1.y+py, p1.z+pz, transformers, direction[Math.floor(Math.random()*direction.length)]);
			// try_smart_replace_block(dimension, px, py, pz, TRANSFORM_AGE, direction[Math.floor(Math.random()*direction.length)]);			
		}
	}
	
}

function try_smart_replace_block(dimension, x, y, z, transformers, direction) {
	// If the block at pos is on the list, replace it with the next indexed block on the list
	// mc.world.sendMessage(String(direction))
	try {
		let block = dimension.getBlock({x: x, y: y, z: z});
		if(block) {
			if(block.typeId) {
				for(let blocks of transformers) {
					if(direction > 0) {
						for(let count = 0; count < blocks.length-1; count++) {
							if(block.typeId.includes(blocks[count])) {
								block.setPermutation(mc.BlockPermutation.resolve(blocks[count+1]));
								spawn_entity("twf_tl:time_rift", dimension, { x: block.location.x+0.5, y: block.location.y, z: block.location.z+0.5 } );
								if(count == blocks.length-3) {
									let blocka = dimension.getBlock({x: x, y: y+1, z: z});
									if(blocka && blocka.typeId) {
										if(blocka.typeId.includes("air")) {
											
											blocka.setPermutation(mc.BlockPermutation.resolve(blocks[count+1]));
											spawn_entity("twf_tl:time_rift", dimension, { x: blocka.location.x+0.5, y: blocka.location.y+0.5, z: blocka.location.z+0.5 });
										}
									}
								}
								break; // Skip looping further
							}
						}
					} else if(direction < 0) {
						for(let count = blocks.length-1; count > 0; count--) {
							if(block.typeId.includes(blocks[count])) {
								block.setPermutation(mc.BlockPermutation.resolve(blocks[count-1]));
								spawn_entity("twf_tl:time_rift", dimension, { x: block.location.x+0.5, y: block.location.y, z: block.location.z+0.5 } );
								break; // Skip looping further
							}
						}				
					}
				}
			}
		}
	} catch(error) {
		
	}
}

function tick_singularity_age_area(dimension, context) {
	const singularities = dimension.getEntities( { type: "twf_tl:singularity" } );
	if(singularities) {
		const chance = gvfo(context, ["chance"]);	// Determines how often to "flicker"
		const entities = gvfo(context, ["entities"]);
		for (let singularity of singularities) {
			if(Math.random() < chance) {
				age_area_plan(dimension, 
					{x: singularity.location.x-C("SINGULARITY_RADIUS"), y: singularity.location.y-C("SINGULARITY_RADIUS"),z: singularity.location.z-C("SINGULARITY_RADIUS")},
					{x: singularity.location.x+C("SINGULARITY_RADIUS"), y: singularity.location.y+C("SINGULARITY_RADIUS"),z: singularity.location.z+C("SINGULARITY_RADIUS")},
					BLOCK_TRANSFORMS, C("CHANCE_SINGULARITY_BLOCK"));
			}
		}
	}
}

function tick_singularity_particles(dimension, context) {
	const singularities = dimension.getEntities( { type: "twf_tl:singularity" } );
	if(singularities) {
		const chance = gvfo(context, ["chance"]);	// Determines how often to "flicker"
		const entities = gvfo(context, ["entities"]);
		for (let singularity of singularities) {
			if(Math.random() < chance) {
				spawn_entities_in_dimension(dimension, entities, {x:singularity.location.x, y: singularity.location.y-0.5, z: singularity.location.z }, context);
			}
		}
	}
}

function tick_singularity_evaporate(dimension, context) {
	const singularities = dimension.getEntities( { type: "twf_tl:singularity" } );
	if(singularities) {
		const chance = gvfo(context, ["chance"]);	// Determines how often to "flicker"
		for (let singularity of singularities) {
			if(Math.random() < chance) {
				// There's no player object to tell about this. Do we need a broadcast channel?
				play_sound(singularity, gvfo(context, ["notify","sounds"]));
				singularity.kill();
			}
		}
	}
}

function tick_tnt_density_to_singularity(dimension, context) {
	// Checks if there's a critical density of exploding TNT that may cause a singularity
	const check_exploding_tnt_chance = gvfo(context, ["chance"]);	// When to check, always (not set)
	if(!(!check_exploding_tnt_chance || Math.random() < check_exploding_tnt_chance)) return;
	
	let tnt_exploding = dimension.getEntities( { type: "minecraft:tnt" } );
	// Find out how many TNTs are close to each other. If there's a bunch... summon singularity
	for (let tnt of tnt_exploding) {
		let result = dimension.getEntities( { 
			type: "minecraft:tnt", 
			location: tnt.location,
			maxDistance: TNT_RADIUS} );
		if(result.length >= C("TNT_CRITICAL_MASS")) {
			let entities = gvfo(context, ["entities"]);
			spawn_entities_in_dimension(dimension, entities, tnt.location, context);
			break;
		}
		if(new Date().getTime() - run_start_ts > time_limit) return;
	}
}

function tick_player_in_portal_block(player, context) {
	let block = player.dimension.getBlock(player.location);
	if(block) {
		if(block.typeId.includes("portal")) {
			attach_leach_to_player(player, 3);
			notify(player, context, undefined);
		}
	}
}

function tick_player_timeline_low(player, context) {
	// Approaching end-of-timeline
	let tl = player.getDynamicProperty(C("PROP_PLAYER_TIME_REMAINING"));
	let threshold = player.getDynamicProperty(C("PROP_ALERT_THRESHOLD"));
	if(tl > C("MIN10")) {	// Upper bound for alerting
		if(threshold != C("MIN10")) {
			player.setDynamicProperty(C("PROP_ALERT_THRESHOLD"), C("MIN10"));
		}
	}
	if( tl > 0) {
		if( tl < C("MIN10") && threshold == C("MIN10")) {
			// title_alert(player, String("10 Minutes"), "Lifetime Remaining");
			player.setDynamicProperty(C("PROP_ALERT_THRESHOLD"), C("MIN1"));
			notify(player, gvfo(context, ["MIN1","notify"]));
		} else if( tl < C("MIN1") && threshold == C("MIN10")) {
			// title_alert(player, String("1 Minute"), "Lifetime Remaining");
			player.setDynamicProperty(C("PROP_ALERT_THRESHOLD"), C("SEC20"));
			notify(player, gvfo(context, ["MIN1","notify"]));
		} else if( tl < C("SEC20") && threshold == C("SEC20")) {
			title_alert(player, String("20 Seconds"), "Lifetime Remaining");
			player.setDynamicProperty(C("PROP_ALERT_THRESHOLD"), C("SEC10"));
			notify(player, gvfo(context, ["SEC20","notify"]));
		} else if( tl < C("SEC10") && threshold == C("SEC10")) {
			//title_alert(player, String("10 Seconds"), "Lifetime Remaining");
			player.setDynamicProperty(C("PROP_ALERT_THRESHOLD"), C("SEC9"));
			notify(player, gvfo(context, ["SEC10","notify"]));
		} else if( tl < C("SEC9") && threshold == C("SEC9")) {
			// title_alert(player, String("9 Seconds"), "Lifetime Remaining");
			player.setDynamicProperty(C("PROP_ALERT_THRESHOLD"), C("SEC8"));
			notify(player, gvfo(context, ["SEC9","notify"]));
		} else if( tl < C("SEC8") && threshold == C("SEC8")) {
			//title_alert(player, String("8 Seconds"), "Lifetime Remaining");
			player.setDynamicProperty(C("PROP_ALERT_THRESHOLD"), C("SEC7"));
			notify(player, gvfo(context, ["SEC8","notify"]));
		} else if( tl < C("SEC7") && threshold == C("SEC7")) {
			//title_alert(player, String("7 Seconds"), "Lifetime Remaining");
			player.setDynamicProperty(C("PROP_ALERT_THRESHOLD"), C("SEC6"));
			notify(player, gvfo(context, ["SEC7","notify"]));
		} else if( tl < C("SEC6") && threshold == C("SEC6")) {
			//title_alert(player, String("6 Seconds"), "Lifetime Remaining");
			player.setDynamicProperty(C("PROP_ALERT_THRESHOLD"), C("SEC5"));
			notify(player, gvfo(context, ["SEC6","notify"]));
		} else if( tl < C("SEC5") && threshold == C("SEC5")) {
			//title_alert(player, String("5 Seconds"), "Lifetime Remaining");
			player.setDynamicProperty(C("PROP_ALERT_THRESHOLD"), C("SEC4"));
			notify(player, gvfo(context, ["SEC5","notify"]));
		} else if( tl < C("SEC4") && threshold == C("SEC4")) {
			//title_alert(player, String("4 Seconds"), "Lifetime Remaining");
			player.setDynamicProperty(C("PROP_ALERT_THRESHOLD"), C("SEC3"));
			notify(player, gvfo(context, ["SEC3","notify"]));
		} else if( tl < C("SEC3") && threshold == C("SEC3")) {
			// title_alert(player, String("3 Seconds"), "Lifetime Remaining");
			player.setDynamicProperty(C("PROP_ALERT_THRESHOLD"), C("SEC2"));
			notify(player, gvfo(context, ["SEC3","notify"]));
		} else if( tl < C("SEC2") && threshold == C("SEC2")) {
			// title_alert(player, String("2 Seconds"), "Lifetime Remaining");
			player.setDynamicProperty(C("PROP_ALERT_THRESHOLD"), C("SEC1"));
			notify(player, gvfo(context, ["SEC2","notify"]));
		} else if( tl < C("SEC1") && threshold == C("SEC1")) {
			// title_alert(player, String("1 Second"), "Lifetime Remaining");
			player.setDynamicProperty(C("PROP_ALERT_THRESHOLD"), C("MIN10"));
			notify(player, gvfo(context, ["SEC1","notify"]));
		}
	}	
}

function tick_player_timeline_gone(player, context) {
	// Check if the Player's TIMELINE has run out.
	let iters = get_dynamic_property_with_default(player, C("PROP_PLAYER_ITERATIONS"), 0);
	if(iters % C("CHECK_TIMELINE_EXPIRY") == 0){
		let gm = player.getGameMode();
		if(player.getDynamicProperty(C("PROP_PLAYER_TIME_REMAINING")) <= 0) {
			if(gm != "spectator") {
				player.setDynamicProperty(C("PROP_PLAYER_NORMAL_GAMEMODE"), gm);	// Save regular gamemode
				player.setGameMode("spectator");
				// title_alert(player, "-={TIMELINE END}=-", "§cNO Lifetime Remaining");
				notify(player, gvfo(context, ["timesup","notify"]));
			}
		} else {
			let gm_old = player.getDynamicProperty(C("PROP_PLAYER_NORMAL_GAMEMODE"));
			if(gm_old && gm_old != gm) {
				player.setGameMode(gm);
				player.setDynamicProperty(C("PROP_PLAYER_NORMAL_GAMEMODE"), undefined); // Don't fight OP settings. 
				// title_alert(player, "-={TIMELINE REFRESH}=-", "Lifetime Restored");
				notify(player, gvfo(context, ["restore","notify"]));
			}
		}
	};		
}

function tick_player_inventory(player, context) {
	let player_inv = undefined;
	const base_timeline_delta = -1.0; // 1 quantum loss per tick.
	player_inv = convert_inventory_to_map(player); 
	let timeline = base_timeline_delta;	
	let iters = get_dynamic_property_with_default(player, C("PROP_PLAYER_ITERATIONS"), 0);

	// Check for buffs and parasites	
	for(let [key, val] of TIME_TABLE) {
		let bug = player_inv.get(NS+key);
		if(bug) {
			// Contribution to the timeline delta?
			if(iters % val[0] == 0) {
				timeline +=  bug[2] * val[1];
				// mc.world.sendMessage(String(val[0]))
				// Chance of lifecycle event (aging, breeding)
				if(val.length > 2) { // lifecycle event rule
					// mc.world.sendMessage(String(val[2][1]*bug[2]));
					if(Math.random() < val[2][1]*bug[2]) {
						deplete_item_search(player, NS+key);
						let qty = val[2][2]+Math.round(Math.random()*(val[2][3]-val[2][2]));
						if(qty > 0) {
							let item = new mc.ItemStack(NS+val[2][0], qty);
							player.dimension.spawnItem(item, player.location);
							// notify
						} else {
							if(val.length > 3) {
								if(val[3]) {	// Do nothing if undefined
									let item = new mc.ItemStack(NS+val[3], 1);
									player.dimension.spawnItem(item, player.location);
									// notify
								}
							} else {
								let item = new mc.ItemStack(NS+"time_residue", 1);
								player.dimension.spawnItem(item, player.location);
								// notify
							}
						}
					}
				}
			}
		}
		
	}

	// Check for the influence of dimensions.
	//	End is timeless
	//	In the Nether, time changes are compressed
	if(player.dimension == dimensions[1]) { // NETHER
		timeline = timeline * C("TIMESCALER_NETHER");
	}
	if(player.dimension == dimensions[2]) { // THE END
		timeline = timeline * C("TIMESCALER_THE_END");
	}
	
	if(timeline != 0) {
		const HORIZON = C("SINGULARITY_HORIZON");
		// Check for any singularity contributions
		let singularity_ratio = 1.0;
		let singularity_avg_dist = 0;
		let distance_p2 = undefined;
		let invert = false;
		let singularities = player.dimension.getEntities( { type: "twf_tl:singularity" } );

		let player_near_singularity = false;
		for (let singularity of singularities) {
			// What is the distance between two points?
			distance_p2 = distance_between(singularity.location, player.location);
			// If the Player is within 1x chunk of the Singularity then there is an inversion of dt
			if(distance_p2 < C("SINGULARITY_RADIUS")) {
				player_near_singularity = true;
				invert = true;
				singularity_avg_dist += distance_p2/2; // Within horizon, effect of distance is squished
			} else {
				singularity_avg_dist += distance_p2;
			}
		}
		if(singularities.length > 0) {
			singularity_avg_dist = singularity_avg_dist / singularities.length;
			singularity_ratio = singularity_avg_dist / HORIZON; // Max range of singularity effects
		}
		
		timeline = timeline * singularity_ratio;

		if(invert) {
			timeline = -timeline;
		}
		// end Singularity effect handling.
		
		mc.world.sendMessage("TL: "+String(Math.floor(timeline)))
		
		timeline += get_dynamic_property_with_default(player, C("PROP_PLAYER_TIME_REMAINING"), C("LIFETIME_DURATION"));
		
		player.setDynamicProperty(C("PROP_PLAYER_TIME_REMAINING"), timeline);
		
		if(player_near_singularity) {
			const chance_backtrack = C("CHANCE_BACKTRACK_PARADOX") * player.getDynamicProperty(C("PROP_PLAYER_PARADOX"));
			if(Math.random() <= chance_backtrack) {
				player_backtrack(player);
			}
		}
	}
	
	
	if(iters % C("CHECK_TIME_GEM_REFRESH") == 0){
		let tl_gem_type_idx = (Math.floor(timeline/C("LIFETIME_DURATION") * C("TIMELINE_GEMS").length))%C("TIMELINE_GEMS").length; // There are 10 gem colours
		if(tl_gem_type_idx < 0) {
			tl_gem_type_idx = 0;
		} else if(timeline >  C("LIFETIME_DURATION")) {
			tl_gem_type_idx = C("TIMELINE_GEMS").length -1;
		}
		if(timeline < 0) tl_gem_type_idx = 0;
		// Find and replace any time_gems in the inventory with the correct variant
		replace_all_item_search_loose(player, NS+"time_gem_", C("TIMELINE_GEMS")[tl_gem_type_idx]);

		tl_gem_type_idx = (Math.floor(timeline/C("LIFETIME_DURATION") * C("TIMELINE_FLOWERS").length))%C("TIMELINE_FLOWERS").length; // There are 10 flower colours
		if(tl_gem_type_idx < 0) {
			tl_gem_type_idx = 0;
		} else if(timeline >  C("LIFETIME_DURATION")) {
			tl_gem_type_idx = C("TIMELINE_FLOWERS").length -1;
		}
		// Find and replace any timeline_flowers in the inventory with the correct variant
		replace_all_item_search_loose(player, NS+"timeline_flower_", C("TIMELINE_FLOWERS")[tl_gem_type_idx]);
	}	
}

function tick_player_in_time_crystal_block(player, context) {
	let block = player.dimension.getBlock(player.location);
	if(block) {
		if(block.typeId.includes("crystal")) {
			if(Math.random() < C("CHANCE_OF_TICK")) { // TODO: Check if player has free slot
				spawn_entity("twf_tl:time_worm_pupal", player.dimension, { x: block.location.x+0.5, y: block.location.y, z: block.location.z+0.5 });
				player.runCommand("/setblock ~ ~ ~ minecraft:air");
				notify(player, context, undefined);
			}
		}
	}	
}

function tick_player_in_grassy_block(player, context) {
	let block = player.dimension.getBlock(player.location);
	if(block) {
		if(block.typeId.includes("grass") || block.typeId.includes("bush")) {
			if(Math.random() < C("CHANCE_OF_TICK")) { // TODO: Check if player has free slot
				let item = new mc.ItemStack(NS+"time_parasite_larva", 1 + Math.round(Math.random()*16));
				player.dimension.spawnItem(item, player.location); // TODO: Put this up in the inventory
				player.runCommand("/setblock ~ ~ ~ minecraft:air");
				notify(player, context, undefined);
			}
		}
	}
}

function player_break_block_handler(event, context) {
	const block = event.block;

	if(block && !block.typeId.includes(":air")) {
		const player = event.player;
		let break_history = player_break_block.get(player.id);
		if(break_history) {
			if(break_history.length >= C("MAX_BREAK_HISTORY")) {
				break_history.pop(); // Discard one
			}
			break_history.unshift([event.player.dimension, event.block.location, event.block.permutation]); // add
		} else { // new
			player_break_block.set(player.id, [[event.player.dimension, event.block.location, event.block.permutation]]);
		}
	}
}

function attach_leach_to_player(player, qty) {
	if(qty > 0) {
		let item = new mc.ItemStack(NS+"time_leach", 1+Math.round(Math.random()*(qty-1)));
		player.dimension.spawnItem(item, player.location);
	}
}

function on_use_chord(player, context) {
	let timeline = get_dynamic_property_with_default(player, C("PROP_PLAYER_TIME_REMAINING"), C("LIFETIME_DURATION"));
	if(!timeline) {
		timeline = get_dynamic_property_with_default(player, C("PROP_PLAYER_TIME_REMAINING"), C("LIFETIME_DURATION"));
	}
	player.setDynamicProperty(C("PROP_PLAYER_TIME_REMAINING"), C("CHORD_QUANTA")+timeline);

	deplete_item_search(player, gvfo(context, ["what"]));
	
	notify(player, context, undefined);
}

function on_use_time_editor(player, context) {
	let timeline = get_dynamic_property_with_default(player, C("PROP_PLAYER_TIME_REMAINING"), C("LIFETIME_DURATION"));
	if(!timeline) {
		timeline = get_dynamic_property_with_default(player, C("PROP_PLAYER_TIME_REMAINING"), C("LIFETIME_DURATION"));
	}
	if(timeline > C("CHORD_QUANTA")) {
		let item = new mc.ItemStack(NS+"time_chord", 1);
		player.dimension.spawnItem(item, player.location);
		player.setDynamicProperty(C("PROP_PLAYER_TIME_REMAINING"), timeline - C("CHORD_QUANTA"));
		notify(player, context, undefined);
	}	
}

function player_backtrack_store(player, dimension, location) {
	const loc = JSON.stringify({d: dimension.id, x: location.x, y: location.y, z: location.z });
	for(let i= 1; i < PROPS_PLAYER_BACKTRACK.length; i++) {
		player.setDynamicProperty(PROPS_PLAYER_BACKTRACK[i], player.getDynamicProperty(PROPS_PLAYER_BACKTRACK[i-1]));
	}	// Pop old value
	player.setDynamicProperty(PROPS_PLAYER_BACKTRACK[0], loc); // Insert new value
	// particle_at_loc(dimension, "twf_tl:wormhole", player.location)
}

function player_backtrack(player) {
	// Backtrack the player's location by taking the player to one of the locations they were in the past
	const idxs = [];
	for(let i = 0; i < PROPS_PLAYER_BACKTRACK.length; i++) {
		let val = player.getDynamicProperty(PROPS_PLAYER_BACKTRACK+String([i]));
		if(val != undefined) idxs.push(val);
	}
	if(idxs.length > 0) {
		let loc = JSON.parse(idxs[Math.floor(Math.random()*idxs.length)]);
		if(player.dimension.id == loc.d) {
			notify( player, gvfo(PRODUCT, ["player_backtrack", "before"]), undefined);
			player.teleport({x: loc.x, y: loc.y, z: loc.z});
			notify( player, gvfo(PRODUCT, ["player_backtrack", "after"]), undefined);
			return true;
		}
	}
	return false;
}

function on_use_worm_ring(player, context) {
	try {
		let dim_blocks = player_break_block.get(player.id);
		if(dim_blocks) {
			let dim_block = dim_blocks.shift();
			if(dim_block && dim_block[2]) {
				let block = dim_block[0].getBlock(dim_block[1]);
				block.setPermutation(dim_block[2]);
				deplete_item_search(player, block.typeId); // If there's one in the inventory, remove it
				// dim_block[0].runCommand("/kill @e[type=Item]"); // Avoid paradox?
				incrementDynamicPropertyWithInitialise(player, C("PROP_PLAYER_PARADOX")); // Messing with time has consequences!!!
				notify(player, context, { x: block.location.x+0.5, y: block.location.y, z: block.location.z+0.5 });
				
				const chance_backtrack = C("CHANCE_BACKTRACK_PARADOX") * player.getDynamicProperty(C("PROP_PLAYER_PARADOX"));
				
				if(Math.random() <= chance_backtrack) {
					player_backtrack(player);
				} else if(Math.random() <= C("CHANCE_BACKTRACK_STORE")) {
					player_backtrack_store(player, player.dimension, player.location);
				}
				
				if(Math.random() < C("CHANCE_LEACH")) {
					spawn_entity("twf_tl:time_leach", player.dimension, { x: block.location.x+0.5, y: block.location.y+1, z: block.location.z+0.5 });
				}
				
				// ToDo: Particles and sound flair at the rolled back location.
				// ToDo: paradox counter...
			}
		}
	} catch(error) {
		player.sendMessage(String(error));
	}
}

function guide_book_show(player) {
	const PAGE_NAME = "guide.start";
	let this_form = new_action_form(PAGE_NAME);

	this_form.title("TIMELINE: "+String( Math.floor(player.getDynamicProperty(C("PROP_PLAYER_TIME_REMAINING")))));
	
	this_form.button({rawtext: [{translate: NS+PAGE_NAME+".button",with: ["\n"]}]}); // Button 0
	this_form.show(player).then((response) => {
	});
};

function set_time_crystals_in_world(event, context) {
	let x = Math.floor(event.sourceEntity.location.x);
	let y = Math.floor(event.sourceEntity.location.y);
	let z = Math.floor(event.sourceEntity.location.z);

	let steps = 1 + Math.round(Math.random()*5);

	for(let i = 0; i < steps; i++) {
		let radius = Math.round(Math.random()*1);
		event.sourceEntity.runCommand("/fill "+String(x-radius)+" "+String(y-radius)+" "+String(z-radius)+" "+String(x+radius)+" "+String(y+radius)+" "+String(z+radius)+" twf_tl:time_crystal replace minecraft:air");
		x += 1-Math.round(Math.random()*2);
		y += 1-Math.round(Math.random()*2);
		z += 1-Math.round(Math.random()*2);
	}
	
	// Notify() would use the context for notify instructions if it was needed.
	notify(event.sourceEntity, context, undefined);
	
	event.sourceEntity.kill();
}

function time_leach_hurt_player(event, context){
	if (!(event.hurtEntity instanceof mc.Player)) return;
	if (event.damageSource.cause !== "entityAttack") return;
	attach_leach_to_player(event.hurtEntity, 1); // TODO: Sounds
	event.damageSource.damagingEntity.runCommand("/event entity @s twf_tl:despawn");
	notify(event.hurtEntity, context, undefined);
}

function time_snail_hurt_player(event, context){
	if (!(event.hurtEntity instanceof mc.Player)) return;
	if (event.damageSource.cause !== "entityAttack") return;
	for(let bonk of C("SNAIL_FOOD")) {
		if(deplete_item_search(event.hurtEntity, bonk)) {
			notify(event.hurtEntity, context, undefined);
			break;
		}
	}
}


/*  ===========================================
	Handle running the product
*/

let iteration = 0;
let dimensions = undefined;	// Global scope

mc.system.runInterval(() => {
   try {
       run_each_frame(C("TTL"));
   } catch(error) {
       if(DEBUG) mc.world.sendMessage("["+NS+"] Error in mc.system.runInterval: "+String(error)+" "+String(error.stack));
   }
}, 1);

function each_handler(ttl, run_start_ts, context_name, subject) {
	const tick_defs = gvfo(PRODUCT, [context_name]);

	for(let tick_def of tick_defs) {
		
		for(const [key, value] of Object.entries(tick_def)) {
			const ticks = gvfo(value, ["ticks"]);
			
			if(iteration % ticks == 0) {	// Only run repeating actions on their proscribed schedule
				const action = gvfo(value, ["action"]);
				
				if(action) {
					try {
						action(subject, value);
					} catch(error) {
						if(DEBUG) mc.world.sendMessage("["+NS+"] Error in run_each_frame handler action: "+String(error)+" "+String(error.stack));
					}
				}
			}
		}
		if(new Date().getTime() - run_start_ts > ttl) return; // Exit if exceeded budget	
	}		
}

function run_each_player(ttl, run_start_ts) {
	// Look at the product and do whatever is required
	let players_processed_flag = false;
	let iters = undefined;
	const players = mc.world.getPlayers();
	for ( let player of players ) {
		if(!players_processed.get(player.name)) {
			each_handler(ttl, run_start_ts, "each_player", player);
			
			iters = get_dynamic_property_with_default(player, C("PROP_PLAYER_ITERATIONS"), 0);
			if(!iters) iters = 0;
			iters++;
			player.setDynamicProperty(C("PROP_PLAYER_ITERATIONS"), iters);
			players_processed.set(player.name, player);					
			players_processed_flag = true;
		}
	}
	if(!players_processed_flag) {	// Nobody was pending
		players_processed.clear(); // = new Map();	// Purge all old tracked players.
	}
}

function run_each_dimension(ttl, run_start_ts) {
	// Look at the product and do whatever is required
	for(let dimension of dimensions) {
		each_handler(ttl, run_start_ts, "each_dimension", dimension);
	}
}

function run_each_frame(ttl) {
	const run_start_ts = new Date().getTime();
	iteration++;
	
	if(!dimensions) {	// initialisation
		dimensions = [ mc.world.getDimension("overworld"), mc.world.getDimension("nether"), mc.world.getDimension("the_end") ];
	}
	
	const tick_defs = gvfo(PRODUCT, ["on_tick"]);
	for(let tick_def of tick_defs) {
		const ticks = gvfo(tick_def, ["ticks"]);
		if(iteration % ticks == 0) {	// Only run repeating actions on their proscribed schedule
			const action = gvfo(tick_def, ["action"]);
			if(action) {
				try {
					action();
				} catch(error) {
					if(DEBUG) mc.world.sendMessage("["+NS+"] Error in run_each_frame action: "+String(error)+" "+String(error.stack));
				}
			}
		}
		if(new Date().getTime() - run_start_ts > ttl) return; // Exit if exceeded budget
	}
	
	// Run any time-scheduled tasks. You add these future-running tasks in your functions.
	while(temporal_extruder.peek()?.targetTick <= mc.system.currentTick) { // Yes there is work due or past
		const next_task = temporal_extruder.pop();
		try {
			next_task.callback(ttl, run_start_ts, PRODUCT);
		} catch(error) {
			if(DEBUG) mc.world.sendMessage("["+NS+"] Error in run_each_frame action: "+String(error)+" "+String(error.stack));
		}
		
		if(new Date().getTime() - run_start_ts > ttl) return; // Exit if exceeded budget
	}
}


/*  ===========================================
	Generic handlers for ad-hoc events
*/

// This TWF Framework entry points

function notify(player, context, location) {
	// player.sendMessage(JSON.stringify(context))
	let notify = gdpwd(player, gvfo(PRODUCT, ["notifications","key"]), true);
	if(notify) {
		const msg = gvfo(context, ["notify", "msg"]);
		let desc = gvfo(context, ["notify", "description"]);
		
		if(msg) {
			if(desc === undefined) desc = "";

			if(gdpwd(player, gvfo(PRODUCT, ["notifications","key_msg"]), true) ) {
				player.sendMessage(gvfo(PRODUCT, ["notifications","prefix"])+" "+text_flair(msg)+" "+desc);
			}
			if( gdpwd(player, gvfo(PRODUCT, ["notifications","key_title"]), true) ) {
				player.onScreenDisplay.setTitle(text_flair(msg), {
					stayDuration: gvfo(context, ["notify", "duration"]),
					fadeInDuration: 2,
					fadeOutDuration: 4,
					subtitle: text_flair(desc)
				});
			}
		}
		
		if( gdpwd(player, gvfo(PRODUCT, ["notifications","key_particle"]), true) ) {
			const particles = gvfo(context, ["notify", "particles"]);
			if(particles) {
				play_particle(player, particles);
			}
		}		
		
		if( gdpwd(player, gvfo(PRODUCT, ["notifications","key_sound"]), true) ) {
			const sounds = gvfo(context, ["notify", "sounds"]);
			if(sounds) {
				play_sound(player, sounds);
			}
		}
		
		const entities = gvfo(context, ["notify", "entities"]);
		if(entities) {
			spawn_entities(player, entities, location, context);
		}
		
		const items = gvfo(context, ["notify", "items"]);
		if(items) {
			give_items_to_player(player, items);
		}		
	}
}

function spawn_entities(player, entities, location, context) {
	for(let entity_def of entities) {
		let what = gvfo(entity_def, ["what"]);
		
		if(what) {
			let ntt = undefined;		
			if(location) {
				ntt = spawn_entity(what, player.dimension, location);
			} else {	// 
				ntt = spawn_entity(what, player.dimension, player.location);
			}
			if(ntt) {	// Handle flairs
				
				let sounds = gvfo(entity_def, ["notify", "sounds"]);
				if(sounds) {
					play_sound(ntt, sounds);
				}
				let particles = gvfo(entity_def, ["notify", "particles"]);
				if(particles) {
					play_particle(ntt, particles);
				}
			}				
		}
	}
}

function spawn_entities_in_dimension(dimension, entities, location, context) {
	for(let entity_def of entities) {
		let what = gvfo(entity_def, ["what"]);
		
		if(what) {
			let ntt = undefined;		
			ntt = spawn_entity(what, dimension, location);
			if(ntt) {	// Handle flairs
				
				let sounds = gvfo(entity_def, ["notify", "sounds"]);
				if(sounds) {
					play_sound(ntt, sounds);
				}
				let particles = gvfo(entity_def, ["notify", "particles"]);
				if(particles) {
					play_particle(ntt, particles);
				}
			}				
		}
	}
}

function spawn_entity(entity, dimension, location) {
	try {
		return dimension.spawnEntity( entity, location );
	} catch(error) {
		if(DEBUG) mc.world.sendMessage(String(error));
	}
}

function run_action_player(subject, context, action) {
	if(subject) {
		if(typeof action === 'string') {				
			let handler = gvfo(PRODUCT, [action, "handler"]);
			if(handler) handler(subject, gvfo(PRODUCT, [action]));
		} else {
			action(subject, context);
		}
	}	
}

function run_action_event(event, context) {
	const action = gvfo(context, ["action"]);
	if(action) action(event, context);
}

// Minecraft framework event entry points

mc.world.afterEvents.itemUse.subscribe(async (event) => {
		const { source: player, itemStack } = event;
		
		// Check if there's a definition we can use
		const items = gvfo(PRODUCT, ["on_player_use_item"]);
		for(let item of items) {
			if(itemStack?.typeId.includes( gvfo(item, ["what"]))) {
				if(itemStack?.nameTag === gvfo(item, ["name"])) {
					run_action_player(player, item, gvfo(item, ["action"]));
				}
			}
		}
	});

mc.world.afterEvents.playerSpawn.subscribe(event => {
		const key = gvfo(PRODUCT, ["on_spawn_player", "tag_player", "key"]);

		if(key) {
			if(!event.player.getDynamicProperty(key)) {	// Not yet set
				run_action_player(event.player, gvfo(PRODUCT, ["on_spawn_player"]), gvfo(PRODUCT, ["on_spawn_player", "action"]));
				event.player.setDynamicProperty(key, gvfo(PRODUCT, ["on_spawn_player", "tag_player", "val"]));
			}
		}
	});

mc.world.afterEvents.entityHurt.subscribe((event) => {
		const { damageSource, hurtEntity } = event;
		if (damageSource && hurtEntity) {
			// Check if there's a definition we can use
			const hurt_defs = gvfo(PRODUCT, ["on_hurt_entity"]);
			for(let hurt_def of hurt_defs) {
				if( damageSource?.damagingEntity?.typeId.includes( gvfo(hurt_def, ["what"]))) {
					run_action_event(event, hurt_def);
				}
			}
		}
	});

mc.system.afterEvents.scriptEventReceive.subscribe((event) => {
		const events = gvfo(PRODUCT, ["on_script_event_receive"]);
		for(let evt of events) {
			run_action_event(event, evt);
		}
	});

mc.world.beforeEvents.playerBreakBlock.subscribe((event) => {
		const events = gvfo(PRODUCT, ["on_player_break_block"]);
		for(let evt of events) {
			run_action_event(event, evt);
		}
	});


/*  ===========================================
	Actions - generic framework functions
*/

function give_items(player, context) {
	// Give any items
	let items = gvfo(context, ["items"]);
	give_items_to_player(player, items);
	notify( player, context, undefined);				
}


/*  ===========================================
	Cosmetics - generic framework functions
*/

function play_sound(subject, sounds) {
	for(let sound_def of sounds) {
		let what = gvfo(sound_def, ["what"]);
		let who = gvfo(sound_def, ["who"]);
		let volume = gvfo(sound_def, ["volume"]);
		let pitch = gvfo(sound_def, ["pitch"]);

		who = "@s";
		if(pitch == "random") {
			pitch = String(	Math.round((1.1+Math.random()*0.8)*100)/100	); // 2 decimal places
		}
		let snd = C(what); // Have we been passed a list of sounds to pick one from?
		if(snd) {
			what = snd[Math.floor(Math.random()*snd.length)];
		}

		const command = "/playsound "+what+" "+who+" ~ ~ ~ "+volume+" "+pitch;
		subject.runCommand(command);
	};
}

function play_particle(entity, particles) {
	for(let particle_def of particles) {
		let what = gvfo(particle_def, ["what"]);
		let where = entity.location;

		entity.dimension.runCommand("/particle "+what+" "+String(Math.floor(where.x))+" "+String(Math.floor(where.y+1.5))+" "+String(Math.floor(where.z)));	
	}
}

/*  ==========================================
	Transform the game state - generic framework functions
*/
function give_items_to_player(player, items) {
	for(let item_def of items) {
		let item_id = gvfo(item_def, ["what"]);
		let item_qty = gvfo(item_def, ["amount"]);
		let item_name = gvfo(item_def, ["name"]);
		
		if(!item_qty) item_qty = 1;
		let item = new mc.ItemStack(item_id, item_qty);
		if(item_name) item.nameTag = item_name;
		player.dimension.spawnItem(item, player.location);
	}
}


/*	==========================================
	Utilities - transforming variables, etc. - generic framework functions
*/

function new_action_form(identifier) {
	let this_form = new mcui.ActionFormData();
	this_form.title({rawtext: [{translate: NS+identifier+".title",with: ["\n"]}]});
	this_form.body({rawtext: [{translate: NS+identifier+".body",with: ["\n"]}]});
    // this_form.button({rawtext: [{translate: NS+identifier+".button",with: ["\n"]}]}) // Button 0
	
	return this_form;
}

function dynpropkey(name) {
	const v = C("DYNPROPKEYS");
	if(name in v) return name;
}

function constant(name) { 
	return gvfo(PRODUCT, ["constants", name]); 
}

function get_value_from_obj(obj, keys) {
	// Takes a list of strings defining a path in an object
	// Returns undefined if any of the keys are undefined
	// Returns the value otherwise
	try {
		let context = obj
		for(let o of keys) {
			// if(DEBUG) mc.world.sendMessage("Context: "+String(o));
			context = context[o];
			// if(DEBUG) mc.world.sendMessage("Context: "+JSON.stringify(context));
		}
		return context;
	} catch(error) {}
	return undefined;
}

function get_dynamic_property_with_default(player, key, def_val) {
	let prop = player.getDynamicProperty(key);
	if(prop == undefined) {
		prop = def_val;
		player.setDynamicProperty(key, prop);
	}
	return prop
}
const gdpwd = get_dynamic_property_with_default;

function incrementDynamicPropertyWithInitialise(player, key) {
	let prop = player.getDynamicProperty(key);
	if(!prop) prop = 0;
	prop++;
	player.setDynamicProperty(key, prop);
	return prop;
}

function text_flair(msg) {
	if(msg) {
		if(msg[0] != '§') {
			const cols = ["§c","§6","§e","§a","§b","§a","§e","§6","§c"] // ,"§r"
			// Add some interest to the msg with colour
			let result = ""
			let idx = Math.floor(Math.random()*cols.length)
			for(let c of msg) {
				result += cols[idx%cols.length] + c;
				idx++;
			}
			return result+"§r";
		}
	}
	return msg;
}

function distance_between(p1, p2) {
	let result = Math.sqrt((p2.x - p1.x)**2 + (p2.y - p1.y)**2 + (p2.z - p1.z)**2);
	return result;
};

function now() {
	return mc.system.currentTick;
}

function random_integer(min, max) {
	let val = Math.floor(Math.random()*(max-min));
	return min+val;
}

function roll_dice(dice_size, dice_num) {
	let val = 0
	
	for(let i=0; i < dice_num; i++) {
		val += random_integer(1, dice_size) // 1d6
	}
	return val;
}

function make_location_key(dim, loc) {
	return String(dim)+" "+String(Math.floor(loc.x))+" "+String(Math.floor(loc.y))+" "+String(Math.floor(loc.z));
};

/* INVENTORY START */

function convert_inventory_to_map(player) {
	// Sweep through the inventory, making the 
	const inv_map = new Map();
	const inv = player.getComponent( 'inventory' ).container;
	if(!inv) return undefined;
	let itm = undefined;
	let itm_val = undefined;
	let slots = undefined;
	let qty = undefined;
	for(let slot = 0; slot < inv.size; slot++) {	// Look through the player's inventory
		itm = inv.getItem(slot);	// Container slots may contain things. Get it if present.
		if(itm) {	// Not undefined
			qty = itm.amount;	// The quantity of this item in this slot
			itm_val = inv_map.get(itm.typeId);	// Do we already have a record of this item in the map?
			if(itm_val) { // Item exists in the map
				slots = itm_val[1];	// Record which slot we found this in
				slots.push(slot);
				qty += itm_val[2];	// Adjust the total amount in this inventory
				inv_map.set(itm.typeId, [itm, slots, qty]);	// Replace the current record
			} else {
				inv_map.set(itm.typeId, [itm, [slot], qty]);	// Create a new record
			}
		}
	}
	return inv_map;
}

function find_item_in_player_inventory(player, itemname) {
	let inv = player.getComponent( 'inventory' ).container;
	if(inv) {
		return find_item_in_inventory(inv, itemname);
	};
	return undefined;
};

function find_item_in_inventory(inv, itemname) {
	// for(let slot = inv.size-1; slot >= 0; slot--) {
	for(let slot = 0; slot < inv.size; slot++) {
		let itm = inv.getItem(slot)
		if(itm) {
			if(itm.typeId == itemname) {
				return slot;
			};
		};
	};
	return undefined;
};

function find_item_in_inventory_loose(inv, itemname) {
	// for(let slot = inv.size-1; slot >= 0; slot--) {
	for(let slot = 0; slot < inv.size; slot++) {
		let itm = inv.getItem(slot)
		if(itm) {
			if(itm.typeId.includes(itemname)) {
				return slot;
			};
		};
	};
	return undefined;
};

function deplete_item_search(player, itemname) {
	let inv = player.getComponent( 'inventory' ).container;
	if(inv) {
		let found_slot = find_item_in_inventory(inv, itemname);
		if(found_slot !== undefined) {
			let itm = inv.getItem(found_slot)
			if(itm) {
				const runId = mc.system.runInterval(() => {
					if(itm.amount == 1) inv.setItem(found_slot);
					else {
						let amm = itm.amount;
						inv.setItem(found_slot, new mc.ItemStack(itemname, amm - 1));
					};
					mc.system.clearRun(runId);
				}, 1);
				return true;
			};
		};
	};
	return false;
}

function replace_all_item_search_loose(player, itemname, replacewithitem) {
	let inv = player.getComponent( 'inventory' ).container;
	let replaced = false
	if(inv) {
		for(let slot = 0; slot < inv.size; slot++) {
			let itm = inv.getItem(slot)
			if(itm) {
				if(itm.typeId.includes(itemname)) {
					if(itm.amount > 0) {	// Should always be true
						inv.setItem(slot, new mc.ItemStack(replacewithitem, itm.amount));
						replaced = true
					}
				};
			};
		};		
	};
}

function deplete_item(player, itemname) {
	let inv = player.getComponent( 'inventory' ).container;
	if(inv) {
		let itm = inv.getItem(player.selectedSlotIndex);
		if(itm) {
			if(itm.typeId == itemname) {
				const runId = mc.system.runInterval(() => {
					if(itm.amount == 1) inv.setItem(player.selectedSlotIndex);
					else {
						let amm = itm.amount;
						inv.setItem(player.selectedSlotIndex, new mc.ItemStack(itemname, amm - 1));
					};
					mc.system.clearRun(runId);
				}, 1);
				return true;
			};
		};
	};
	return false;
};

function whats_in_equipment_slot(player, slot_name) {
	const equippable = player.getComponent("equippable");
	if (equippable !== undefined) {
		return equippable.getEquipment(slot_name);
	};
	return undefined;
}

/* INVENTORY END */


/* PRIORITY QUEUE */

/**
 * A Min-Heap based Priority Queue for Task objects.
 * Prioritizes objects with the smallest 'targetTick' value.
 *
 * NOTE: All stored objects must have a 'targetTick' property (number).
 */
class PriorityQueue {
    constructor() {
        this.heap = [];
    }

    /**
     * @returns The number of elements in the queue.
     */
    size() {
        return this.heap.length;
    }

    /**
     * Returns the highest-priority element (smallest targetTick) without removing it.
     * O(1) complexity.
     */
    peek() {
        return this.heap.length > 0 ? this.heap[0] : undefined;
    }

    /**
     * Adds a new item to the queue.
     * O(log N) complexity.
     */
    push(item) {
        this.heap.push(item);
        this.bubbleUp(this.heap.length - 1);
    }

    /**
     * Removes and returns the highest-priority element (smallest targetTick).
     * O(log N) complexity.
     */
    pop() {
        if (this.heap.length === 0) {
            return undefined;
        }

        if (this.heap.length === 1) {
            return this.heap.pop();
        }

        // Swap the root (min element) with the last element
        const root = this.heap[0];
        this.heap[0] = this.heap.pop();
        this.bubbleDown(0);

        return root;
    }

    /**
     * Helper to move an element up the heap until heap property is restored.
     */
    bubbleUp(k) {
        let parent = Math.floor((k - 1) / 2);

        while (k > 0 && this.heap[k].targetTick < this.heap[parent].targetTick) {
            // Swap item with its parent using array destructuring
            [this.heap[k], this.heap[parent]] = [this.heap[parent], this.heap[k]];
            k = parent;
            parent = Math.floor((k - 1) / 2);
        }
    }

    /**
     * Helper to move an element down the heap until heap property is restored.
     */
    bubbleDown(k) {
        const length = this.heap.length;

        while (true) {
            let left = 2 * k + 1;
            let right = 2 * k + 2;
            let swapIndex = k;

            // Check left child
            if (left < length && this.heap[left].targetTick < this.heap[swapIndex].targetTick) {
                swapIndex = left;
            }

            // Check right child, prioritizing it if it's smaller than the current smallest
            if (right < length && this.heap[right].targetTick < this.heap[swapIndex].targetTick) {
                swapIndex = right;
            }

            // If the current element is the smallest, we are done
            if (swapIndex === k) {
                break;
            }

            // Perform the swap and continue bubbling down
            [this.heap[k], this.heap[swapIndex]] = [this.heap[swapIndex], this.heap[k]];
            k = swapIndex;
        }
    }
}

// --- Example Usage ---

// Define the required Task structure (just for context, not strictly needed in JS)
/*
{
    id: Symbol(),
    targetTick: number, // The key for prioritization
    callback: Function
}

// Note: You must use 'Symbol()' for a truly unique ID in the runtime
schedulerQueue.push({ id: Symbol('A'), targetTick: 50, callback: () => console.log('Task A') });
schedulerQueue.push({ id: Symbol('B'), targetTick: 10, callback: () => console.log('Task B') });
schedulerQueue.push({ id: Symbol('C'), targetTick: 100, callback: () => console.log('Task C') });
schedulerQueue.push({ id: Symbol('D'), targetTick: 30, callback: () => console.log('Task D') });

console.log('Next task due (peek):', schedulerQueue.peek()?.targetTick); // Output: 10

const nextTask = schedulerQueue.pop(); 
console.log('Popped task due:', nextTask?.targetTick); // Output: 10

console.log('Next task due (after pop):', schedulerQueue.peek()?.targetTick); // Output: 30


*/

const temporal_extruder = new PriorityQueue();
