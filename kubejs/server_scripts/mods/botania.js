// -----------------------------------------
// STATECH INDUSTRY 2 + SABLE ADDON
// Botania balance
//
// Manastorm Charge: crafting table -> Runic Altar (magic craft with mana).
// Same items as the original (Gaia Spirit, 4 livingwood logs, 4 TNT)
// + Rune of Wrath + Rune of Fire (consumed), finished with livingrock.
// Mana: 25 000 = 1/4 of the runic altar bar in EMI.
// -----------------------------------------

if (Platform.isLoaded('botania')) {
    ServerEvents.recipes((event) => {
        let bot = (id) => `botania:${id}`;
        let st = (id) => `statech:botania/${id}`;

        const MANASTORM_MANA = 25000; // 1/4 of the runic altar mana bar (bar = 100 000)

        event.remove({ id: bot('manastorm_charge') });

        let livingwood = { tag: 'botania:livingwood_logs' };
        let tnt = { item: mc('tnt') };
        event
            .custom({
                type: bot('runic_altar'),
                catalysts: [],
                ingredients: [
                    { item: bot('gaia_spirit') },
                    livingwood, livingwood, livingwood, livingwood,
                    tnt, tnt, tnt, tnt,
                    { item: bot('rune_of_wrath') },
                    { item: bot('rune_of_fire') },
                ],
                mana: MANASTORM_MANA,
                output: { count: 1, id: bot('manastorm_charge') },
                reagent: { item: bot('livingrock') },
            })
            .id(st('runic_altar/manastorm_charge'));
    });
}
