// -----------------------------------------
// STATECH INDUSTRY 2 + SABLE ADDON
// Create: Diesel Generators -> Modern Industrialization integration
//
// Idea: CDG gives ENGINES (SU for Sable / Aeronautics builds),
// MI stays the ONLY source of crude oil and liquid fuel.
//   - Pumpjack / oil chunks / oil scanner removed (oil = MI Oil Drilling Rig only)
//     + defaultconfigs/createdieselgenerators-server.toml disables oil chunks
//   - CDG own fuel chains removed (crude -> diesel/gasoline, ethanol
//     fermenting, seed plant oil, biodiesel mixing, lava from cobble, burner)
//   - CDG Distillation Tower removed (refining = MI Distillery / Distillation Tower only)
//   - Engine tiers gated by MI materials
// Fuel strengths: kubejs/data/createdieselgenerators/createdieselgenerators/fuel_type
// -----------------------------------------

if (Platform.isLoaded('createdieselgenerators')) {
    let cdg = (id) => `createdieselgenerators:${id}`;

    ServerEvents.tags('fluid', (event) => {
        // Pumpjack takes the first fluid of this tag; empty tag = pumpjack pumps nothing
        // (safety net in case a pumpjack still appears via creative / loot)
        event.removeAll(cdg('pumpjack_output'));
    });

    ServerEvents.recipes((event) => {
        let st = (id) => `statech:createdieselgenerators/${id}`;

        // -- REMOVED: CDG OIL EXTRACTION (MI Oil Drilling Rig only) -- //
        const OIL_EXTRACTION = [
            cdg('crafting/pumpjack_bearing'),
            cdg('crafting/pumpjack_head'),
            cdg('crafting/pumpjack_hole'),
            cdg('mechanical_crafting/pumpjack_crank'),
            cdg('crafting/oil_scanner'),
        ];
        OIL_EXTRACTION.forEach((id) => event.remove({ id: id }));

        // -- REMOVED: CDG FUEL CHAINS THAT BYPASS MI -- //
        const REMOVED = [
            // crude -> diesel + gasoline without hydrogen / EU (also accepted MI crude via #c:crude_oil)
            cdg('distillation/crude_oil'),
            cdg('distillation/superheated_crude_oil'),
            // cheap ethanol (MI ethanol path: sugar solution / ethylene)
            cdg('basin_fermenting/fermentable'),
            cdg('bulk_fermenting/fermentable'),
            // the pack already removed CA seed oil / bioethanol, same here
            cdg('compacting/plant_oil'),
            cdg('mixing/biodiesel'),
            // pack removed bottomless lava + nerfed lava heat exchanger
            cdg('bulk_fermenting/lava'),
            // fuel burner: redstone-powered burner superheats with ANY fuel,
            // pack gates superheat behind boosted diesel / pentaborane (CA liquid burner)
            cdg('crafting/burner'),
            // iron-rod shortcut for pistons
            cdg('crafting/engine_piston_from_rods'),
        ];
        REMOVED.forEach((id) => event.remove({ id: id }));

        // fermented spider eye: keep the item recipe, drop the 100 mB CDG ethanol byproduct
        event.remove({ id: cdg('basin_fermenting/fermented_spider_eye') });
        event
            .custom({
                type: cdg('basin_fermenting'),
                ingredients: [
                    { item: mc('spider_eye') },
                    { item: mc('sugar') },
                    { type: 'fluid_stack', fluid: mc('water'), amount: 100 },
                ],
                processing_time: 200,
                results: [{ id: mc('fermented_spider_eye') }],
            })
            .id(st('basin_fermenting/fermented_spider_eye'));

        // pack removed CA rolling; CDG wire cutters would bring CA/EE rods & wires back
        event.remove({ id: /^createdieselgenerators:compat\/(createaddition|electroenergetics)\// });

        // -- ASPHALT: crude oil bucket of CDG is unobtainable now -> MI bucket -- //
        // (mixing version already uses #c:crude_oil, which includes MI crude)
        event.replaceInput({ id: cdg('crafting/asphalt_block') }, cdg('crude_oil_bucket'), mi('crude_oil_bucket'));

        // -- CDG DISTILLATION TOWER: removed completely (refining = MI only) -- //
        // all recipes of the type (incl. ones other mods/datapacks may add) + controller
        event.remove({ type: cdg('distillation') });
        event.remove({ id: cdg('crafting/distillation_controller') });

        // -- GASOLINE AS AVIATION FUEL FROM NAPHTHA (byproduct) -- //
        // Weak in engines (fuel_type/gasoline.json), good in Create Propulsion thrusters.
        chemicalReactor(
            event,
            st('chemical_reactor/gasoline'),
            16,
            200,
            null,
            null,
            [
                { amount: 1000, fluid: mi('naphtha') },
                { amount: 250, fluid: mi('hydrogen') },
            ],
            [{ amount: 750, fluid: cdg('gasoline') }]
        );

        // -- ENGINE TIERS -- //
        // Engine Piston: steel rod instead of shaft (steam age, steel)
        event.replaceInput({ id: cdg('crafting/engine_piston') }, cr('shaft'), mi('steel_rod'));

        // Diesel Engine (steam age): steel plates instead of blackstone slabs
        event.replaceInput({ id: cdg('crafting/diesel_engine') }, mc('polished_blackstone_slab'), '#c:plates/steel');

        // Modular Diesel Engine (steam age, late): steel gear + steel plates
        event.replaceInput({ id: cdg('crafting/large_diesel_engine') }, cr('andesite_alloy'), mi('steel_gear'));
        event.replaceInput({ id: cdg('crafting/large_diesel_engine') }, mc('polished_blackstone_slab'), '#c:plates/steel');

        // Huge Diesel Engine (electrical age): aluminum
        event.replaceInput({ id: cdg('crafting/huge_diesel_engine') }, '#c:plates/brass', '#c:plates/aluminum');
        event.replaceInput({ id: cdg('crafting/huge_diesel_engine') }, cr('andesite_alloy'), mi('aluminum_gear'));

        // Turbocharger = x2 speed for the same fuel -> stainless steel
        event.replaceInput({ id: cdg('crafting/engine_turbocharger') }, '#c:plates/iron', '#c:plates/stainless_steel');
        event.replaceInput({ id: cdg('crafting/engine_turbocharger') }, '#c:ingots/zinc', mi('stainless_steel_gear'));
    });

    RecipeViewerEvents.removeEntriesCompletely('item', (event) => {
        [
            cdg('pumpjack_bearing'),
            cdg('pumpjack_head'),
            cdg('pumpjack_hole'),
            cdg('pumpjack_crank'),
            cdg('oil_scanner'),
            cdg('distillation_controller'),
            cdg('burner'),
            cdg('crude_oil_bucket'),
            cdg('plant_oil_bucket'),
        ].forEach((id) => event.remove(id));
    });
}
