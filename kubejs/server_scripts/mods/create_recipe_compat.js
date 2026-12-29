// Keep the original IDs and conditions. Let upstream data take over on mod updates.
ServerEvents.generateData('after_mods', event => {
    const matches = (id, version) => Platform.isLoaded(id) && Platform.getInfo(id).getVersion() === version;

    // JEED decodes the effect as a resource location, not an item stack.
    if (matches('createaddition', '1.7.2') && matches('jeed', '1.21-2.3.6')) {
        event.json('createaddition:recipe/compat/jeed/shocking', {
            type: 'jeed:effect_provider',
            effect: 'createaddition:shocking',
            providers: [{ item: 'createaddition:tesla_coil' }],
            'neoforge:conditions': [{ type: 'neoforge:mod_loaded', modid: 'jeed' }],
        });
    }

    // In 1.21.1 the dye ingredient uses "item", while the result uses "id".
    if (matches('createdeco', '2.1.3')) {
        event.json('createdeco:recipe/placard', {
            type: 'minecraft:crafting_shapeless',
            category: 'misc',
            group: 'dye_placard',
            ingredients: [{ tag: 'createdeco:placards' }, { item: 'minecraft:white_dye' }],
            result: { count: 1, id: 'create:placard' },
        });
    }

    // Big Tires beta3 ships the mount recipe before the item is available.
    if (matches('bigtires', '1.0.0-beta3') && !Item.exists('bigtires:motorcycle_wheel_mount')) {
        event.json('bigtires:recipe/motorcycle_wheel_mount', {
            type: 'minecraft:crafting_shaped',
            'neoforge:conditions': [{ type: 'neoforge:false' }],
        });
    }

    // Match the cooking pot's ingredient cost. One milk bottle is 250 mB.
    if (matches('culturalcreators', '1.2.0') && matches('culturaldelights', '0.17.8')
        && !Item.exists('culturaldelights:smoked_corn')) {
        event.json('culturaldelights:recipe/sequenced_assembly/elote', {
            type: 'create:sequenced_assembly',
            'neoforge:conditions': ['create', 'farmersdelight', 'culturaldelights']
                .map(modid => ({ type: 'neoforge:mod_loaded', modid: modid })),
            ingredient: { item: 'minecraft:stick' },
            transitional_item: { id: 'culturalcreators:incomplete_elote' },
            loops: 1,
            sequence: [
                {
                    type: 'create:deploying',
                    ingredients: [{ item: 'culturalcreators:incomplete_elote' }, { tag: 'c:crops/corn' }],
                    results: [{ id: 'culturalcreators:incomplete_elote' }],
                },
                {
                    type: 'create:deploying',
                    ingredients: [{ item: 'culturalcreators:incomplete_elote' }, { tag: 'c:crops/onion' }],
                    results: [{ id: 'culturalcreators:incomplete_elote' }],
                },
                {
                    type: 'create:filling',
                    ingredients: [
                        { item: 'culturalcreators:incomplete_elote' },
                        { type: 'neoforge:tag', tag: 'c:milk', amount: 250 },
                    ],
                    results: [{ id: 'culturalcreators:incomplete_elote' }],
                },
            ],
            results: [{ id: 'culturaldelights:elote' }],
        });
    }
});
