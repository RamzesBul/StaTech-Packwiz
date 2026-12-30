// StaTech: keep the original resources on disk and preserve the existing recipe set.
(() => {
    const registries = Java.loadClass('net.minecraft.core.registries.BuiltInRegistries');
    const location = Java.loadClass('net.minecraft.resources.ResourceLocation');
    const matches = (id, version) => Platform.isLoaded(id) && Platform.getInfo(id).getVersion() === version;
    const cultural = matches('culturaldelights', '0.17.8');

    // LAST also covers the stale MI tables shipped in kubejs/data.
    ServerEvents.generateData('last', event => {
        const skipOrphan = (mod, name) => {
            const id = location.parse(mod + ':' + name);
            if (!registries.BLOCK.containsKey(id) && !registries.ITEM.containsKey(id)) {
                event.json(mod + ':loot_table/blocks/' + name, { type: 'minecraft:empty', pools: [] });
            }
        };
        if (Platform.isLoaded('modern_industrialization')) {
            ['calorite_pillar', 'desh_pillar', 'ostrum_pillar', 'steel_pillar',
                'enderium_machine_casing_pipe', 'weapons_factory'
            ].forEach(name => skipOrphan('modern_industrialization', name));
        }

        // Skip before decoding. Do not restore vanilla crafts that were absent in the pack.
        const disable = path => event.json(path, {
            type: 'minecraft:crafting_shaped',
            'neoforge:conditions': [{ type: 'neoforge:false' }],
        });
        if (cultural) {
            ['exotic_roll_medley_block', 'avocado_bundle', 'avocado_leaf_carpet']
                .forEach(name => skipOrphan('culturaldelights', name));
            disable('minecraft:recipe/beetroot_soup');
            disable('minecraft:recipe/rabbit_stew_from_brown_mushroom');
        }
    });
})();
