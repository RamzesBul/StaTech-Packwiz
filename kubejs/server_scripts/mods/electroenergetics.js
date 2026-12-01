// -----------------------------------------
// STATECH INDUSTRY 2 + SABLE ADDON
// Electroenergetics balance
//
// EE plant oil (from seeds in a press) is tagged #c:plantoil, and
// CDG Diesel Engines burn anything in #c:plantoil -> almost free engine fuel.
// Fix: take EE plant oil out of the tag, and make the only recipe that
// used the tag (transformer oil) ask for EE plant oil directly.
// -----------------------------------------

if (Platform.isLoaded('electroenergetics')) {
    let ee = (id) => `electroenergetics:${id}`;

    ServerEvents.tags('fluid', (event) => {
        event.remove('c:plantoil', [ee('plant_oil'), ee('flowing_plant_oil')]);
    });

    ServerEvents.recipes((event) => {
        let st = (id) => `statech:electroenergetics/${id}`;

        // transformer oil: same recipe, but EE plant oil by fluid id instead of #c:plantoil
        event.remove({ id: ee('mixing/transformer_oil') });
        event
            .custom({
                type: cr('mixing'),
                heat_requirement: 'heated',
                ingredients: [
                    { type: 'neoforge:single', amount: 250, fluid: ee('plant_oil') },
                    { type: 'neoforge:single', amount: 250, fluid: mc('water') },
                ],
                results: [{ amount: 125, id: ee('transformer_oil') }],
            })
            .id(st('mixing/transformer_oil'));
    });
}
