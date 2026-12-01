// -----------------------------------------
// Local tweak (not part of StaTech Industry)
// Cheap wires from Electro Energetics / Power Grid
// -----------------------------------------
//
// Almost Unified turns these wires into Modern Industrialization wires
// (c:wires/copper, c:wires/electrum). An MI wire macerates into 4 tiny dusts (4/9 ingot),
// so making a wire from less than 4/9 ingot is an infinite metal loop:
//   3 nuggets (3/9 ingot) -> 1 wire             (+33% per cycle)
//   1 plate   (1 ingot)   -> 4 wires on a saw   (+78% per cycle)
// Wires must come from the MI wiremill (1 plate -> 2 wires), like the rest of StaTech
// (StaTech also removed Create Addition rolling for the same reason).
// Every recipe of these mods uses the wire tags, so MI wires still work in them.
//
// Exception: Power Grid transformers are wound with the powergrid:wire item itself
// (hard-coded in TransformerBlock, not a tag), so an MI copper wire does not work there.
// When Power Grid is installed, exclude powergrid:wire from Almost Unified
// (config/almostunified/unification/materials.json -> ignored_items) and is made 1:1
// from an MI copper wire below. 1:1 both ways, so there is no metal loop.

ServerEvents.recipes((event) => {
    if (Platform.isLoaded('electroenergetics')) {
        event.remove({ id: 'electroenergetics:crafting/copper_wire' });
        event.remove({ id: 'electroenergetics:crafting/electrum_wire' });
    }

    const powerGridWire = 'powergrid:wire';
    const miCopperWire = 'modern_industrialization:copper_wire';
    if (!Item.exists(powerGridWire) || !Item.exists(miCopperWire)) {
        return;
    }

    event.remove({ id: 'powergrid:cutting/copper_wire_cutting' });
    event
        .shapeless(powerGridWire, [miCopperWire])
        .id('kubejs:powergrid/copper_wire_from_mi_wire');
    event
        .shapeless(miCopperWire, [powerGridWire])
        .id('kubejs:powergrid/mi_wire_from_copper_wire');
});
