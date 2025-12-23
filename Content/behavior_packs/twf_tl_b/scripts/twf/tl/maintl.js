//  The World Foundry

/*
	22/11/2025 - Paradox counter causes timeline backtracks
*/
import * as mc from "@minecraft/server";
import * as mcui from "@minecraft/server-ui";
const DEBUG = true
// const dimensions = [ mc.world.getDimension("overworld"), mc.world.getDimension("nether"), mc.world.getDimension("the_end") ];

const ADD_ON_NAME = "Timeline"
const NAMESPACE = "twf_tl:"
const NS = NAMESPACE
const GUIDE_BOOK_NAME = ADD_ON_NAME+" Guide"
const NOTIFY_KEY = NAMESPACE+"notify"
const MSG_PREFIX = "["+ADD_ON_NAME+"]"

// Per player timeline property names
const PROP_PLAYER_TIME_REMAINING = NAMESPACE+"timeremaining"; // Value at epoch
const PROP_PLAYER_TIME_EPOCH = NAMESPACE+"timeepoch"; // Timestamp last rate change
const PROP_PLAYER_TIME_RATE = NAMESPACE+"timerate"; // Current rate, calculated at epoch
const PROP_PLAYER_ITERATIONS = NAMESPACE+"iterations"; // Current rate, calculated at epoch
const PROP_PLAYER_PARADOX = NAMESPACE+"paradox";
const PROP_PLAYER_NORMAL_GAMEMODE = NAMESPACE+"gamemode";
const PROP_ALERT_THRESHOLD = NAMESPACE+"alert";
const PROP_PLAYER_BACKTRACK1 = NAMESPACE+"backtrack1";
const PROP_PLAYER_BACKTRACK2 = NAMESPACE+"backtrack2";
const PROP_PLAYER_BACKTRACK3 = NAMESPACE+"backtrack3";
const PROP_PLAYER_BACKTRACK4 = NAMESPACE+"backtrack4";
const PROP_PLAYER_BACKTRACK5 = NAMESPACE+"backtrack5";
const PROPS_PLAYER_BACKTRACK = [ PROP_PLAYER_BACKTRACK1, PROP_PLAYER_BACKTRACK2, PROP_PLAYER_BACKTRACK3,
								 PROP_PLAYER_BACKTRACK4, PROP_PLAYER_BACKTRACK5 ]

const PROPERTY_WIZ_BOOK_NAME = ADD_ON_NAME+" Property Wizard"

// abilities - Time line / Life time per-player stats keys
const STAT_LIFETIME_START = NS+"lifetime_start"			// Set at initial world spawn
const STAT_LIFETIME_DURATION = NS+"lifetime_duration"	// Baseline number of ticks to live
const STAT_LIFETIME_ADJUSTMENTS = NS+"lifetime_adjust"	// Influenced by actions
const FLAG_PLAYER_LIFETIME_EXPIRED = NS+"lifetime_expired_flag" // Set true when nett lifetime falls to 0

const LIFETIME_DURATION = 24000*50 // 1 ingame day is 20 mins. x 50 is 1000 minutes, about 2 business days (16 2/3 hours)
const CHORD_QUANTA = 4200
const CHANCE_OF_TICK = 0.03;
const CHECK_TICK_TICKS = 31;
const CHECK_TIME_GEM_REFRESH = 10;
const CHECK_TIMELINE_EXPIRY = 301;

const CHANCE_SINGULARITY_BLOCK = 0.8;
const CHANCE_OF_ITEM_REVERT = 0.01;

const CHANCE_BACKTRACK_STORE = 0.01;
const CHANCE_BACKTRACK_PARADOX = 0.0001;

const CHANCE_LEACH = 0.3;

// const tick_timestamps = [];
const TIMESCALER_NETHER = 8;
const TIMESCALER_THE_END = 0.0001;
const SINGULARITY_RADIUS = 16;

// Ticks constants
const MIN30 = 36000
const MIN10 = 12000
const MIN1 = 1200
const SEC20 = 400
const SEC10 = 200
const SEC9 = 180
const SEC8 = 160
const SEC7 = 140
const SEC6 = 120
const SEC5 = 100
const SEC4 = 80
const SEC3 = 60
const SEC2 = 40
const SEC1 = 20

const SOUNDS = [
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
]

function get_dynamic_property_with_default(player, key, def_val) {
	let prop = player.getDynamicProperty(key);
	if(prop == undefined) {
		prop = def_val;
		player.setDynamicProperty(key, prop);
	}
	return prop
}

function notify_player(player, msg) {
	let notify = get_dynamic_property_with_default(player, NOTIFY_KEY, true);
	if(notify) {
		player.sendMessage(MSG_PREFIX+" "+String(msg));
	}
}

function new_action_form(identifier) {
	let this_form = new mcui.ActionFormData();
	this_form.title({rawtext: [{translate: NS+identifier+".title",with: ["\n"]}]});
	this_form.body({rawtext: [{translate: NS+identifier+".body",with: ["\n"]}]});
    // this_form.button({rawtext: [{translate: NS+identifier+".button",with: ["\n"]}]}) // Button 0
	
	return this_form;
}

function now() {
	return mc.system.currentTick;
}

function player_remaining_lifetime(player) {
	const lifetime = player.getDynamicProperty(STAT_LIFETIME_DURATION) + player.getDynamicProperty(STAT_LIFETIME_ADJUSTMENTS); // NETT
	const lifetime_end = player.getDynamicProperty(STAT_LIFETIME_START) + lifetime;
	const lifetime_left = lifetime_end - now();
	
	return lifetime_left;
}

function guide_book_show(player) {
	const PAGE_NAME = "guide.start";
	let this_form = new_action_form(PAGE_NAME);
	
	// this_form.title(String( player_remaining_lifetime(player) ));
	this_form.title("TIMELINE: "+String( Math.floor(player.getDynamicProperty(PROP_PLAYER_TIME_REMAINING))))
	
	
	this_form.button({rawtext: [{translate: NS+PAGE_NAME+".button",with: ["\n"]}]}) // Button 0
	this_form.show(player).then((response) => {
	});
};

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

function title_alert(player, message, submessage) {
	player.onScreenDisplay.setTitle(message, {
			stayDuration: 100,
			fadeInDuration: 2,
			fadeOutDuration: 4,
			subtitle: submessage,
		});
	notify_player(player, message+" "+submessage);
};

function particle_at_loc(dimension, particle, loc) {
	dimension.runCommand("/particle "+particle+" "+String(Math.floor(loc.x))+" "+String(Math.floor(loc.y+0.5))+" "+String(Math.floor(loc.z)));
}

function make_location_key(dim, loc) {
	return String(dim)+" "+String(Math.floor(loc.x))+" "+String(Math.floor(loc.y))+" "+String(Math.floor(loc.z));
};

/* EVENTS */

function give_spawn_item(player, itemTypeId, qty, name) {
	const initialised_on_spawn = name + ' init';
	if(player.getDynamicProperty(initialised_on_spawn) === undefined) {
		let item = new mc.ItemStack(itemTypeId, qty);
		item.nameTag = name;
		player.dimension.spawnItem(item, player.location);
		player.setDynamicProperty(initialised_on_spawn, true);
		title_alert(player, "§8You now have a Guide§r", "")
		// Other custom properties to be initialised on first world join
	};
};

mc.world.afterEvents.playerSpawn.subscribe(event => {
	const players = mc.world.getPlayers( { playerId: event.playerId } );
		for ( let player of players ) {

			const SPAWN_INIT = NAMESPACE+"player_spawned"
			if(!player.getDynamicProperty(SPAWN_INIT)) {
				get_dynamic_property_with_default(player, STAT_LIFETIME_START, now());	// Initialise notify? to YES
				get_dynamic_property_with_default(player, STAT_LIFETIME_DURATION, LIFETIME_DURATION);	// Initialise notify? to YES
				get_dynamic_property_with_default(player, STAT_LIFETIME_ADJUSTMENTS, 0);	// Initialise notify? to YES
				get_dynamic_property_with_default(player, NOTIFY_KEY, true);	// Initialise notify? to YES
				give_spawn_item(player, "minecraft:book", 1, GUIDE_BOOK_NAME);
				give_spawn_item(player, "minecraft:book", 1, PROPERTY_WIZ_BOOK_NAME);
				
				player.setDynamicProperty(SPAWN_INIT, true);
			}
		}
	});

function incrementDynamicPropertyWithInitialise(player, key) {
	let prop = player.getDynamicProperty(key);
	if(!prop) prop = 0;
	prop++;
	player.setDynamicProperty(key, prop);
	return prop;
}

mc.world.afterEvents.itemUse.subscribe(async (event) => {
    const { source: player, itemStack } = event;
        // YOUR CODE GOES HERE });
		if (itemStack.typeId.includes("book")) {
			if (itemStack.nameTag === GUIDE_BOOK_NAME) {
				guide_book_show(player);
			};
			if (itemStack.nameTag === PROPERTY_WIZ_BOOK_NAME) {
				property_wizard_book_show(player);
			};
		};
		if (itemStack.typeId.includes("time_gem_")) {
			guide_book_show(player);
		};	
		if (itemStack.typeId.includes("chord")) {
			let timeline = get_dynamic_property_with_default(player, PROP_PLAYER_TIME_REMAINING, LIFETIME_DURATION);
			if(!timeline) {
				timeline = get_dynamic_property_with_default(player, PROP_PLAYER_TIME_REMAINING, LIFETIME_DURATION);
			}
			player.setDynamicProperty(PROP_PLAYER_TIME_REMAINING, CHORD_QUANTA+timeline);
			deplete_item_search(player, itemStack.typeId);
			player.runCommand("/playsound sounds.twf.tl.sound2 @s "+String(Math.floor(player.location.x))+" "+String(Math.floor(player.location.y))+" "+String(Math.floor(player.location.z))+" 1.0 "+String(1.3+Math.random()*0.5));
			particle_at_loc(player.dimension, "twf_tl:temporal_echo", player.location);
		};	
		if (itemStack.typeId.includes("_worm_ring")) {
			try {
				let dim_blocks = player_break_block.get(player.id);
				if(dim_blocks) {
					let dim_block = dim_blocks.shift();
					if(dim_block && dim_block[2]) {
						let block = dim_block[0].getBlock(dim_block[1]);
						block.setPermutation(dim_block[2]);
						deplete_item_search(player, block.typeId); // If there's one in the inventory, remove it
						// dim_block[0].runCommand("/kill @e[type=Item]"); // Avoid paradox?
						incrementDynamicPropertyWithInitialise(player, PROP_PLAYER_PARADOX); // Messing with time has consequences!!!
						spawn_time_rift(player.dimension, { x: block.location.x+0.5, y: block.location.y, z: block.location.z+0.5 } );
						particle_at_loc(player.dimension, "twf_tl:temporal_echo", player.location);
						// attach_leach_to_player(player, 3);
						const chance_backtrack = CHANCE_BACKTRACK_PARADOX * player.getDynamicProperty(PROP_PLAYER_PARADOX);
						
						if(Math.random() <= chance_backtrack) {
							player_backtrack(player)
						} else if(Math.random() <= CHANCE_BACKTRACK_STORE) {
							player_backtrack_store(player, player.dimension, player.location);
						}
						
						if(Math.random() < CHANCE_LEACH) {
							player.dimension.spawnEntity( "twf_tl:time_leach",
							{ x: block.location.x+0.5, y: block.location.y+1, z: block.location.z+0.5 } );
						}
						
						// ToDo: Particles and sound flair at the rolled back location.
						// ToDo: paradox counter...
					}
				}
			} catch(error) {
				
			}
		}
		if (itemStack.typeId.includes("time_editor")) {	// Create a chord
			let timeline = get_dynamic_property_with_default(player, PROP_PLAYER_TIME_REMAINING, LIFETIME_DURATION);
			if(!timeline) {
				timeline = get_dynamic_property_with_default(player, PROP_PLAYER_TIME_REMAINING, LIFETIME_DURATION);
			}
			if(timeline > CHORD_QUANTA) {
				let item = new mc.ItemStack(NS+"time_chord", 1);
				player.dimension.spawnItem(item, player.location);
				title_alert(player, "§4TImeline extracted§r", "")
				player.setDynamicProperty(PROP_PLAYER_TIME_REMAINING, timeline - CHORD_QUANTA)
				player.runCommand("/playsound sounds.twf.tl.fwoop1 @s "+String(Math.floor(player.location.x))+" "+String(Math.floor(player.location.y))+" "+String(Math.floor(player.location.z))+" 1.0 "+String(1.3+Math.random()*0.5));
				particle_at_loc(player.dimension, "twf_tl:temporal_echo", player.location);
			}
		}
    });

const SNAIL_FOOD = [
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
]
mc.world.afterEvents.entityHurt.subscribe((event) => {
	const { damageSource, hurtEntity } = event;
	if (damageSource) {
		
		if (!damageSource.damagingEntity) return;
		if ((damageSource.damagingEntity.typeId == "twf_tl:time_leach")) {
			if (!(hurtEntity instanceof mc.Player)) return;
			if (damageSource.cause !== "entityAttack") return;
			attach_leach_to_player(hurtEntity, 1); // TODO: Sounds
			damageSource.damagingEntity.runCommand("/event entity @s twf_tl:despawn");
		} else if ((damageSource.damagingEntity.typeId == "twf_tl:time_snail")) {
			if (!(hurtEntity instanceof mc.Player)) return;
			if (damageSource.cause !== "entityAttack") return;
			
			for(let bonk of SNAIL_FOOD) {
				if(deplete_item_search(hurtEntity, bonk)) break;
			}
		}
	}
})

const player_break_block_type_key = "BREAK_BLOCK_HISTORY"
const player_break_block_pos_key = "BREAK_BLOCK_POS_HISTORY"
const player_break_block = new Map();
const MAX_BREAK_HISTORY = 2000;
mc.world.beforeEvents.playerBreakBlock.subscribe(evt => {
	const block = evt.block;

	if(block && !block.typeId.includes(":air")) {
		const player = evt.player;
		let break_history = player_break_block.get(player.id);
		if(break_history) {
			if(break_history.length >= MAX_BREAK_HISTORY) {
				break_history.pop(); // Discard one
			}
			break_history.unshift([evt.player.dimension, evt.block.location, evt.block.permutation]);
		} else {
			player_break_block.set(player.id, [[evt.player.dimension, evt.block.location, evt.block.permutation]])
		}
	}
	
});

const TIMELINE_FLOWERS = [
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
]

const TIMELINE_GEMS = [
	NS+"time_gem_black",
	NS+"time_gem_red",
	NS+"time_gem_orange",
	NS+"time_gem_yellow",
	NS+"time_gem_green",
	NS+"time_gem_blue",
	NS+"time_gem_indigo",
	NS+"time_gem_violet"
]

// item, frequency, timeline delta
const LSE_CHANCE = 0.0005;
const TIME_TABLE = new Map([
	["time_leach", [20, -25]],

	["time_worm_ring", [10, 10]],
	["time_worm_adult", [5, 0.05, ["time_worm_ring", LSE_CHANCE, 1, 1]]],
	["time_worm_pupal", [4, 0, ["time_worm_adult", LSE_CHANCE, 1, 1]]],
	["time_worm_advanced", [3, 0.08, ["time_worm_pupal", LSE_CHANCE, 1, 1]]],
	["time_worm_juve", [2, 0.03, ["time_worm_advanced", LSE_CHANCE, 1, 1]]],
	["time_worm_larva", [1, 0, ["time_worm_juve", LSE_CHANCE, 0, 1]]],

	["time_parasite_larva", [1, 0, ["time_parasite_juve", LSE_CHANCE, 0, 1]]],
	["time_parasite_juve", [2, -0.1, ["time_parasite_advanced", LSE_CHANCE, 1, 1]]],
	["time_parasite_advanced", [3, -0.5, ["time_parasite_pupal", LSE_CHANCE, 1, 1]]],
	["time_parasite_pupal", [4, 0, ["time_parasite_adult", LSE_CHANCE, 1, 1]]],
	["time_parasite_adult", [5, -5, ["time_parasite_larva", LSE_CHANCE, 3, 28]]],
	
	["time_residue", [1, 0, [undefined, LSE_CHANCE, 0, 0], undefined]]
])

// const inv_array = new Array();

let iteration = 0;

function attach_leach_to_player(player, qty) {
	if(qty > 0) {
		let item = new mc.ItemStack(NS+"time_leach", 1+Math.round(Math.random()*(qty-1)));
		player.dimension.spawnItem(item, player.location); // TODO: Put this up in the inventory
		title_alert(player, "§3A new friend§r", "")
	}
}

function distance_between(p1, p2) {
	let result = Math.sqrt((p2.x - p1.x)**2 + (p2.y - p1.y)**2 + (p2.z - p1.z)**2);
	return result;
};

function player_backtrack_store(player, dimension, location) {
	const loc = JSON.stringify({d: dimension.id, x: location.x, y: location.y, z: location.z })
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
		let val = player.getDynamicProperty(PROPS_PLAYER_BACKTRACK[i]);
		if(val != undefined) idxs.push(val);
	}
	if(idxs.length > 0) {
		let loc = JSON.parse(idxs[Math.floor(Math.random()*idxs.length)])
		if(player.dimension.id == loc.d) {
			const msg = "§cA §bParadox§c sends you to §byour past§c...";
			spawn_time_rift(player.dimension, {x:player.location.x, y: player.location.y+0.5, z: player.location.z } );
			player.teleport({x: loc.x, y: loc.y, z: loc.z});
			// notify_player(player, msg)
			title_alert(player, "§c<§6{§e(§a-§b=§a-§e)§6}§c>§r", msg)
			spawn_time_rift(player.dimension, {x:player.location.x, y: player.location.y+0.5, z: player.location.z } );
			player.dimension.runCommand("/playsound sounds.twf.tl.fwoop1 @a "+String(Math.floor(loc.x))+" "+String(Math.floor(loc.y))+" "+String(Math.floor(loc.z))+" 1.0 "+String(1.3+Math.random()*0.5));
			particle_at_loc(player.dimension, "twf_tl:wormhole", {x: player.location.x, y: player.location.y+1.5, z: player.location.z })
			return true;
		}
	}
	return false
}

function process_players(run_start_ts, time_limit) {
	let players_processed_flag = false;
	let player_inv = undefined;
	// The timeline for a player can change 
	let iters = undefined;
	// For each player, check their inventory for parasites and buffs
	const players = mc.world.getPlayers();
	const base_timeline_delta = -1.0; // 1 quantum loss per tick.
	
	for ( let player of players ) {		
		if(!players_processed.get(player.name)) { // Check if we've already handled this player this cycle
			iters = get_dynamic_property_with_default(player, PROP_PLAYER_ITERATIONS, 0)
			if(!iters) iters = 0;
			iters++;
			player.setDynamicProperty(PROP_PLAYER_ITERATIONS, iters);
			
			players_processed_flag = true;	// We found a new player name to handle this tick.
			players_processed.set(player.name, player);	// This is now an old player next tick
			player_inv = convert_inventory_to_map(player); 

			let timeline = base_timeline_delta;

			
			// Check for buffs and parasites	
			for(let [key, val] of TIME_TABLE) {
				let bug = player_inv.get(NAMESPACE+key);
				if(bug) {
					// Contribution to the timeline delta?
					if(iters % val[0] == 0) {
						timeline +=  bug[2] * val[1];
						// mc.world.sendMessage(String(val[0]))
						// Chance of lifecycle event (aging, breeding)
						if(val.length > 2) { // lifecycle event rule
							// mc.world.sendMessage(String(val[2][1]*bug[2]));
							if(Math.random() < val[2][1]*bug[2]) {
								deplete_item_search(player, NAMESPACE+key);
								let qty = val[2][2]+Math.round(Math.random()*(val[2][3]-val[2][2]))
								if(qty > 0) {
									let item = new mc.ItemStack(NAMESPACE+val[2][0], qty);
									player.dimension.spawnItem(item, player.location);
									title_alert(player, "§3You feel wriggling§r", "")
								} else {
									if(val.length > 3) {
										if(val[3]) {	// Do nothing if undefined
											let item = new mc.ItemStack(NS+val[3], 1);
											player.dimension.spawnItem(item, player.location);
											title_alert(player, "§5Life finds a way§r", "")
										}
									} else {
										let item = new mc.ItemStack(NS+"time_residue", 1);
										player.dimension.spawnItem(item, player.location);
										title_alert(player, "§2Something died§r", "")
									}
								};
							};
						}
					}
				}
				
			}
			
			// Check for the influence of dimensions.
			//	End is timeless
			//	In the Nether, time changes are compressed
			if(player.dimension == dimensions[1]) { // NETHER
				timeline = timeline * TIMESCALER_NETHER;
			}
			if(player.dimension == dimensions[2]) { // THE END
				timeline = timeline * TIMESCALER_THE_END;
			}
			
			if(timeline != 0) {
				
				// Check for any singularity contributions
				let singularity_ratio = 1.0;
				let singularity_avg_dist = 0.0;
				let distance_p2 = undefined;
				let invert = false;
				let singularities = player.dimension.getEntities( { type: "twf_tl:singularity" } );
				let player_near_singularity = false;
				for (let singularity of singularities) {
					// What is the distance between two points?
					distance_p2 = distance_between(singularity.location, player.location);
					// If the Player is within 1x chunk of the Singularity then there is an inversion of dt
					if(distance_p2 < SINGULARITY_RADIUS) {
						player_near_singularity = true;
						invert = true;
						singularity_avg_dist += distance_p2/2; // Within horizon, effect of distance is squished
					} else {
						singularity_avg_dist += distance_p2;
					}
				}
				if(singularities.length > 0) {
					singularity_avg_dist = singularity_avg_dist / singularities.length;
				}
				singularity_ratio = singularity_avg_dist / 54; // Max range of singularity effects
				timeline = timeline * singularity_ratio;

				if(invert) {
					timeline = -timeline;
				}
				// end Singularity effect handling.
				
				// mc.world.sendMessage("TL: "+String(Math.floor(timeline)))
				timeline += get_dynamic_property_with_default(player, PROP_PLAYER_TIME_REMAINING, LIFETIME_DURATION);
				player.setDynamicProperty(PROP_PLAYER_TIME_REMAINING, timeline);
				if(player_near_singularity) {
					const chance_backtrack = CHANCE_BACKTRACK_PARADOX * player.getDynamicProperty(PROP_PLAYER_PARADOX);
					if(Math.random() <= chance_backtrack) {
						player_backtrack(player)
					}
				}
			}
			// TODO: The Timeline Knot stops the Player's timeline running down.
			// mc.world.sendMessage("timeline! "+String(Math.floor(timeline)))

			// Check to see if there's a chance of contracting a time-tick
			if(iters % CHECK_TICK_TICKS == 0) {
				let block = player.dimension.getBlock(player.location);
				if(block) {
					if(block.typeId.includes("grass") || block.typeId.includes("bush")) {
						if(Math.random() < CHANCE_OF_TICK) { // TODO: Check if player has free slot
							let item = new mc.ItemStack(NS+"time_parasite_larva", 1+Math.round(Math.random()*16));
							player.dimension.spawnItem(item, player.location); // TODO: Put this up in the inventory
							player.runCommand("/setblock ~ ~ ~ minecraft:air")
							title_alert(player, "§cA new friend!§r", "")
						}
					} else if(block.typeId.includes("crystal")) {
						if(Math.random() < CHANCE_OF_TICK) { // TODO: Check if player has free slot
							// let item = new mc.ItemStack(NS+"time_worm_larva", 1+Math.round(Math.random()*8));
							// player.dimension.spawnItem(item, player.location); // TODO: Put this up in the inventory
							player.dimension.spawnEntity( "twf_tl:time_worm_pupal",
					{ x: block.location.x+0.5, y: block.location.y, z: block.location.z+0.5 } );
							player.runCommand("/setblock ~ ~ ~ minecraft:air")
							title_alert(player, "§3You got worms§r", "")
						}
					} else if(block.typeId.includes("portal")) {
						attach_leach_to_player(player, 3);
					}
				}
			}
			
			if(iters % CHECK_TIME_GEM_REFRESH == 0){
				let tl_gem_type_idx = (Math.floor(timeline/LIFETIME_DURATION * TIMELINE_GEMS.length))%TIMELINE_GEMS.length; // There are 10 gem colours
				if(tl_gem_type_idx < 0) {
					tl_gem_type_idx = 0;
				} else if(timeline >  LIFETIME_DURATION) {
					tl_gem_type_idx = TIMELINE_GEMS.length -1;
				}
				if(timeline < 0) tl_gem_type_idx = 0;
				// Find and replace any time_gems in the inventory with the correct variant
				replace_all_item_search_loose(player, NS+"time_gem_", TIMELINE_GEMS[tl_gem_type_idx]);

				tl_gem_type_idx = (Math.floor(timeline/LIFETIME_DURATION * TIMELINE_FLOWERS.length))%TIMELINE_FLOWERS.length; // There are 10 flower colours
				if(tl_gem_type_idx < 0) {
					tl_gem_type_idx = 0;
				} else if(timeline >  LIFETIME_DURATION) {
					tl_gem_type_idx = TIMELINE_FLOWERS.length -1;
				}
				// Find and replace any timeline_flowers in the inventory with the correct variant
				replace_all_item_search_loose(player, NS+"timeline_flower_", TIMELINE_FLOWERS[tl_gem_type_idx]);
			}
			// Check if the Player's TIMELINE has run out.
			
			if(iters % CHECK_TIMELINE_EXPIRY == 0){
				let gm = player.getGameMode();
				if(player.getDynamicProperty(PROP_PLAYER_TIME_REMAINING) <= 0) {
					if(gm != "spectator") {
						player.setDynamicProperty(PROP_PLAYER_NORMAL_GAMEMODE, gm);	// Save regular gamemode
						player.setGameMode("spectator");
						title_alert(player, "-={TIMELINE END}=-", "§cNO Lifetime Remaining");
					};
				} else {
					let gm_old = player.getDynamicProperty(PROP_PLAYER_NORMAL_GAMEMODE);
					if(gm_old && gm_old != gm) {
						player.setGameMode(gm);
						player.setDynamicProperty(PROP_PLAYER_NORMAL_GAMEMODE, undefined); // Don't fight OP settings. 
						title_alert(player, "-={TIMELINE REFRESH}=-", "Lifetime Restored");
					}
				}
			};

			// Approaching end-of-timeline
			let tl = player.getDynamicProperty(PROP_PLAYER_TIME_REMAINING);
			let threshold = player.getDynamicProperty(PROP_ALERT_THRESHOLD);
			if(tl > MIN10) {	// Upper bound for alerting
				if(threshold != MIN10) {
					player.setDynamicProperty(PROP_ALERT_THRESHOLD, MIN10);
				}
			}
			if( tl > 0) {
				if( tl < MIN10 && threshold == MIN10) {
					title_alert(player, String("10 Minutes"), "Lifetime Remaining");
					player.setDynamicProperty(PROP_ALERT_THRESHOLD, MIN1);
				} else if( tl < MIN1 && threshold == MIN1) {
					title_alert(player, String("1 Minute"), "Lifetime Remaining");
					player.setDynamicProperty(PROP_ALERT_THRESHOLD, SEC20);
				} else if( tl < SEC20 && threshold == SEC20) {
					title_alert(player, String("20 Seconds"), "Lifetime Remaining");
					player.setDynamicProperty(PROP_ALERT_THRESHOLD, SEC10);
				} else if( tl < SEC10 && threshold == SEC10) {
					title_alert(player, String("10 Seconds"), "Lifetime Remaining");
					player.setDynamicProperty(PROP_ALERT_THRESHOLD, SEC9);
				} else if( tl < SEC9 && threshold == SEC9) {
					title_alert(player, String("9 Seconds"), "Lifetime Remaining");
					player.setDynamicProperty(PROP_ALERT_THRESHOLD, SEC8);
				} else if( tl < SEC8 && threshold == SEC8) {
					title_alert(player, String("8 Seconds"), "Lifetime Remaining");
					player.setDynamicProperty(PROP_ALERT_THRESHOLD, SEC7);
				} else if( tl < SEC7 && threshold == SEC7) {
					title_alert(player, String("7 Seconds"), "Lifetime Remaining");
					player.setDynamicProperty(PROP_ALERT_THRESHOLD, SEC6);
				} else if( tl < SEC6 && threshold == SEC6) {
					title_alert(player, String("6 Seconds"), "Lifetime Remaining");
					player.setDynamicProperty(PROP_ALERT_THRESHOLD, SEC5);
				} else if( tl < SEC5 && threshold == SEC5) {
					title_alert(player, String("5 Seconds"), "Lifetime Remaining");
					player.setDynamicProperty(PROP_ALERT_THRESHOLD, SEC4);
				} else if( tl < SEC4 && threshold == SEC4) {
					title_alert(player, String("4 Seconds"), "Lifetime Remaining");
					player.setDynamicProperty(PROP_ALERT_THRESHOLD, SEC3);
				} else if( tl < SEC3 && threshold == SEC3) {
					title_alert(player, String("3 Seconds"), "Lifetime Remaining");
					player.setDynamicProperty(PROP_ALERT_THRESHOLD, SEC2);
				} else if( tl < SEC2 && threshold == SEC2) {
					title_alert(player, String("2 Seconds"), "Lifetime Remaining");
					player.setDynamicProperty(PROP_ALERT_THRESHOLD, SEC1);
				} else if( tl < SEC1 && threshold == SEC1) {
					title_alert(player, String("1 Second"), "Lifetime Remaining");
					player.setDynamicProperty(PROP_ALERT_THRESHOLD, MIN10);
				}
			}
		}
		
		if(new Date().getTime() - run_start_ts > time_limit) break;

	}
		
	if(!players_processed_flag) {
		players_processed.clear(); // = new Map();	// Purge all old tracked players.
	}	
}


const ITEM_REVERTS = [
	["beef", "minecraft:cow"],
	["porkchop", "minecraft:pig"],
	["wool", "minecraft:sheep"],
	["ink_sac", "minecraft:squid"]
]

const TNT_RADIUS = 2;
const TNT_CRITICAL_MASS = 16;
const CHANCE_SINGULARITY_EVAPORATE = 0.0001;
let players_processed = new Map(); // Global scope
let dimensions = undefined;	// Global scope
function run_each_frame(time_limit) {
	const run_start_ts = new Date().getTime();
	iteration++;
	if(!dimensions) {	// initialisation
		dimensions = [ mc.world.getDimension("overworld"), mc.world.getDimension("nether"), mc.world.getDimension("the_end") ];
	}

	process_players(run_start_ts, time_limit);
	
	let check_singularities = Math.floor(Math.random()*4);
	let check_exploding_tnt = Math.floor(Math.random()*60);
	
	for(let dimension of dimensions) {
		if(check_singularities == 0) {
			let singularities = dimension.getEntities( { type: "twf_tl:singularity" } );

			for (let singularity of singularities) {
				if(Math.random() > 0.9) spawn_time_rift(dimension, {x:singularity.location.x, y: singularity.location.y-0.5, z: singularity.location.z } );
				
				if(Math.random() < CHANCE_SINGULARITY_EVAPORATE) {
					dimension.runCommand("/playsound sounds.twf.tl.fwoop1 @a "+String(Math.floor(singularity.location.x))+" "+String(Math.floor(singularity.location.y))+" "+String(Math.floor(singularity.location.z))+" 1.0 1.0");
					singularity.kill()
				} else {
					age_area_plan(run_start_ts, time_limit, dimension, 
					{x: singularity.location.x-SINGULARITY_RADIUS, y: singularity.location.y-SINGULARITY_RADIUS,z: singularity.location.z-SINGULARITY_RADIUS},
					{x: singularity.location.x+SINGULARITY_RADIUS, y: singularity.location.y+SINGULARITY_RADIUS,z: singularity.location.z+SINGULARITY_RADIUS},
					BLOCK_TRANSFORMS, CHANCE_SINGULARITY_BLOCK);

					if(new Date().getTime() - run_start_ts > time_limit) return; // Bail if we run over time
					
					// Conditionally convert items back to their ancestors
					//	Find items within the radius, check their type, summon the appropriate entity and kill the Item
					const items = dimension.getEntities({
						location: singularity.location,
						maxDistance: SINGULARITY_RADIUS
					});
					if(Math.random() < CHANCE_OF_ITEM_REVERT) {
						for (const item of items) {
							const itemComp = item.getComponent("minecraft:item");
							if (itemComp) {
								for(const reversion of ITEM_REVERTS) {
									if(itemComp.itemStack) {
										if (itemComp.itemStack.typeId.endsWith(reversion[0])) {
											try {
												spawn_time_rift(dimension, item.location);
												dimension.spawnEntity( reversion[1], item.location );
												item.kill()
												title_alert(player, "§7Time reversal§r", "")
												break;
											} catch(error) {
												
											}
										}
									}
									if(new Date().getTime() - run_start_ts > time_limit) return;
								}
							}
						}
					}
				}
			}
		}
		if(check_exploding_tnt == 0) {
			let tnt_exploding = dimension.getEntities( { type: "minecraft:tnt" } );
			// Find out how many TNTs are close to each other. If there's a bunch... summon singularity
			for (let tnt of tnt_exploding) {
				let result = dimension.getEntities( { 
					type: "minecraft:tnt", 
					location: tnt.location,
					maxDistance: TNT_RADIUS} );
				if(result.length >= TNT_CRITICAL_MASS) {
					spawn_singularity(dimension, tnt.location);
					break;
				}
				if(new Date().getTime() - run_start_ts > time_limit) return;
			}
		}
	}
	// mc.world.sendMessage(String(new Date().getTime() - run_start_ts))
}

mc.system.afterEvents.scriptEventReceive.subscribe((event) => {
	if (event.id === "twf_tl:time_crystalise") {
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
		};
		event.sourceEntity.kill();
	}	
});

mc.system.runInterval(() => {
   try {
       run_each_frame(35);
   } catch(error) {
       if(DEBUG) mc.world.sendMessage("["+NS+"] Error in mc.system.runInterval: "+String(error)+" "+String(error.stack));
   };
}, 1);

const TRANSFORM_AGE = [
	"minecraft:red_sand",
	"minecraft:sand", "minecraft:gravel", "minecraft:cobblestone", "minecraft:mossy_cobblestone", 
	"minecraft:stone", "minecraft:cracked_stone_bricks", "minecraft:stone_bricks",
	"minecraft:mossy_stone_bricks"
];

const TRANSFORM_CLAY = [
	"minecraft:clay", "minecraft:hardened_clay", "minecraft:brick_block" 
	
];

const BLOCK_TRANSFORMS = [
	TRANSFORM_AGE,
	TRANSFORM_CLAY
];

function spawn_time_rift(dimension, pos) {
	try {
		dimension.spawnEntity( "twf_tl:time_rift", { x: pos.x, y: pos.y, z: pos.z } );
		dimension.runCommand("/playsound "+SOUNDS[Math.floor(Math.random()*SOUNDS.length)]+" @a "+String(Math.floor(pos.x))+" "+String(Math.floor(pos.y))+" "+String(Math.floor(pos.z))+" 1.0 "+String(0.5+Math.random()*2.5));
	} catch(error) {
		
	}
}

function spawn_singularity(dimension, pos) {
	try {
		dimension.spawnEntity( "twf_tl:singularity", { x: pos.x, y: pos.y, z: pos.z } );
		dimension.runCommand("/playsound sounds.twf.tl.fwoop1 @a "+String(Math.floor(pos.x))+" "+String(Math.floor(pos.y))+" "+String(Math.floor(pos.z))+" 1.0 "+String(0.5+Math.random()*2.5));
	} catch(error) {
		
	}
}


function try_smart_replace_block(run_start_ts, time_limit, dimension, x, y, z, transformers, direction) {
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
								spawn_time_rift(dimension, { x: block.location.x+0.5, y: block.location.y, z: block.location.z+0.5 } );
								if(count == blocks.length-3) {
									let blocka = dimension.getBlock({x: x, y: y+1, z: z});
									if(blocka && blocka.typeId) {
										if(blocka.typeId.includes("air")) {
											
											blocka.setPermutation(mc.BlockPermutation.resolve(blocks[count+1]));
											spawn_time_rift(dimension, { x: block.location.x+0.5, y: block.location.y+1, z: block.location.z+0.5 } );
										}
									}
								}
								break; // Skip looping further
							}
							if(new Date().getTime() - run_start_ts > time_limit) return; // Bail if we run over time
						}
					} else if(direction < 0) {
						for(let count = blocks.length-1; count > 0; count--) {
							if(block.typeId.includes(blocks[count])) {
								block.setPermutation(mc.BlockPermutation.resolve(blocks[count-1]));
								spawn_time_rift(dimension, { x: block.location.x+0.5, y: block.location.y, z: block.location.z+0.5 } );
								break; // Skip looping further
							}
							if(new Date().getTime() - run_start_ts > time_limit) return; // Bail if we run over time
						}				
					}
				}
			}
		}
	} catch(error) {
		
	}
}

function age_area_plan(run_start_ts, time_limit, dimension, p1, p2, transformers, chance) {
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
			try_smart_replace_block(run_start_ts, time_limit, dimension, p1.x+px, p1.y+py, p1.z+pz, transformers, direction[Math.floor(Math.random()*direction.length)]);
			// try_smart_replace_block(dimension, px, py, pz, TRANSFORM_AGE, direction[Math.floor(Math.random()*direction.length)]);			
		}
	}
	
}


// PROPERTY WIZARD

const excludeEntityTypes = [

]

function what_entity_am_i_looking_at(player, detail_distance) {
	let cast = undefined;
	let particle_loc = {x:undefined, y:undefined, z:undefined};

	let entityRayCastHit = player.getEntitiesFromViewDirection({
													maxDistance: detail_distance,
													excludeEntityTypes
												  });
	if (entityRayCastHit.length > 0) {
		return entityRayCastHit[0].entity;
	}
	return undefined;
}

function what_block_am_i_looking_at(player, detail_distance) {
	let cast = player.getBlockFromViewDirection( { maxDistance: detail_distance, includeLiquidBlocks: true });
	if(cast !== undefined){
		return cast.block;
	}
	return undefined;
}

function property_wizard_book_show(player) {
	let this_form = new_action_form("pw.start");

	let show_detail = false;
	let detail_distance = get_dynamic_property_with_default(player, NAMESPACE+"detail_distance", 32);
	const button_callbacks = new Map();
	let found_entity = what_entity_am_i_looking_at(player, detail_distance);
	if(!found_entity) {
		found_entity = player;
	}
	let button_idx = 0;
	if(found_entity) {
		let display_text = "Entity ID §1"+found_entity.typeId;
		this_form.button(display_text);
		button_idx++;
		this_form.button({rawtext: [{translate: NS+"guide.pw.start.property_add",with: ["\n"]}]});
		button_idx++;
		let properties = found_entity.getDynamicPropertyIds();
		if(properties) {
			for(let property of properties) {
				this_form.button("§2"+String(property)+"§r = "+String(found_entity.getDynamicProperty(property)));
				button_callbacks.set(button_idx, { type: "p", item: property });
				button_idx++;
			}
		}
		show_detail = true;
	}
	
	this_form.show(player).then((response) => {
		if(response === undefined || response.cancelled) {
			return; // do nothing? Drop out of the forms entirely?
		} else {
			if(response.selection) {
				if(response.selection > 1) {
					let val = button_callbacks.get(response.selection);
					let choose_form = new mcui.ActionFormData().title("EDIT "+found_entity.typeId+" PROPERTY");
					choose_form.body({rawtext: [{translate: NS+"property.choose.body",with: ["\n"]}]});
					choose_form.button({rawtext: [{translate: NS+"property.choose.string",with: ["\n"]}]});
					choose_form.button({rawtext: [{translate: NS+"property.choose.number",with: ["\n"]}]});
					choose_form.button({rawtext: [{translate: NS+"property.choose.boolean",with: ["\n"]}]});
					choose_form.button({rawtext: [{translate: NS+"property.choose.delete",with: ["\n"]}]});
					choose_form.show(player).then((response) => {
						if(response === undefined || response.cancelled) {
							return; // do nothing? Drop out of the forms entirely?
						}
						if(response.selection == 0) {
							// Open an editor for this property
							let edit_form = new mcui.ModalFormData().title(found_entity.typeId+" TEXT VALUE");
							edit_form.textField(val.item+" =", String(found_entity.getDynamicProperty(val.item)));
							edit_form.show(player).then((response) => {
								if(response === undefined || response.cancelled) {
									return; // do nothing? Drop out of the forms entirely?
								}
								if(response && response.formValues) {
									if(response.formValues.length >= 1) {
										if(response.formValues[0] != "") {
											if(found_entity) {
												found_entity.setDynamicProperty(val.item, response.formValues[0] );
											} else {
												player.setDynamicProperty(val.item, response.formValues[0]);
											}
										}
									}
								}
							})
						} else if(response.selection == 1) {
							// Open an editor for this property
							let edit_form = new mcui.ModalFormData().title(found_entity.typeId+" NUMBER VALUE");
							edit_form.textField(val.item + " =", String(found_entity.getDynamicProperty(val.item)));
							edit_form.show(player).then((response) => {
								if(response === undefined || response.cancelled) {
									return; // do nothing? Drop out of the forms entirely?
								}
								if(response && response.formValues) {
									if(response.formValues.length >= 1) {
										if(response.formValues[0] != "") {
											if(found_entity) {
												found_entity.setDynamicProperty(val.item, parseInt(response.formValues[0]) );
											} else {
												player.setDynamicProperty(val.item, parseInt(response.formValues[0]));
											}
										}
									}
								}
							})
						} else if(response.selection == 2) {
							// Open an editor for this property
							let edit_form = new mcui.ModalFormData().title(found_entity.typeId+" BOOLEAN VALUE");
							let curr_value = found_entity.getDynamicProperty(val.item);
							if(curr_value != true && curr_value != false) {
								curr_value = false;
							}
							
							edit_form.toggle(val.item + " =", curr_value);
							edit_form.show(player).then((response) => {
								if(response === undefined || response.cancelled) {
									return; // do nothing? Drop out of the forms entirely?
								}
								if(response && response.formValues) {
									if(response.formValues.length >= 1) {
										if(found_entity) {
											found_entity.setDynamicProperty(val.item, response.formValues[0] );
										} else {
											player.setDynamicProperty(val.item, response.formValues[0]);
										}
									}
								}
							})
						} else if(response.selection == 3) {
							found_entity.setDynamicProperty(val.item, undefined );
						}

					})
				}
				else if(response.selection == 1) {	// Add a new Property
					if(found_entity) {	// I'm looking at something
						let choose_form = new mcui.ActionFormData().title("NEW "+found_entity.typeId+" PROPERTY");
						choose_form.body({rawtext: [{translate: NS+"property.choose.body",with: ["\n"]}]});
						choose_form.button({rawtext: [{translate: NS+"property.choose.string",with: ["\n"]}]});
						choose_form.button({rawtext: [{translate: NS+"property.choose.number",with: ["\n"]}]});
						choose_form.button({rawtext: [{translate: NS+"property.choose.boolean",with: ["\n"]}]});
						choose_form.show(player).then((response) => {
							if(response === undefined || response.cancelled) {
								return; // do nothing? Drop out of the forms entirely?
							}
							if(response.selection == 0) {				
								let new_form = new mcui.ModalFormData().title({rawtext: [{translate: NS+"property.new.title.text",with: ["\n"]}]});
								new_form.textField({rawtext: [{translate: NS+"property.name",with: ["\n"]}]}, ""); // The new Property name
								new_form.textField({rawtext: [{translate: NS+"property.value",with: ["\n"]}]}, ""); // The new Property value
								new_form.show(player).then((response) => {
									if(response === undefined || response.cancelled) {
										return; // do nothing? Drop out of the forms entirely?
									}
									if(response && response.formValues) {
										if(response.formValues.length >= 1) {
											if(response.formValues[0] != "") {
												if(found_entity) {
													found_entity.setDynamicProperty(response.formValues[0], response.formValues[1] );
												} else {
													player.setDynamicProperty(response.formValues[0], response.formValues[1]);
												}
											}
										}
									}
								})
							} else if(response.selection == 1) {
								let new_form = new mcui.ModalFormData().title({rawtext: [{translate: NS+"property.new.title.number",with: ["\n"]}]});
								new_form.textField({rawtext: [{translate: NS+"property.name",with: ["\n"]}]}, ""); // The new Property name
								new_form.textField({rawtext: [{translate: NS+"property.value",with: ["\n"]}]}, ""); // The new Property value
								new_form.show(player).then((response) => {
									if(response === undefined || response.cancelled) {
										return; // do nothing? Drop out of the forms entirely?
									}
									if(response && response.formValues) {
										if(response.formValues.length >= 1) {
											if(response.formValues[0] != "") {
												if(found_entity) {
													found_entity.setDynamicProperty(response.formValues[0], parseInt(response.formValues[1] ));
												} else {
													player.setDynamicProperty(response.formValues[0], parseInt(response.formValues[1]));
												}
											}
										}
									}
								})							
							} else if(response.selection == 2) {
								let new_form = new mcui.ModalFormData().title({rawtext: [{translate: NS+"property.new.title.boolean",with: ["\n"]}]});
								new_form.textField({rawtext: [{translate: NS+"property.name",with: ["\n"]}]}, ""); // The new Property name
								new_form.toggle({rawtext: [{translate: NS+"property.value",with: ["\n"]}]}, true);
								new_form.show(player).then((response) => {
									if(response === undefined || response.cancelled) {
										return; // do nothing? Drop out of the forms entirely?
									}
									if(response && response.formValues) {
										if(response.formValues.length >= 1) {
											if(found_entity) {
												found_entity.setDynamicProperty(response.formValues[0], response.formValues[1] );
											} else {
												player.setDynamicProperty(response.formValues[0], response.formValues[1]);
											}
										}
									}
								})
							}
						})
					}
				}
			}
		}
	});
};

/*
	ARCHITECTURE
	
	Timeline is many co-ordinated systems working together.
	
	THE TIMELINE
	Each Player has a TIMELINE CURRENT VALUE, RATE OF CHANGE, DEGREE OF CHANGE, and LAST CHANGE TIMESTAMP
	Each update period, the Player's inventory is checked and based on what we find the values are adjusted according to the time passed since the last change
		The TIMELINE CURRENT VALUE can be examined by looking at the colour of a TIME GEM, by reviewing the TIME MONITOR
	If the Player's Timeline dips to 0 then they are forced to SPECTATOR MODE. Can they be rescued? Yes... by finding the TIME VORTEX and entering it they will reclaim some TIMELINE. TIME GLITCHES (entity) will appear.
		The Player is warned about approaching 0.
	
	Players can export some timeline into TIME CHORDs (Range) and TIME KNOTs (collection of CHORDS). These can be consumed to restore TIMELINE (with some loss).
	
	The Player is contacted from time to time to offer a trade of their TIMELINE for resources.
	
	INVENTORY MANAGEMENT
	
	A service that converts the Player inventory to an easier to query object.
*/