// Industrially Plated 1.1.0 ships recipes and mandatory item tags for optional Dye Depot colors.
// Intercept the recipes before decoding and remove only missing IDs from the merged tags.
(() => {
    if (!Platform.isLoaded('industrially_plated') || Platform.isLoaded('dye_depot')) return;

    const colors = [
        'amber', 'aqua', 'beige', 'coral', 'forest', 'ginger', 'indigo', 'maroon',
        'mint', 'navy', 'olive', 'rose', 'slate', 'tan', 'teal', 'verdant',
    ];
    const variants = ['plating_block', 'plating_grate', 'cut_plating', 'cut_plating_slab', 'cut_plating_stairs'];

    ServerEvents.generateData('after_mods', event => {
        // KubeJS checks the type before evaluating NeoForge conditions.
        const skip = path => event.json('industrially_plated:recipe/' + path, {
            type: path.startsWith('shaped/') ? 'minecraft:crafting_shaped' : 'minecraft:stonecutting',
            'neoforge:conditions': [{ type: 'neoforge:mod_loaded', modid: 'dye_depot' }],
        });
        colors.forEach(color => {
            variants.forEach(variant => {
                const name = color + '_' + variant;
                if (Item.exists('industrially_plated:' + name)) return;
                skip('shaped/' + name + '_dyeing');
                if (variant !== 'plating_block') {
                    skip('shaped/' + name);
                    skip('stonecutting/' + name);
                }
                if (variant === 'cut_plating_slab' || variant === 'cut_plating_stairs') {
                    skip('stonecutting/' + name + '_from_plating_block');
                }
            });
        });
    });

    ServerEvents.tags('item', event => {
        colors.forEach(color => {
            variants.forEach(variant => {
                const id = 'industrially_plated:' + color + '_' + variant;
                if (Item.exists(id)) return;
                event.remove('c:dyed', id);
                event.remove('c:dyed/' + color, id);
            });
        });
    });
})();
