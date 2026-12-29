// Only override broken compatibility tables while their optional content is absent.
// Use the original mod data again automatically when the integration is installed.
ServerEvents.generateData('after_mods', (event) => {
    const emptyTable = (path) => event.json(path, { type: 'minecraft:empty', pools: [] });
    const skipMissingBlock = (mod, name) => {
        if (Platform.isLoaded(mod) && !Item.exists(mod + ':' + name)) {
            emptyTable(mod + ':loot_table/blocks/' + name);
        }
    };

    const depotColors = [
        'amber', 'aqua', 'beige', 'coral', 'forest', 'ginger', 'indigo', 'maroon',
        'mint', 'navy', 'olive', 'rose', 'slate', 'tan', 'teal', 'verdant',
    ];
    const decorVariants = [
        'cogwheel', 'container', 'dark_metal_block', 'dark_metal_plating', 'display_board',
        'flywheel', 'industrial_cogwheel', 'large_cogwheel', 'large_fan',
        'large_industrial_cogwheel', 'large_metal_girder', 'sheet_metal',
        'small_deepslate_tiles', 'stone_metal', 'velvet_block',
    ];
    const platingVariants = ['cut_plating', 'cut_plating_slab', 'cut_plating_stairs', 'plating_block', 'plating_grate'];

    if (!Platform.isLoaded('dye_depot')) {
        depotColors.forEach((color) => {
            decorVariants.forEach((suffix) => skipMissingBlock('dndecor', color + '_' + suffix));
            skipMissingBlock('dndecor', 'solid_' + color + '_container');
            platingVariants.forEach((suffix) => skipMissingBlock('industrially_plated', color + '_' + suffix));
            skipMissingBlock('create_connected', 'dye_depot_' + color + '_fan_dyeing_catalyst');
        });
    }

    // CTOV already gates warehouse generation on Wares, but ships legacy set_nbt loot.
    if (Platform.isLoaded('ctov') && !Platform.isLoaded('wares')) {
        ['badlands', 'beach', 'dark_forest', 'jungle', 'mountain', 'mushroom', 'swamp'].forEach((village) => emptyTable('wares:loot_table/chests/village/' + village + '_warehouse'));
    }

    if (!Platform.isLoaded('appliede')) {
        skipMissingBlock('extendedae', 'ex_emc_interface');
    }
});
