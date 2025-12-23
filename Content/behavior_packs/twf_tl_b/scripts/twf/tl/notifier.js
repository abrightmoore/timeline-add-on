import {
    system,
    world,
    MolangVariableMap,
    MinecraftEntityTypes,
    EntityQueryOptions,
    BlockPermutation
} from '@minecraft/server';

function notifier(player, notify) {
	try {
		if( notify.msg ) {
			player.sendMessage(notify.msg);
		}
	} catch(error) {}

	try {
		if( notify.particle && notify.dimension && notify.particle.id && notify.particle.location ) {
			try {
				const molang = new MolangVariableMap();
				// TODO
				{	
					notify.dimension.spawnParticle(notify.particle.id, notify.particle.location, notify.molang );
				}
			} catch(error) {
				
			}
		}
	} catch(error) {}
	
	try {
		if( notify.sounds ) {
			const location = notify.sounds.location || player.location;
			const volume = notify.sounds.volume ?? 1.0;
			const pitch = notify.sounds.pitch ?? 1.0;
            notify.dimension.playSound(notify.sounds.id, location, { volume, pitch });
		}
	} catch(error) {}
	
	try {	
		if( notify.title ) {
			let title = typeof notify.title === 'string' ? notify.title : notify.title.title;
			let subtitle = typeof notify.title === 'object' ? (notify.title.subtitle ?? "") : "";
            player.onScreenDisplay.setTitle(title, { subtitle: subtitle }); 
		}
	} catch(error) {}
	
	try {
		if(notify.entities ) {
			if (notify.entities.spawn && notify.entities.spawn.id) {
                const entityId = notify.entities.spawn.id;
                const location = notify.entities.spawn.location || player.location;
                notify.dimension.spawnEntity(entityId, location);
			}
			if (notify.entities.kill && notify.entities.kill.type) {
                const q = new EntityQueryOptions();
                q.type = notify.entities.kill.type;
                q.location = player.location;
                q.maxDistance = notify.entities.kill.radius || 10;
                
                const entities = notify.dimension.getEntities(q);
                for (const entity of entities) {
                    entity.kill();
                }
            }			
		}
	} catch(error) {}
	
	try {
		if(notify.blocks ) {
			// Start a block job to change blocks
			if (notify.blocks.set && notify.blocks.set.location && notify.blocks.set.permutation) {
                const blockLocation = notify.blocks.set.location;
                const blockPermutationId = notify.blocks.set.permutation.id;
                
                const block = notify.dimension.getBlock(blockLocation);
                if (block) {
                    const newPermutation = BlockPermutation.resolve(blockPermutationId); 
                    if (newPermutation) {
                        block.setPermutation(newPermutation);
                    } else {
                    }
                }
            }			
		}
	} catch(error) {}
	
	try {
		if(notify.effects ) {
			if (notify.effects.apply && notify.effects.apply.id) {
                const effectId = notify.effects.apply.id;
                const duration = notify.effects.apply.duration ?? 100; // in ticks
                const amplifier = notify.effects.apply.amplifier ?? 0;
                const showParticles = notify.effects.apply.showParticles ?? true;
                
                // player.addEffect takes (effectId, duration, amplifier, showParticles)
                player.addEffect(effectId, duration, { amplifier: amplifier, showParticles: showParticles });
            }
		}
	} catch(error) {}
}

const exampleNotifyData = {
    // 1. Message
    msg: "A new event has started!",

    // 2. Particle
    particle: {
        id: "minecraft:colored_smoke_particle",
        location: { x: 10, y: 70, z: 20 },
        // molang: { /* Molang variables for custom particle data */ }
    },

    // 3. Sounds
    sounds: {
        id: "random.levelup",
        location: { x: 10, y: 70, z: 20 },
        volume: 0.8,
        pitch: 1.2
    },

    // 4. Title
    title: {
        title: "✨ Event Active! ✨",
        subtitle: "Check your quest log!"
    },

    // 5. Entities (Spawning a chicken)
    entities: {
        spawn: {
            id: "minecraft:chicken",
            location: { x: 11, y: 70, z: 21 }
        },
        // Entities (Killing all creepers within 15 blocks of player)
        kill: {
            type: "minecraft:creeper",
            radius: 15
        }
    },

    // 6. Blocks (Changing a block to stone)
    blocks: {
        set: {
            location: { x: 9, y: 69, z: 19 },
            permutation: { id: "minecraft:stone" }
        }
    },

    // 7. Effects (Giving the player Speed II for 5 seconds)
    effects: {
        apply: {
            id: "speed",
            duration: 100, // 5 seconds * 20 ticks/sec
            amplifier: 1, // II (0 is I, 1 is II)
            showParticles: true
        }
    }
};