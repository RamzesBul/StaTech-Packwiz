// Temporary until space exploration is available in the pack.
ServerEvents.afterRecipes(event => {
    const assembler = 'statech:modern_industrialization/assembler/';
    const disabledCrafts = [
        'space_probe_launcher',
        'quantum_space_probe_launcher',
        'basic_space_probe',
        'advanced_space_probe',
        'highly_advanced_space_probe',
        'space_probe'
    ];
    const craftingTable = [
        'statech:modern_industrialization/space_probe_launcher',
        'statech:modern_industrialization/quantum_space_probe_launcher',
        'statech:space_age/basic_space_probe',
        'statech:space_age/advanced_space_probe',
        'statech:space_age/highly_advanced_space_probe'
    ];
    const launcherTypes = [
        'modern_industrialization:space_probe_launcher',
        'modern_industrialization:quantum_space_probe_launcher'
    ];

    const crafts = disabledCrafts.reduce((count, name) => count + event.remove({ id: assembler + name }), 0);
    const shaped = craftingTable.reduce((count, id) => count + event.remove({ id: id }), 0);
    const operations = launcherTypes.reduce((count, type) => count + event.remove({ type: type }), 0);
    console.info(`[StaTech space mining] Disabled ${crafts} assembler recipes, ${shaped} crafting table recipes and ${operations} launcher recipes`);
});
