// -----------------------------------------
// STATECH INDUSTRY 2 + SABLE ADDON
// Create: Enchantment Industry
//
// 1. Blaze Upgrade Smithing Template (Create Dragons Plus) duplication recipe.
//    StaTech removes every Dragons Plus recipe (mods/create.js), but CEI needs the
//    template for the Blaze Enchanter / Blaze Forger. Loot is added by Dragons Plus
//    itself (CEI force-enables the feature): bastion treasure 100%,
//    other bastion chests and nether fortress 10%.
// 2. XP bottle arbitrage with Cognition: CEI bottle = 10 mB = 10 XP,
//    Cognition bottle = 250 mB = 12.5 XP (20 mB/XP) -> +25% per loop.
//    CEI filling now costs 13 mB (emptying stays 10) -> loss both ways.
// -----------------------------------------

if (Platform.isLoaded('create_enchantment_industry')) {
    ServerEvents.recipes((event) => {
        let cei = (id) => `create_enchantment_industry:${id}`;
        let cdp = (id) => `create_dragons_plus:${id}`;
        let st = (id) => `statech:create_enchantment_industry/${id}`;

        // -- BLAZE UPGRADE SMITHING TEMPLATE DUPLICATION (same as Dragons Plus original) -- //
        event
            .shaped(`2x ${cdp('blaze_upgrade_smithing_template')}`, ['BTB', 'BNB', 'BBB'], {
                B: mc('blaze_rod'),
                N: mc('netherrack'),
                T: cdp('blaze_upgrade_smithing_template'),
            })
            .id(st('blaze_upgrade_smithing_template'));

        // -- XP BOTTLE FILLING: 13 mB instead of 10 -- //
        event.remove({ id: cei('filling/experience_bottle') });
        event
            .custom({
                type: cr('filling'),
                ingredients: [
                    { item: mc('glass_bottle') },
                    { type: 'neoforge:single', amount: 13, fluid: cei('experience') },
                ],
                results: [{ id: mc('experience_bottle') }],
            })
            .id(st('filling/experience_bottle'));
    });
}
