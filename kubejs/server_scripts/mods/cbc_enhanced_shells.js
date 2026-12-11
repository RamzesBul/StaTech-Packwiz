// -----------------------------------------
// STATECH INDUSTRY 2 + SABLE ADDON
// CBC: Enhanced Shells (CBC More Shells) balance
//
// Original: mkN = 8 (or 4) shells of mk(N-1) + vanilla item
//   -> exponential cost (AP mk5 = 32 768 base shells, nuke ~ 8 192 HE).
// New: mkN = 1 shell of mk(N-1) + MI plates of the StaTech tier (+ explosive).
//   Plain / HE / special shells: MI Assembler, 4 large plates, industrial TNT 4/8/16/32/64,
//   500 mB soldering alloy. Cluster / bunker buster: crafting table, regular plates.
//   mk1 steel (steam age) / mk2 aluminum (electrical age) /
//   mk3 stainless steel (ch.4) / mk4 titanium (ch.5) / mk5 blastproof alloy (ch.5)
// Nuke / H-bomb: MI Assembler, nuclear age (MI Nuke blocks, nuclear alloy large plates, superconductor, D/T).
// Shell stats are unchanged. Powder charge stress: kubejs/data/cbc_enhanced_shells/munition_properties
// 1.5.0 missiles / rockets: steel parts, MI circuits for guidance, same plate tiers (see below).
// -----------------------------------------

if (Platform.isLoaded('cbc_enhanced_shells')) {
    ServerEvents.recipes((event) => {
        let es = (id) => `cbc_enhanced_shells:${id}`;
        let cbc = (id) => `createbigcannons:${id}`;
        let st = (id) => `statech:cbc_enhanced_shells/${id}`;

        const PLATE = [
            null,
            mi('steel_plate'),
            mi('aluminum_plate'),
            mi('stainless_steel_plate'),
            mi('titanium_plate'),
            mi('blastproof_alloy_plate'),
        ];
        const GUNCOTTON = cbc('guncotton');

        // previous tier: mk1 is made from the base CBC shell
        let prev = (line, base, n) => (n === 1 ? base : es(`${line}_mk${n - 1}`));

        let shellRecipe = (line, n, inputs) => {
            event.remove({ id: es(`${line}_mk${n}`) });
            event.shapeless(es(`${line}_mk${n}`), inputs).id(st(`${line}_mk${n}`));
        };

        // ===== MI ASSEMBLER SHELLS: plain lines, HE, special lines ===== //
        // previous + 4 large plates of the tier (+ industrial TNT instead of guncotton)
        // + 500 mB soldering alloy. Cluster / bunker buster / nukes stay as they are.
        const LARGE_PLATE = [
            null,
            mi('steel_large_plate'),
            mi('aluminum_large_plate'),
            mi('stainless_steel_large_plate'),
            mi('titanium_large_plate'),
            mi('blastproof_alloy_large_plate'),
        ];
        const ITNT = [0, 4, 8, 16, 32, 64]; // industrial TNT per tier
        const ASM_EU = [0, 8, 16, 24, 32, 48];
        const ASM_TIME = [0, 200, 300, 400, 500, 600];
        const SOLDER = [{ amount: 500, fluid: mi('soldering_alloy') }];

        // extraFluids: added after the solder (MI Assembler: 2 fluid slots, 16 buckets each)
        let assemblerShell = (line, n, items, extraFluids) => {
            event.remove({ id: es(`${line}_mk${n}`) });
            assembler(event, st(`assembler/${line}_mk${n}`), ASM_EU[n], ASM_TIME[n],
                items, [{ amount: 1, item: es(`${line}_mk${n}`) }], SOLDER.concat(extraFluids || []));
        };

        // -- PLAIN LINES: previous + 4 large plates + industrial TNT -- //
        const PLAIN = [
            ['ap_shot', cbc('ap_shot')],
            ['solid_shot', cbc('solid_shot')],
            ['smoke_shell', cbc('smoke_shell')],
            ['bag_of_grapeshot', cbc('bag_of_grapeshot')],
            ['mortar_stone', cbc('mortar_stone')],
            ['ap_shell', cbc('ap_shell')],
            ['shrapnel_shell', cbc('shrapnel_shell')],
            ['drop_mortar_shell', cbc('drop_mortar_shell')],
            ['he_shell', cbc('he_shell')],
        ];
        PLAIN.forEach(([line, base]) => {
            for (let n = 1; n <= 5; n++) {
                let items = [
                    { amount: 1, item: prev(line, base, n) },
                    { amount: 4, item: LARGE_PLATE[n] },
                ];
                items.push({ amount: ITNT[n], item: mi('industrial_tnt') });
                assemblerShell(line, n, items);
            }
        });

        // -- CLUSTER: previous (mk1 from HE mk1) + 2 plates + TNT -- //
        for (let n = 1; n <= 5; n++) {
            shellRecipe('cluster_shell', n, [prev('cluster_shell', es('he_shell_mk1'), n), PLATE[n], PLATE[n], mc('tnt')]);
        }

        // -- BUNKER BUSTER: previous (mk1 from AP shell mk1) + 2 plates + 4 obsidian -- //
        for (let n = 1; n <= 5; n++) {
            shellRecipe('bunker_buster_shell', n, [
                prev('bunker_buster_shell', es('ap_shell_mk1'), n),
                PLATE[n], PLATE[n],
                mc('obsidian'), mc('obsidian'), mc('obsidian'), mc('obsidian'),
            ]);
        }

        // -- UNCRAFTABLE: disintegration / gravitational / singularity / vortex, all tiers -- //
        // recipes removed, items stay in EMI (creative / loot only)
        ['disintegration_shell', 'gravitational_shell', 'singularity_shell', 'vortex_shell'].forEach((line) => {
            for (let n = 1; n <= 5; n++) event.remove({ id: es(`${line}_mk${n}`) });
        });

        // -- PLASMA: HE of the same tier + previous plasma + blazing essence (Extended Industrialization) -- //
        // 1 / 2 / 4 / 8 / 16 buckets, no items (blaze powder, rods, ghast tears, wither skulls removed)
        const BLAZING_ESSENCE = [0, 1000, 2000, 4000, 8000, 16000];
        for (let n = 1; n <= 5; n++) {
            let items = [{ amount: 1, item: es(`he_shell_mk${n}`) }];
            if (n > 1) items.push({ amount: 1, item: es(`plasma_shell_mk${n - 1}`) });
            assemblerShell('plasma_shell', n, items, [
                { amount: BLAZING_ESSENCE[n], fluid: 'extended_industrialization:blazing_essence' },
            ]);
        }

        // -- SHELL HOLDER: mk1 unchanged, mk2..mk5 = previous + 2 plates -- //
        for (let n = 2; n <= 5; n++) {
            shellRecipe('shell_holder', n, [es(`shell_holder_mk${n - 1}`), PLATE[n], PLATE[n]]);
        }

        // ===================== 1.5.0: MISSILES & ROCKETS ===================== //
        // Original: mkN = 4x mk(N-1) + cast iron / diamond / emerald / diamond block -> 4,
        // parts from iron / cast iron. New: steel parts (steam age), MI circuits for guidance,
        // tiers use the same MI plates as the shells. Missile stats are unchanged.

        // -- PARTS: steel instead of iron / cast iron -- //
        event.replaceInput({ id: es('small_missile_body') }, cbc('cast_iron_ingot'), mi('steel_plate'));
        event.replaceInput({ id: es('nose_cone_steel') }, mc('iron_ingot'), mi('steel_plate'));
        event.replaceInput({ id: es('rocket_fuselage') }, mc('iron_ingot'), mi('steel_plate'));
        event.replaceInput({ id: es('rocket_base') }, mc('iron_block'), mi('steel_large_plate'));
        event.replaceInput({ id: es('rocket_breech') }, cbc('steel_ingot'), mi('steel_ingot'));
        event.replaceInput({ id: es('missile_rack_tube') }, cr('iron_sheet'), mi('steel_plate'));
        event.replaceInput({ id: es('missile_rack_head') }, cr('iron_sheet'), mi('steel_plate'));
        event.replaceInput({ id: es('missile_rack_head') }, mc('redstone'), mi('analog_circuit'));
        event.replaceInput({ id: es('heavy_missile_mk1') }, cbc('cast_iron_block'), mi('steel_large_plate'));

        // -- GUIDANCE: MI circuits instead of a compass -- //
        // AA seeker + guided nose cone: analog circuit; designator (needed to program the cone): electronic circuit
        event.replaceInput({ id: es('aa_missile_mk1') }, mc('compass'), mi('analog_circuit'));
        event.replaceInput({ id: es('guided_nose_cone') }, mc('compass'), mi('analog_circuit'));
        event.replaceInput({ id: es('target_designator') }, mc('compass'), mi('electronic_circuit'));

        // -- SMALL MISSILE TIERS: 4 previous + 2 plates -> 4 -- //
        ['small_missile_he', 'small_missile_incendiary', 'small_missile_fragmentation', 'aa_missile', 'cluster_missile'].forEach((line) => {
            for (let n = 2; n <= 5; n++) {
                let p = es(`${line}_mk${n - 1}`);
                event.remove({ id: es(`${line}_mk${n}`) });
                event.shapeless(`4x ${es(`${line}_mk${n}`)}`, [p, p, p, p, PLATE[n], PLATE[n]]).id(st(`${line}_mk${n}`));
            }
        });

        // -- HEAVY MISSILE TIERS: previous + 2 plates (takes 4 tubes = 4 small missiles) -- //
        for (let n = 2; n <= 5; n++) {
            shellRecipe('heavy_missile', n, [es(`heavy_missile_mk${n - 1}`), PLATE[n], PLATE[n]]);
        }

        // -- NUCLEAR AGE: MI Assembler -- //
        const enableNuclearShellRecipes = false;
        const nuclearShells = ['nuke_shell', 'nuke_shell_mk2', 'h_bomb_mini_shell', 'h_bomb_shell'];
        nuclearShells.forEach((id) => event.remove({ id: es(id) }));

        // Keep the custom recipes below for re-enabling later.
        if (!enableNuclearShellRecipes) {
            nuclearShells.forEach((id) => event.remove({ output: es(id) }));
            return;
        }

        assembler(event, st('nuke_shell'), 64, 600,
            [
                { amount: 1, item: es('he_shell_mk5') },
                { amount: 16, item: mi('nuke') },
                { amount: 4, item: mi('nuclear_alloy_large_plate') },
            ],
            [{ amount: 1, item: es('nuke_shell') }]
        );

        assembler(event, st('nuke_shell_mk2'), 64, 600,
            [
                { amount: 1, item: es('nuke_shell') },
                { amount: 32, item: mi('nuke') },
                { amount: 4, item: mi('nuclear_alloy_large_plate') },
            ],
            [{ amount: 1, item: es('nuke_shell_mk2') }]
        );

        assembler(event, st('h_bomb_mini_shell'), 128, 800,
            [
                { amount: 1, item: es('nuke_shell') },
                { amount: 32, item: mi('nuke') },
                { amount: 8, item: mi('superconductor_plate') },
            ],
            [{ amount: 1, item: es('h_bomb_mini_shell') }],
            [
                { amount: 4000, fluid: mi('deuterium') },
                { amount: 4000, fluid: mi('tritium') },
            ]
        );

        assembler(event, st('h_bomb_shell'), 128, 1200,
            [
                { amount: 1, item: es('nuke_shell_mk2') },
                { amount: 64, item: mi('nuke') },
                { amount: 16, item: mi('superconductor_plate') },
            ],
            [{ amount: 1, item: es('h_bomb_shell') }],
            [
                { amount: 8000, fluid: mi('deuterium') },
                { amount: 8000, fluid: mi('tritium') },
            ]
        );
    });
}
