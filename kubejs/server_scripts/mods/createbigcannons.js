// -----------------------------------------
// Local tweak (not part of StaTech Industry)
// Create Big Cannons balance fixes
// -----------------------------------------

ServerEvents.recipes((event) => {
    // CBC makes 2 steel from 2 iron + coal in a heated mixer. Almost Unified turns that
    // steel into Modern Industrialization steel, which skips StaTech's steel progression
    // (steam blast furnace). Steel should only come from Modern Industrialization.
    event.remove({ id: 'createbigcannons:mixing/alloy_steel' });

    // Tin-free bronze. Almost Unified turns CBC bronze into Modern Industrialization
    // bronze, which normally needs copper + tin (3:1). The copper + tin recipe
    // (alloy_bronze_tin) is kept.
    event.remove({ id: 'createbigcannons:mixing/alloy_bronze_tinless' });
    event.remove({ id: 'createbigcannons:mixing/alloy_bronze_brass' });
});
