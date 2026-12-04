ServerEvents.recipes((event) => {
    // Create Propulsion adds alternate routes around MI's hot platinum ingot.
    const bypassRecipes = [
        'createpropulsion:blasting/platinum_ingot_from_crushed_raw_platinum',
        'createpropulsion:blasting/platinum_ingot_from_deepslate_platinum_ore',
        'createpropulsion:blasting/platinum_ingot_from_platinum_ore',
        'createpropulsion:blasting/platinum_ingot_from_raw_platinum',
        'createpropulsion:crushing/scorchia',
        'createpropulsion:smelting/platinum_ingot_from_crushed_raw_platinum',
        'createpropulsion:smelting/platinum_ingot_from_deepslate_platinum_ore',
        'createpropulsion:smelting/platinum_ingot_from_platinum_ore',
        'createpropulsion:smelting/platinum_ingot_from_raw_platinum',
    ];
    bypassRecipes.forEach((id) => event.remove({ id }));

    // Restore Create's original gold washing outputs.
    event.remove({ id: 'create:splashing/crushed_raw_gold' });
    event.custom({
        type: 'create:splashing',
        ingredients: [{ item: 'create:crushed_raw_gold' }],
        results: [
            { id: 'minecraft:gold_nugget', count: 9 },
            { id: 'minecraft:quartz', chance: 0.5 },
        ],
    }).id('statech:create/splashing/crushed_raw_gold');
});
